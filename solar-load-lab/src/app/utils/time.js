/**
 * Floors an ISO timestamp to the nearest hour
 * WITHOUT changing timezone.
 */
export function floorToHourLocal(iso) {
    const d = new Date(iso);
    d.setMinutes(0, 0, 0);
    return d;
}

/**
 * Formats a Date as military time (HH:MM)
 * using the local timezone already encoded.
 */
export function formatMilitaryTime(date) {
    return date.toTimeString().slice(0, 5);
}
