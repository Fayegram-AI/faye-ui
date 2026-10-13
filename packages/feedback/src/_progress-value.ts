/** Finite ranges and bounded values shared by circular and buffered progress. */
export function progressValue(value: number | null, min = 0, max = 100) {
    if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min)
        throw new RangeError('Progress requires finite min < max');
    if (value !== null && !Number.isFinite(value))
        throw new RangeError('Progress value must be finite or null');
    const bounded = value === null ? null : Math.max(min, Math.min(max, value));
    return { value: bounded, percent: bounded === null ? null : (bounded - min) / (max - min) * 100 };
}
