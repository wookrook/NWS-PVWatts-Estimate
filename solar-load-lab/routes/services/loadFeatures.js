// services/loadFeatures.js

function parseISOHour(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return d;
}

function hdd(tempF, baseF = 65) {
    return Math.max(0, baseF - tempF);
}

function cdd(tempF, baseF = 65) {
    return Math.max(0, tempF - baseF);
}

function featuresFrom(tempF, isoTime, baseF = 65) {
    const d = parseISOHour(isoTime);
    if (!d) return null;

    const H = d.getHours();
    const D = d.getDay();

    return [1, hdd(tempF, baseF), cdd(tempF, baseF), H, D];
}

module.exports = { featuresFrom };
