/** Fractional steps are bounded to keep the native radio group usable. */
export function ratingValues(max = 5, precision = 1): readonly number[] {
    if (!Number.isInteger(max) || max < 1 || max > 20 || !Number.isFinite(precision) || precision <= 0 || precision > max || Math.ceil(max / precision) > 100)
        throw new RangeError('Rating requires max 1–20 and at most 100 positive steps');
    const count = Math.ceil(max / precision);
    return Array.from({ length: count }, (_, i) => Math.min(max, Number(((i + 1) * precision).toPrecision(12))));
}
export function validRating(value: number, max: number, values: readonly number[]): boolean {
    return Number.isFinite(value) && value >= 0 && value <= max && (value === 0 || values.some(item => Math.abs(item - value) < 1e-9));
}
