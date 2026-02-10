import Card from "../ui/Card";
import Sparkline from "../ui/Sparkline";

function floorToHourLocalFromIso(iso) {
    const d = new Date(iso);
    d.setMinutes(0, 0, 0); // floor only; does not change timezone
    return d;
}

function floorToHourLocalFromDate(d) {
    const copy = new Date(d);
    copy.setMinutes(0, 0, 0);
    return copy;
}

function hourOfYearLocal(d) {
    const start = new Date(d.getFullYear(), 0, 1, 0, 0, 0, 0);
    return Math.floor((d - start) / 3600000);
}

function fmtMilitaryHHMM(d) {
    // matches your other cards: military time, no timezone conversion
    return d.toTimeString().slice(0, 5);
}

export default function SolarPvwattsCard({
    solar,
    hours = 24,
    previewRows = 24,
    startTimeIso,
}) {
    const acW = solar?.outputs?.ac; // PVWatts hourly AC POWER (W)
    const hasHourly = Array.isArray(acW) && acW.length >= 8760;

    if (!solar) {
        return (
            <Card title={`Solar (PVWatts hourly baseline, ${hours}h)`}>
                <p className="text-sm text-gray-400">Loading…</p>
            </Card>
        );
    }

    if (!hasHourly) {
        return (
            <Card title={`Solar (PVWatts hourly baseline, ${hours}h)`}>
                <p className="text-sm text-gray-400">
                    Missing hourly output. Use timeframe=hourly.
                </p>
            </Card>
        );
    }

    // Base time: align to the same start time as your other cards (weather[0].startTime),
    // rounded down to the nearest hour, WITHOUT converting timezone.
    const base = startTimeIso
        ? floorToHourLocalFromIso(startTimeIso)
        : floorToHourLocalFromDate(new Date());

    // Slice PVWatts by local hour-of-year index (no UTC conversion)
    const startIdx = hourOfYearLocal(base);
    const sliceW = acW.slice(startIdx, startIdx + hours).map(Number);

    // PVWatts hourly output is W (power). Convert to kWh for each hour: W / 1000 (for 1 hour).
    const sliceKwh = sliceW.map((w) => (Number.isFinite(w) ? w / 1000 : 0));
    const totalKwh = sliceKwh.reduce((a, b) => a + b, 0);

    const series = sliceKwh.map((v) => ({ y: v }));

    const labels = Array.from({ length: hours }, (_, i) => {
        const t = new Date(base.getTime() + i * 3600000);
        t.setMinutes(0, 0, 0);
        return fmtMilitaryHHMM(t);
    });

    return (
        <Card title={`Solar (PVWatts hourly baseline, ${hours}h)`}>
            <div className="space-y-3">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                    Source: NREL PVWatts v8 · Typical-year baseline (not a
                    forecast)
                </div>

                <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-300">
                        Baseline next {hours}h total
                    </span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                        {totalKwh.toFixed(2)} kWh
                    </span>
                </div>

                <Sparkline
                    points={series}
                    className="text-gray-800 dark:text-gray-100"
                />

                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1 pr-1">
                    {sliceKwh.slice(0, previewRows).map((v, i) => (
                        <li key={i} className="flex justify-between">
                            <span>{labels[i]}</span>
                            <span className="font-medium text-gray-900 dark:text-gray-100">
                                {v.toFixed(3)} kWh
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </Card>
    );
}
