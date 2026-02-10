// services/nws.js
// Minimal NWS client with required headers + safe JSON parsing.
async function fetchJson(url) {
    const res = await fetch(url, {
        headers: {
            // NWS requests a descriptive User-Agent.
            "User-Agent":
                "solar-load-lab (learning project, contact: wooookrooook@gmail.com)",
            Accept: "application/geo+json,application/json",
        },
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        const err = new Error(
            `NWS request failed ${res.status}: ${text.slice(0, 200)}`,
        );

        err.status = res.status;
        throw err;
    }

    return res.json();
}

/**
 * Gets hourly forecast periods for a lat/lon using NWS:
 * 1) /points/{lat},{lon}
 * 2) follow properties.forecastHourly
 */
async function getHourlyForecast(lat, lon) {
    const pointsUrl = `https://api.weather.gov/points/${lat},${lon}`;
    const points = await fetchJson(pointsUrl);

    const hourlyUrl = points?.properties?.forecastHourly;
    if (!hourlyUrl) {
        throw new Error(
            "NWS poitns response missing properties.forecastHourly",
        );
    }

    const hourly = await fetchJson(hourlyUrl);

    const periods = hourly?.properties?.periods;
    if (!Array.isArray(periods)) {
        throw new Error("NWS hourly response missing properties.periods");
    }

    return {
        requested: {
            lat: Number(lat),
            lon: Number(lon),
        },
        updated: hourly?.properties?.updated ?? null,
        units: {
            temperature: "F",
            windSpeed: "mph",
        },
        periods: periods.map((p) => ({
            startTime: p.startTime,
            endTime: p.endTime,
            isDaytime: p.isDaytime,
            temperature: p.temperature,
            temperatureUnit: p.temperatureUnit,
            windSpeed: p.windSpeed,
            windDirection: p.windDirection,
            shortForecast: p.shortForecast,
            detailedForecast: p.detailedForecast,
            icon: p.icon,
            // humidity is sometimes present depending on product:
            relativeHumidity: p.relativeHumidity?.value ?? null,
            // probabilityOfPrecipitation is often present:
            pop: p.probabilityOfPrecipitation?.value ?? null,
        })),
    };
}

module.exports = { getHourlyForecast };
