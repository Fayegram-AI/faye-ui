import { validateAxes, contextSelections, contextualTokens, selectContext, type ThemeContextOptions } from './contexts.js';
import { assertIdentifier, assertPortable, assertRecord, validateTokenContract, ContractError, deepFreeze, isRecord, type ThemeDefinition, type TokenContract, type TokenDefinition, type TokenSet, type TokenType, type TokenValue, type ResolvedTheme, type Scheme, type Density } from '@fayegram-ai/contracts';
import { isCSSLength, isCSSEasing, isCSSColor, isCSSShadow } from './css-values.js';
import { contract as defaultContract } from '@fayegram-ai/tokens/contract';
const tokenTypes = new Set<TokenType>(['color', 'length', 'duration', 'number', 'fontFamily', 'fontWeight', 'shadow', 'easing', 'string']);
const unsafe = /[;{}<>\\]|\/\*|\*\/|url\s*\(|expression\s*\(|@import|!important/i;
/** Value validation is deliberately conservative for portable theme data. Arbitrary CSS belongs in trusted stylesheets. */
export function validateTokenValue(type: TokenType, value: TokenValue, path: string): void {
    if (typeof value === 'string' && (value.length > 2048 || unsafe.test(value)))
        throw new ContractError(path, 'unsafe CSS token value');
    const n = typeof value === 'number';
    const s = String(value);
    // Validate the declared type only. Eagerly parsing every grammar for each
    // token adds unrelated color/shadow work to every theme context resolution.
    let valid = false;
    switch (type) {
        case 'color': valid = !n && isCSSColor(s); break;
        case 'length': valid = !n && isCSSLength(s); break;
        case 'duration': valid = !n && /^(?:\d*\.)?\d+(?:ms|s)$/.test(s) && Number.isFinite(Number.parseFloat(s)); break;
        case 'number': valid = n && Number.isFinite(value); break;
        case 'fontWeight': valid = (n && value >= 1 && value <= 1000) || /^(normal|bold)$/.test(s); break;
        case 'fontFamily': valid = !n && /^[\w\s,'".-]+$/.test(s); break;
        case 'shadow': valid = !n && isCSSShadow(s); break;
        case 'easing': valid = !n && isCSSEasing(s); break;
        case 'string': valid = !n && !unsafe.test(s); break;
    }
    if (!valid)
        throw new ContractError(path, `value does not match token type ${type}`);
}
function validateSet(set: TokenSet, schema: TokenContract, path: string): void {
    if (!isRecord(set))
        throw new ContractError(path, 'expected token map');
    for (const [key, definition] of Object.entries(set)) {
        assertIdentifier(key, `${path}.${key}`);
        const spec = Object.hasOwn(schema, key) ? schema[key] : undefined;
        if (!spec)
            throw new ContractError(`${path}.${key}`, 'unknown token');
        if (!isRecord(definition) || !tokenTypes.has(definition.$type))
            throw new ContractError(`${path}.${key}`, 'invalid definition');
        if (Object.keys(definition).some(k => !['$type', '$value', 'description'].includes(k)))
            throw new ContractError(`${path}.${key}`, 'unknown definition property');
        if (definition.$type !== spec.type)
            throw new ContractError(`${path}.${key}`, 'token type disagrees with contract');
        if (definition.description !== undefined && typeof definition.description !== 'string')
            throw new ContractError(`${path}.${key}.description`, 'expected string');
        const value = definition.$value;
        if (isRecord(value)) {
            if (Object.keys(value).length !== 1 || typeof value.$ref !== 'string')
                throw new ContractError(`${path}.${key}`, 'invalid token reference');
            assertIdentifier(value.$ref, `${path}.${key}.$ref`);
        }
        else if (typeof value === 'string' || typeof value === 'number')
            validateTokenValue(definition.$type, value, `${path}.${key}`);
        else
            throw new ContractError(`${path}.${key}`, 'invalid token value');
    }
}
export function defineTheme(definition: ThemeDefinition, schema: TokenContract = defaultContract): ThemeDefinition {
    assertPortable(definition);
    assertRecord(definition, 'theme');
    assertIdentifier(definition.id, 'theme.id');
    validateTokenContract(schema);
    if (definition.schemaVersion !== 1)
        throw new ContractError('theme.schemaVersion', 'unsupported schema');
    if (Object.keys(definition).some(k => !['schemaVersion', 'id', 'tokens', 'schemes', 'densities', 'axes', 'conditions'].includes(k)))
        throw new ContractError('theme', 'unknown property');
    validateSet(definition.tokens, schema, 'theme.tokens');
    for (const key of Object.keys(schema))
        if (!Object.hasOwn(definition.tokens, key))
            throw new ContractError(`theme.tokens.${key}`, 'missing required token');
    if (definition.schemes !== undefined)
        assertRecord(definition.schemes, 'theme.schemes');
    if (definition.densities !== undefined)
        assertRecord(definition.densities, 'theme.densities');
    for (const [key, set] of Object.entries(definition.schemes ?? {})) {
        if (!['light', 'dark'].includes(key))
            throw new ContractError('theme.schemes', 'unsupported scheme');
        validateSet(set, schema, `theme.schemes.${key}`);
    }
    for (const [key, set] of Object.entries(definition.densities ?? {})) {
        if (!['comfortable', 'compact'].includes(key))
            throw new ContractError('theme.densities', 'unsupported density');
        validateSet(set, schema, `theme.densities.${key}`);
    }
    validateAxes(definition, (set, path) => validateSet(set, schema, path));
    // Fail references in every reachable context before emitting assets.
    for (const context of contextSelections(definition))
        resolveSet(contextualTokens(definition, context));
    return deepFreeze(structuredClone(definition));
}
function resolveSet(set: TokenSet): {
    values: Record<string, TokenValue>;
    types: Record<string, TokenType>;
} {
    const values: Record<string, TokenValue> = {};
    const types: Record<string, TokenType> = {};
    const visiting = new Set<string>();
    const stack: string[] = [];
    const visit = (key: string): TokenValue => {
        if (Object.hasOwn(values, key))
            return values[key]!;
        const def = Object.hasOwn(set, key) ? set[key] : undefined;
        if (!def)
            throw new ContractError(stack.at(-1) ?? key, `unresolved reference ${key}`);
        if (visiting.has(key))
            throw new ContractError(key, `reference cycle: ${[...stack, key].join(' -> ')}`);
        visiting.add(key);
        stack.push(key);
        let value: TokenValue;
        if (typeof def.$value === 'object') {
            const target = Object.hasOwn(set, def.$value.$ref) ? set[def.$value.$ref] : undefined;
            if (target && target.$type !== def.$type)
                throw new ContractError(key, 'reference type mismatch');
            value = visit(def.$value.$ref);
        }
        else
            value = def.$value;
        validateTokenValue(def.$type, value, key);
        values[key] = value;
        types[key] = def.$type;
        stack.pop();
        visiting.delete(key);
        return value;
    };
    Object.keys(set).sort().forEach(visit);
    return { values, types };
}
export function resolveTheme(definition: ThemeDefinition, options: ThemeContextOptions = {}, schema: TokenContract = defaultContract): ResolvedTheme {
    const checked = defineTheme(definition, schema);
    const context = selectContext(checked, options);
    return deepFreeze({ schemaVersion: 1, id: checked.id, ...context, ...resolveSet(contextualTokens(checked, context)) });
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
