const express = require("express");
const { getHourlyForecast } = require("./services/nws");
const { featuresFrom } = require("./services/loadFeatures");
const { fitLinearRegression, predict } = require("./services/linreg");
const { setModel, getModel } = require("./services/modelStore");

const router = express.Router();

function isValidLatLon(lat, lon) {
    const la = Number(lat);
    const lo = Number(lon);
    if (!Number.isFinite(la) || !Number.isFinite(lo)) return false;
    if (la < -90 || la > 90) return false;
    if (lo < -180 || lo > 180) return false;
    return true;
}

/**
 * POST /api/load/train
 * Body:
 * {
 *   "baseF": 65,
 *   "data": [
 *     {"time":"2026-02-01T10:00:00-05:00","tempF":40,"loadKw":120},
 *     ...
 *   ]
 * }
 */
router.post("/train", (req, res) => {
    const baseF = Number(req.body?.baseF ?? 65);
    const rows = req.body?.data;
    const lambda = Number(req.body?.lambda ?? 1e-6);

    if (!Array.isArray(rows) || rows.length < 24) {
        return res
            .status(400)
            .json({ error: "Provide at least 24 rows in data[]" });
    }

    const X = [];
    const y = [];

    for (const r of rows) {
        const tempF = Number(r.tempF);
        const loadKw = Number(r.loadKw);
        const time = r.time;

        if (!Number.isFinite(tempF) || !Number.isFinite(loadKw) || !time)
            continue;

        const feats = featuresFrom(tempF, time, baseF);
        if (!feats) continue;

        X.push(feats);
        y.push(loadKw);
    }

    if (X.length < 24) {
        return res
            .status(400)
            .json({ error: "Not enough valid rows after parsing." });
    }

    let beta;
    try {
        beta = fitLinearRegression(X, y, lambda);
    } catch (e) {
        return res
            .status(400)
            .json({ error: "Could not fit model", details: e.message });
    }

    const model = {
        baseF,
        lambda,
        beta,
        featureNames: ["intercept", "HDD", "CDD", "hour", "dow"],
        trainedAt: new Date().toISOString(),
        n: X.length,
    };

    setModel(model);

    res.json({ ok: true, model });
});

/**
 * GET /api/load/forecast?lat=…&lon=…&days=3
 * Uses NWS hourly temps and the trained model.
 */
router.get("/forecast", async (req, res) => {
    const { lat, lon } = req.query;
    const days = Math.min(Math.max(Number(req.query.days ?? 3), 1), 7);

    if (!isValidLatLon(lat, lon)) {
        return res.status(400).json({ error: "Invalid lat/lon" });
    }

    const model = getModel();
    if (!model) {
        return res.status(400).json({
            error: "No model trained yet. POST /api/load/train first.",
        });
    }

    try {
        const wx = await getHourlyForecast(lat, lon);
        const periods = wx.periods.slice(0, days * 24);

        const forecast = periods.map((p) => {
            const tempF = Number(p.temperature);
            const feats = featuresFrom(tempF, p.startTime, model.baseF);
            const loadKw = feats ? predict(model.beta, feats) : null;

            return {
                time: p.startTime,
                tempF,
                predictedLoadKw:
                    loadKw == null ? null : Number(loadKw.toFixed(2)),
                shortForecast: p.shortForecast,
            };
        });

        const avg = forecast
            .map((f) => f.predictedLoadKw)
            .filter((v) => Number.isFinite(v));

        const avgLoad = avg.length
            ? avg.reduce((a, b) => a + b, 0) / avg.length
            : null;

        res.json({
            requested: { lat: Number(lat), lon: Number(lon), days },
            model: {
                trainedAt: model.trainedAt,
                n: model.n,
                baseF: model.baseF,
                featureNames: model.featureNames,
            },
            avgLoadKw: avgLoad == null ? null : Number(avgLoad.toFixed(2)),
            forecast,
        });
    } catch (err) {
        console.error(err);
        res.status(err.status || 502).json({
            error: "Failed to forecast load",
            details: err.message,
        });
    }
});

module.exports = router;
