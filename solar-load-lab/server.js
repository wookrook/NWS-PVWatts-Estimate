const express = require("express");
const next = require("next");
const weatherRouter = require("./routes/weather");
const solarRouter = require("./routes/solar");
const loadRouter = require("./routes/load");

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

const PORT = process.env.PORT || 3000;

app.prepare().then(() => {
    const server = express();

    server.use(express.json());

    server.get("/health", (req, res) => {
        res.json({
            ok: true,
            service: "solar-load-lab",
            ts: new Date().toISOString(),
        });
    });
    server.use("/api/weather", weatherRouter);
    server.use("/api/solar", solarRouter);
    server.use("/api/load", loadRouter);

    server.all(/.*/, (req, res) => handle(req, res));

    server.listen(PORT, () => {
        console.log(`> Server ready on http://localhost:${PORT}`);
    });
});
