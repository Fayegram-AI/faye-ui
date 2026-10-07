/** Visible supplied avatars plus an accurate remaining-total indicator. */
export function avatarGroupCounts(supplied: number, max = 5, total = supplied): {
    shown: number;
    remainder: number;
} {
    if (!Number.isSafeInteger(supplied) || supplied < 0 || !Number.isSafeInteger(max) || max < 1 || max > 100 || !Number.isSafeInteger(total) || total < supplied)
        throw new RangeError('Invalid avatar group bounds');
    const shown = Math.min(supplied, total > max ? max - 1 : max);
    return { shown, remainder: total - shown };
}
