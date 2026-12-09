import { contextSelections, contextualTokens, selectContext, type ThemeContextOptions } from './contexts.js';
import { assertPortable, assertRecord, ContractError, deepFreeze, type ThemeDefinition, type TokenContract, type TokenDefinition, type TokenSet, type TokenValue, type ResolvedTheme, type Scheme, type Density } from '@fayegram-ai/contracts';
import { validateDefinition, resolveSet } from './_definition.js';
export { validateTokenValue } from './_definition.js';
import { contract as defaultContract } from '@fayegram-ai/tokens/contract';
export function defineTheme(definition: ThemeDefinition, schema: TokenContract = defaultContract): ThemeDefinition {
    validateDefinition(definition, schema);
    return deepFreeze(structuredClone(definition));
}
export function resolveTheme(definition: ThemeDefinition, options: ThemeContextOptions = {}, schema: TokenContract = defaultContract): ResolvedTheme {
    const checked = defineTheme(definition, schema);
    const context = selectContext(checked, options);
    return deepFreeze({ schemaVersion: 1, id: checked.id, ...context, ...resolveSet(contextualTokens(checked, context)) });
}
/** Resolve token values for every scheme, density, and named axis combination. */
export function resolveThemeContexts(definition: ThemeDefinition, schema: TokenContract = defaultContract): readonly ResolvedTheme[] {
    const contexts: ResolvedTheme[] = [];
    validateDefinition(definition, schema, (context, resolved) => {
        contexts.push({ schemaVersion: 1, id: definition.id, ...context, ...resolved });
    });
    return deepFreeze(contexts);
}
export function themeContexts(definition: ThemeDefinition, schema: TokenContract = defaultContract) {
    return deepFreeze(contextSelections(defineTheme(definition, schema)));
}
export interface ThemePatch {
    readonly id?: string;
    readonly tokens?: TokenSet;
    readonly schemes?: ThemeDefinition['schemes'];
    readonly densities?: ThemeDefinition['densities'];
    readonly axes?: ThemeDefinition['axes'];
    readonly conditions?: ThemeDefinition['conditions'];
}
export function extendTheme(base: ThemeDefinition, patch: ThemePatch, schema: TokenContract = defaultContract): ThemeDefinition {
    assertPortable(patch);
    assertRecord(patch, 'theme.patch');
    defineTheme(base, schema);
    for (const key of ['tokens', 'schemes', 'densities'] as const)
        if (patch[key] !== undefined)
            assertRecord(patch[key], `theme.patch.${key}`);
    for (const key of ['schemes', 'densities'] as const)
        for (const [axis, values] of Object.entries(patch[key] ?? {}))
            assertRecord(values, `theme.patch.${key}.${axis}`);
    if (Object.keys(patch).some(key => !['id', 'tokens', 'schemes', 'densities', 'axes', 'conditions'].includes(key)))
        throw new ContractError('theme.patch', 'unknown patch property');
    const axis = <T extends Record<string, TokenSet>>(a: T | undefined, b: T | undefined): T => Object.fromEntries([...new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})])].map(k => [k, { ...a?.[k], ...b?.[k] }])) as T;
    if (patch.axes !== undefined)
        assertRecord(patch.axes, 'theme.patch.axes');
    // Axis definitions replace by name; conditions replace as an ordered collection.
    return defineTheme({ schemaVersion: 1, id: patch.id ?? base.id, tokens: { ...base.tokens, ...patch.tokens }, schemes: axis(base.schemes, patch.schemes), densities: axis(base.densities, patch.densities), ...((base.axes || patch.axes) ? { axes: { ...base.axes, ...patch.axes } } : {}), ...((base.conditions || patch.conditions) ? { conditions: patch.conditions ?? base.conditions } : {}) }, schema);
}
export function themeVariables(theme: ResolvedTheme): Readonly<Record<`--faye-ui-${string}`, string>> {
    return Object.freeze(Object.fromEntries(Object.entries(theme.values).map(([key, value]) => [`--faye-ui-${key.replaceAll('.', '-')}`, String(value)])));
}
/** Emit fully resolved values: aliases cannot become stale after a nested scope changes. */
export function themeRule(theme: ResolvedTheme, selector: string): string {
    if (!/^(?::root|\.[a-z][a-z0-9-]*|\[data-faye-ui-theme="[a-z0-9.-]+"\])$/.test(selector))
        throw new ContractError('selector', 'use :root, a simple class, or a theme attribute selector');
    const declarations = Object.entries(themeVariables(theme)).map(([k, v]) => `${k}:${v}`).join(';');
    return `${selector}{color-scheme:${theme.scheme};${declarations}}`;
}
export function contrastRatio(a: string, b: string): number {
    const luminance = (hex: string) => {
        if (!/^#[0-9a-f]{6}$/i.test(hex))
            throw new ContractError('contrast', 'expected opaque six-digit hex colors');
        const values = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        return values[0]! * 0.2126 + values[1]! * 0.7152 + values[2]! * 0.0722;
    };
    const x = luminance(a), y = luminance(b);
    return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}
/** Complete bindings re-declare every alias at its own scope. Overrides on that same scope
 * recompute dependencies; changing a variable on a descendant without a theme boundary cannot. */
function scopedBindings(definition: ThemeDefinition, context: ReturnType<typeof selectContext>): Readonly<Record<`--faye-ui-${string}`, string>> {
    return Object.freeze(Object.fromEntries(Object.entries(contextualTokens(definition, context)).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([name, definition]) => [`--faye-ui-${name.replaceAll('.', '-')}`, typeof definition.$value === 'object' ? `var(--faye-ui-${definition.$value.$ref.replaceAll('.', '-')})` : String(definition.$value)])));
}
/** Live CSS bindings for a whole scope. Use themeVariables(resolveTheme(...)) for resolved non-CSS snapshots. */
export function themeBindings(definition: ThemeDefinition, options: ThemeContextOptions = {}, schema: TokenContract = defaultContract) {
    const checked = defineTheme(definition, schema);
    return scopedBindings(checked, selectContext(checked, options));
}
/** Compile complete scheme/density scopes. Load the emitted CSS before selecting themeId. */
export function compileThemeCSS(definition: ThemeDefinition, schema: TokenContract = defaultContract): string {
    const checked = defineTheme(definition, schema);
    const rules = contextSelections(checked).map(context => {
        let selector = `[data-faye-ui-theme="${checked.id}"][data-faye-ui-scheme="${context.scheme}"][data-faye-ui-density="${context.density}"]`;
        for (const [name, value] of Object.entries(context.axes)) {
            const attribute = `data-faye-ui-axis-${name}`;
            selector += value === checked.axes![name]!.default ? `:is(:not([${attribute}]),[${attribute}="${value}"])` : `[${attribute}="${value}"]`;
        }
        const declarations = Object.entries(scopedBindings(checked, context)).map(([k, v]) => `${k}:${v}`).join(';');
        return `${selector}{color-scheme:${context.scheme};${declarations}}`;
    });
    return '@layer faye-ui.tokens{\n' + rules.join('\n') + '\n}';
}
/** Explicit migration path for older full-token files; unspecified values use the supplied current base. */
export function completeTheme(partial: ThemePatch & {
    id: string;
}, base: ThemeDefinition, schema: TokenContract = defaultContract): ThemeDefinition {
    return extendTheme(base, partial, schema);
}
