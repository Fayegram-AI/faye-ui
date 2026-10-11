import type { Breakpoint } from '@fayegram-ai/tokens';
export type Responsive<T> = T | Partial<Record<'base' | Breakpoint, T>>;
export function responsiveClasses<T extends string | number>(prefix: string, value: Responsive<T> | undefined): string {
    if (value === undefined)
        return '';
    if (typeof value !== 'object')
        return `fy-${prefix}-${value}`;
    const order = ['base', 'sm', 'md', 'lg', 'xl'] as const;
    return order.filter(key => value[key] !== undefined).map(key => `fy-${prefix}-${key === 'base' ? '' : `${key}-`}${value[key]}`).join(' ');
}
