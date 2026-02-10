const express = require("express");
const router = express.Router();

const PVWATTS_URL = "https://developer.nrel.gov/api/pvwatts/v8.json";

router.get("/pvwatts", async (req, res) => {
    const lat = Number(req.query.lat);
    const lon = Number(req.query.lon);
    const kw = Number(req.query.kw ?? 5);
    const timeframe = (req.query.timeframe || "hourly").toLowerCase(); // hourly | monthly

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        return res.status(400).json({ error: "Invalid lat/lon" });
    }

    const params = new URLSearchParams({
        api_key: process.env.NREL_API_KEY,
        lat,
        lon,
        system_capacity: kw,
        module_type: 0,
        array_type: 0,
        losses: 14, // ~PR 0.86
        tilt: Math.round(lat), // common default
        azimuth: 180, // south-facing
        timeframe: timeframe,
    });

    try {
        const r = await fetch(`${PVWATTS_URL}?${params}`);
        const json = await r.json();

        if (json.errors?.length) {
            return res
                .status(502)
                .json({ error: "PVWatts error", details: json.errors });
        }

        const monthly = json.outputs.ac_monthly; // kWh per month
        const annual = json.outputs.ac_annual;

        const dailyAvgByMonth = monthly.map((kwh, i) => ({
            month: i + 1,
            daily_kwh: Number(
                (kwh / new Date(2026, i + 1, 0).getDate()).toFixed(2),
            ),
        }));

        const out = json.outputs || {};

        res.json({
            source: "NREL PVWatts v8",
            system_kw: kw,
            location: { lat, lon },
            inputs: json.inputs,
            outputs: {
                ac_annual: out.ac_annual,
                ac_monthly: out.ac_monthly,
                ac: out.ac, // <-- hourly array when timeframe=hourly
            },
        });
    } catch (e) {
        console.error(e);
        res.status(502).json({ error: "Failed to reach PVWatts" });
    }
});

module.exports = router;
