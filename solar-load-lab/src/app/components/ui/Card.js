export default function Card({ title, actions, children, className = "" }) {
    return (
        <div
            className={`border rounded-xl p-4 space-y-3 bg-white dark:bg-neutral-900 ${className}`}
        >
            {(title || actions) && (
                <div className="flex items-center justify-between">
                    {title && (
                        <h2 className="font-medium text-sm text-gray-900 dark:text-gray-100">
                            {title}
                        </h2>
                    )}
                    {actions && <div>{actions}</div>}
                </div>
            )}

            {children}
        </div>
    );
}
