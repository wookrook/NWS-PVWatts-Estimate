import Card from "../ui/Card";
import Sparkline from "../ui/Sparkline";

export default function LoadCard({ load, hours = 24, previewRows = 5 }) {
    const rows = load?.forecast || [];
    const slice = rows.slice(0, hours);

    const loadSeries = slice.map((p) => ({
        y: Number(p.predictedLoadKw),
    }));

    return (
        <Card title={`Load Forecast (${hours}h)`}>
            {rows.length ? (
                <>
                    <Sparkline
                        points={loadSeries}
                        className="text-gray-800 dark:text-gray-100"
                    />
                    <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                        {slice.slice(0, previewRows).map((p) => (
                            <li key={p.time}>
                                {p.time?.slice(11, 16)} · {p.predictedLoadKw} kW
                                · {p.shortForecast}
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
