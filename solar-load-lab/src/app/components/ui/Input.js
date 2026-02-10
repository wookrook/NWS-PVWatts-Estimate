export default function Input({
    label,
    value,
    onChange,
    type = "text",
    placeholder,
    widthClass = "w-32",
    disabled = false,
}) {
    return (
        <div className="flex flex-col space-y-1">
            {label && (
                <label className="text-xs text-gray-500 dark:text-gray-400">
                    {label}
                </label>
            )}
            <input
                type={type}
                value={value}
                placeholder={placeholder}
                disabled={disabled}
                onChange={(e) => onChange(e.target.value)}
                className={`
          ${widthClass}
          border rounded-md px-3 py-2 text-sm
          bg-white dark:bg-neutral-900
          border-gray-300 dark:border-neutral-700
          text-gray-900 dark:text-gray-100
          focus:outline-none focus:ring-2 focus:ring-blue-500
          disabled:opacity-60 disabled:cursor-not-allowed
        `}
            />
        </div>
    );
}
