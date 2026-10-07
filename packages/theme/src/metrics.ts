import { isCSSEasing } from './css-values.js';
/** Create a spacing function that converts one to four multiples of a pixel unit into a CSS value. */
export function createSpacing(unit = 4) {
    if (!Number.isFinite(unit) || unit <= 0)
        throw new RangeError('Spacing unit must be positive');
    return (...values: readonly (number | 'auto')[]): string => {
        if (!values.length || values.length > 4)
            throw new RangeError('Spacing accepts one to four values');
        return values.map(value => {
            if (value === 'auto')
                return value;
            if (!Number.isFinite(value))
                throw new RangeError('Spacing factor must be finite');
            const result = value * unit;
            if (!Number.isFinite(result))
                throw new RangeError('Spacing result must be finite');
            return `${result}px`;
        }).join(' ');
    };
}
export function fluidType(minRem: number, maxRem: number, minViewportRem = 20, maxViewportRem = 80): string {
    if (![minRem, maxRem, minViewportRem, maxViewportRem].every(Number.isFinite) || minRem <= 0 || maxRem < minRem || minViewportRem < 0 || maxViewportRem <= minViewportRem)
        throw new RangeError('Invalid fluid typography range');
    const slope = (maxRem - minRem) / (maxViewportRem - minViewportRem), intercept = minRem - slope * minViewportRem;
    if (![slope, intercept, slope * 100].every(Number.isFinite))
        throw new RangeError('Fluid typography coefficients must remain finite');
    const round = (n: number) => Number(n.toFixed(6));
    return `clamp(${minRem}rem, ${round(intercept)}rem + ${round(slope * 100)}vw, ${maxRem}rem)`;
}
export function createBreakpoints(input: Readonly<Record<string, number>>) {
    const values = Object.freeze({ ...input });
    const entries = Object.entries(values);
    if (!entries.length || entries.some(([key, value]) => !/^[a-z][a-z0-9-]*$/.test(key) || !Number.isFinite(value) || value < 0))
        throw new RangeError('Breakpoints require named, nonnegative pixel widths');
    const width = (name: string) => {
        if (!Object.hasOwn(values, name))
            throw new RangeError(`Unknown breakpoint: ${name}`);
        return values[name]!;
    };
    const sorted = [...entries].sort((a, b) => a[1] - b[1]);
    if (new Set(sorted.map(([, value]) => value)).size !== sorted.length)
        throw new RangeError('Breakpoint thresholds must be distinct');
    const interval = (name: string) => { const low = width(name), index = sorted.findIndex(([key]) => key === name); return { low, high: sorted[index + 1]?.[1] }; };
    return Object.freeze({
        values,
        keys: Object.freeze(sorted.map(([key]) => key)),
        only: (name: string) => { const { low, high } = interval(name); return high === undefined ? `@media (width >= ${low}px)` : `@media (${low}px <= width < ${high}px)`; },
        not: (name: string) => { const { low, high } = interval(name); return high === undefined ? `@media (width < ${low}px)` : `@media (width < ${low}px), (width >= ${high}px)`; },
        up: (name: string) => `@media (width >= ${width(name)}px)`,
        down: (name: string) => `@media (width < ${width(name)}px)`,
        between: (from: string, to: string) => {
            const low = width(from), high = width(to);
            if (low >= high)
                throw new RangeError('Breakpoint range must increase');
            return `@media (${low}px <= width < ${high}px)`;
        },
    });
}
/** Create a CSS `transition` value for the supplied property names and timing options. */
export function createTransition(properties: string | readonly string[], options: {
    duration?: number;
    easing?: string;
    delay?: number;
} = {}): string {
    const props = typeof properties === 'string' ? [properties] : properties;
    if (!Array.isArray(props) || !props.length || props.some(property => typeof property !== 'string' || !/^([a-z][a-z-]*|--[a-z][a-z0-9-]*)$/.test(property)))
        throw new TypeError('Transitions need CSS property names');
    const duration = options.duration ?? 170, delay = options.delay ?? 0, easing = options.easing ?? 'cubic-bezier(0.2,0,0,1)';
    if (!Number.isFinite(duration) || duration < 0 || !Number.isFinite(delay) || !isCSSEasing(easing))
        throw new RangeError('Invalid transition timing');
    return props.map(property => `${property} ${duration}ms ${easing} ${delay}ms`).join(', ');
}
