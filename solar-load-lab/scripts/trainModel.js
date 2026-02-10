// scripts/trainModel.js
// Runs entirely in Node — no shell, no files, no encoding issues.

function rand(min, max) {
    return Math.random() * (max - min) + min;
}

function gaussian(x, mu, sigma) {
    return Math.exp(-0.5 * Math.pow((x - mu) / sigma, 2));
}

function generateData({
    start = "2026-02-07T00:00:00-05:00",
    hours = 72,
    baseLoad = 80,
    heatSensitivity = 2.5,
    baseF = 65,
} = {}) {
    const data = [];
    const startDate = new Date(start);

    for (let i = 0; i < hours; i++) {
        const t = new Date(startDate.getTime() + i * 3600_000);
        const hour = t.getHours();

        const tempF =
            30 + 8 * Math.sin((2 * Math.PI * (hour - 6)) / 24) + rand(-2, 2);

        const hdd = Math.max(0, baseF - tempF);

        const morningPeak = gaussian(hour, 8, 2);
        const eveningPeak = gaussian(hour, 18, 3);

        const loadKw =
            baseLoad +
            heatSensitivity * hdd +
            40 * (morningPeak + eveningPeak) +
            rand(-5, 5);

        data.push({
            time: t.toISOString(),
            tempF: Number(tempF.toFixed(1)),
            loadKw: Number(loadKw.toFixed(1)),
        });
    }

    return { baseF, data };
}

async function run() {
    const payload = generateData();

    const res = await fetch("http://localhost:3000/api/load/train", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    const text = await res.text();

    try {
        console.log(JSON.parse(text));
    } catch {
        console.error("Server returned non-JSON:");
        console.error(text);
    }
}

run().catch(console.error);
