export default function Sparkline({
    points,
    height = 80,
    strokeWidth = 2,
    className = "",
}) {
    const ys = points.map((p) => p.y).filter(Number.isFinite);
    if (ys.length === 0) return null;

    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const range = maxY - minY || 1;

    const w = 600;
    const h = height;
    const pad = 6;

    const path = points
        .map((p, i) => {
            const x =
                pad + (i * (w - pad * 2)) / Math.max(1, points.length - 1);
            const y = pad + ((maxY - p.y) * (h - pad * 2)) / range;
            return `${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
        })
        .join(" ");

    return (
        <svg
            viewBox={`0 0 ${w} ${h}`}
            className={`w-full ${className}`}
            style={{ height }}
        >
            <path
                d={path}
                fill="none"
                stroke="currentColor"
                strokeWidth={strokeWidth}
            />
        </svg>
    );
}
