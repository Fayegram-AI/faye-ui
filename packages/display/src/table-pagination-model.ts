export function tablePageRange(count: number, page: number, pageSize: number) {
    if (!Number.isSafeInteger(count) || count < -1 || !Number.isSafeInteger(page) || page < 0 || !Number.isSafeInteger(pageSize) || (pageSize < 1 && pageSize !== -1))
        throw new RangeError('Invalid table pagination values');
    if (pageSize === -1 && (count === -1 || page !== 0))
        throw new RangeError('Show-all requires a known count and page zero');
    const pages = count === -1 ? undefined : pageSize === -1 ? 1 : Math.max(1, Math.ceil(count / pageSize));
    if (pages !== undefined && page >= pages)
        throw new RangeError('Table page is outside the available range');
    const from = count === 0 ? 0 : pageSize === -1 ? 1 : page * pageSize + 1;
    const to = pageSize === -1 ? count : count === -1 ? (page + 1) * pageSize : Math.min(count, (page + 1) * pageSize);
    if (!Number.isSafeInteger(from) || !Number.isSafeInteger(to))
        throw new RangeError('Table range exceeds safe integers');
    return Object.freeze({ from, to, pages, canPrevious: page > 0, canNext: count === -1 || (pages !== undefined && page < pages - 1) });
}
