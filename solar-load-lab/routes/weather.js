const express = require("express");
const { getHourlyForecast } = require("./services/nws");

const router = express.Router();

function isValidLatLon(lat, lon) {
    const la = Number(lat);
    const lo = Number(lon);
    if (!Number.isFinite(la) || !Number.isFinite(lo)) return false;
    if (la < -90 || la > 90) return false;
    if (lo < -180 || lo > 180) return false;
    return true;
}

router.get("/hourly", async (req, res) => {
    const { lat, lon } = req.query;

    if (!isValidLatLon(lat, lon)) {
        return res.status(400).json({
            error: "Invalid lat/lon. Example: /api/weather/hourly?lat=40.7128&lon=-74.0060",
        });
    }

    try {
        const data = await getHourlyForecast(lat, lon);
        res.json(data);
    } catch (err) {
        console.error(err);
        res.status(err.status || 502).json({
            error: "Failed to fetch NWS hourly forecast",
            details: err.message,
        });
    }
});

module.exports = router;
