import Card from "../ui/Card";
import Sparkline from "../ui/Sparkline";

export default function WeatherCard({ weather, hours = 24, previewRows = 5 }) {
    const periods = weather?.periods || [];
    const slice = periods.slice(0, hours);

    const tempSeries = slice.map((p) => ({
        y: Number(p.temperature),
    }));

    return (
        <Card title={`Weather (${hours}h)`}>
            {periods.length ? (
                <>
                    <Sparkline
                        points={tempSeries}
                        className="text-gray-800 dark:text-gray-100"
                    />
                    <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                        {slice.slice(0, previewRows).map((p) => (
                            <li key={p.startTime}>
                                {p.startTime?.slice(11, 16)} · {p.temperature}°
                                {p.temperatureUnit} · {p.shortForecast}
                            </li>
                        ))}
                    </ul>
                </>
            ) : (
                <p className="text-sm text-gray-400">Loading…</p>
            )}
        </Card>
    );
}
