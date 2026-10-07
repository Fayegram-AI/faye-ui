/** Remaining time for CSS transitions. Shorter lists repeat to match transition-property.
 * Without a property list we conservatively inspect the longest supplied timing list.
 */
export function maxTransitionTime(durations: string, delays: string, properties?: string): number {
    const parse = (text: string) => text.split(',').map(value => {
        const match = /^\s*(-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*(ms|s)\s*$/i.exec(value);
        if (!match)
            return 0;
        const milliseconds = Number(match[1]) * (match[2]!.toLowerCase() === 's' ? 1000 : 1);
        return Number.isFinite(milliseconds) ? milliseconds : 0;
    });
    const duration = parse(durations), delay = parse(delays);
    const names = properties?.split(',').map(value => value.trim());
    const count = names?.length ?? Math.max(duration.length, delay.length);
    let remaining = 0;
    for (let index = 0; index < count; index++) {
        if (names?.[index] === 'none')
            continue;
        const time = Math.max(0, duration[index % duration.length] ?? 0) + (delay[index % delay.length] ?? 0);
        remaining = Math.max(remaining, time);
    }
    return remaining;
}
