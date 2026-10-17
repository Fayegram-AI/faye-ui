import type { TokenName } from './contract.js';
export const breakpoints = { sm: '40rem', md: '48rem', lg: '64rem', xl: '80rem' } as const;
export type Breakpoint = keyof typeof breakpoints;
export type Space = '0' | 'half' | '1' | '2' | '3' | '4' | '5' | '6' | '8' | '10' | '12' | '16' | '20' | '24';
export function cssVar(name: TokenName): string { return `var(--faye-ui-${name.replaceAll('.', '-')})`; }
export function tokenRef(name: TokenName): {
    token: TokenName;
} { return { token: name }; }
export function space(value: Space): string { return cssVar(`space.${value}`); }
