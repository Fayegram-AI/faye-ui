export type PageItem = number | 'start-gap' | 'end-gap';
export function paginationItems(page: number, count: number, siblings = 1, boundaries = 1): PageItem[] {
    if (![page, count, siblings, boundaries].every(Number.isSafeInteger) || count < 0 || page < 1 || page > Math.max(1, count) || siblings < 0 || boundaries < 0)
        throw new RangeError('Invalid pagination bounds');
    if (Math.min(count, 2 * boundaries + 2 * siblings + 1) > 10000)
        throw new RangeError('Pagination window exceeds the 10,000-item safety limit');
    const keep = new Set<number>();
    for (let i = 1; i <= Math.min(boundaries, count); i++) {
        keep.add(i);
        keep.add(count - i + 1);
    }
    for (let i = Math.max(1, page - siblings); i <= Math.min(count, page + siblings); i++)
        keep.add(i);
    const sorted = [...keep].sort((a, b) => a - b);
    const result: PageItem[] = [];
    let previous = 0;
    for (const n of sorted) {
        if (previous && n - previous === 2)
            result.push(previous + 1);
        else if (previous && n - previous > 2)
            result.push(n <= page ? 'start-gap' : 'end-gap');
        result.push(n);
        previous = n;
    }
    return result;
}
