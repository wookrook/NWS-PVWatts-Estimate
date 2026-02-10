"use client";

import { useCallback, useEffect, useState } from "react";

import LoadCard from "../components/dashboard/LoadCard";
import SolarPvwattsCard from "../components/dashboard/SolarPVwattsCard";
import WeatherCard from "../components/dashboard/WeatherCard";
import Input from "../components/ui/Input";

const DEFAULTS = { lat: 40.7128, lon: -74.006, days: 3, kw: 5 };

export default function DashboardPage() {
    const [lat, setLat] = useState(DEFAULTS.lat);
    const [lon, setLon] = useState(DEFAULTS.lon);
    const [days, setDays] = useState(DEFAULTS.days);
    const [kw, setKw] = useState(DEFAULTS.kw);

    const [weather, setWeather] = useState(null);
    const [solar, setSolar] = useState(null);
    const [load, setLoad] = useState(null);

    const [err, setErr] = useState("");
    const [loading, setLoading] = useState(false);
    const pvStartIso =
        weather?.periods?.[0]?.startTime ?? new Date().toISOString();

    const refresh = useCallback(async () => {
        setErr("");
        setLoading(true);

        try {
            const weatherUrl = `/api/weather/hourly?lat=${lat}&lon=${lon}`;
            const solarUrl = `/api/solar/pvwatts?lat=${lat}&lon=${lon}&kw=${kw}&timeframe=hourly`;
            const loadUrl = `/api/load/forecast?lat=${lat}&lon=${lon}&days=${days}`;

            const [w, s, l] = await Promise.all([
                fetch(weatherUrl).then((r) => r.json()),
                fetch(solarUrl).then((r) => r.json()),
                fetch(loadUrl).then((r) => r.json()),
            ]);

            if (w?.error) throw new Error(`Weather: ${w.error}`);
            if (s?.error) throw new Error(`Solar: ${s.error}`);
            if (l?.error) throw new Error(`Load: ${l.error}`);

            setWeather(w);
            setSolar(s);
            setLoad(l);
        } catch (e) {
            setErr(e?.message || "Failed to load data");
        } finally {
            setLoading(false);
        }
    }, [lat, lon, days, kw]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    return (
        <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
            <header className="space-y-1">
                <h1 className="text-2xl font-semibold">
                    Solar + Load Dashboard
                </h1>
                <p className="text-sm text-gray-500">
                    Weather-driven load forecasts + PVWatts solar baseline
                </p>
            </header>

            {/* Controls */}
            <section className="flex flex-wrap gap-4 items-end">
                <Input label="Lat" value={lat} onChange={setLat} />
                <Input label="Lon" value={lon} onChange={setLon} />

                <Input
                    label="Days"
                    value={days}
                    onChange={(v) => setDays(Number(v))}
                    widthClass="w-20"
                />

                <Input
                    label="PV kW"
                    value={kw}
                    onChange={(v) => setKw(Number(v))}
                    widthClass="w-20"
                />

                <button
                    onClick={refresh}
                    disabled={loading}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {loading ? "Refreshing…" : "Refresh"}
                </button>
            </section>

            {err && (
                <div className="border border-red-300 bg-red-50 text-red-700 px-4 py-2 rounded">
                    {err}
                </div>
            )}

            {/* Cards */}
            <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <WeatherCard weather={weather} hours={24} previewRows={24} />
                <SolarPvwattsCard
                    solar={solar}
                    hours={24}
                    previewRows={24}
                    startTimeIso={pvStartIso}
                />
                <LoadCard load={load} hours={24} previewRows={24} />
            </section>
        </main>
    );
}
