/** CSS repeats shorter transition lists. Negative delays reduce remaining time. */
export function maxTransitionTime(durations: string, delays: string): number {
    const parse = (text: string) => text.split(',').map(s => { const n = parseFloat(s); return Number.isFinite(n) ? n * (s.trim().endsWith('ms') ? 1 : 1000) : 0; });
    const d = parse(durations), l = parse(delays);
    return Math.max(0, ...d.map((duration, i) => duration + (l[i % l.length] ?? 0)));
}
