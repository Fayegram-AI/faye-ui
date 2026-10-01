import { assertIdentifier, assertPortable, ContractError, deepFreeze, isRecord, type ThemeDefinition, type TokenContract, type TokenDefinition, type TokenSet, type TokenType, type TokenValue, type ResolvedTheme, type Scheme, type Density } from '@faye-ui/contracts';
import { contract as defaultContract } from '@faye-ui/tokens/contract';
const tokenTypes = new Set<TokenType>(['color', 'length', 'duration', 'number', 'fontFamily', 'fontWeight', 'shadow', 'easing', 'string']);
const unsafe = /[;{}<>\\]|\/\*|\*\/|url\s*\(|expression\s*\(|@import|!important/i;
/** Value validation is deliberately conservative for portable theme data. Arbitrary CSS belongs in trusted stylesheets. */
export function validateTokenValue(type: TokenType, value: TokenValue, path: string): void {
    if (typeof value === 'string' && (value.length > 2048 || unsafe.test(value)))
        throw new ContractError(path, 'unsafe CSS token value');
    const n = typeof value === 'number';
    const s = String(value);
    const valid: Record<TokenType, boolean> = {
        color: !n && (/^#[0-9a-f]{3,8}$/i.test(s) && [4, 5, 7, 9].includes(s.length) || /^(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|color)\([\d\s.,%/a-z+-]+\)$/i.test(s) || /^(transparent|currentColor|Canvas|CanvasText|Highlight|HighlightText|ButtonText|ButtonFace)$/.test(s)),
        length: !n && /^-?(?:\d*\.)?\d+(?:px|rem|em|%|vh|vw|dvh|dvw|ch)$/.test(s),
        duration: !n && /^(?:\d*\.)?\d+(?:ms|s)$/.test(s),
        number: n && Number.isFinite(value),
        fontWeight: (n && value >= 1 && value <= 1000) || /^(normal|bold)$/.test(s),
        fontFamily: !n && /^[\w\s,'".-]+$/.test(s),
        shadow: !n && (s === 'none' || /^[\d\s.,%()/a-z#-]+$/i.test(s)),
        easing: !n && (/^(linear|ease|ease-in|ease-out|ease-in-out|step-start|step-end)$/.test(s) || /^(cubic-bezier|steps)\([\d\s.,a-z-]+\)$/.test(s)),
        string: !n && !unsafe.test(s),
    };
    if (!valid[type])
        throw new ContractError(path, `value does not match token type ${type}`);
}
function validateSet(set: TokenSet, schema: TokenContract, path: string): void {
    if (!isRecord(set))
        throw new ContractError(path, 'expected token map');
    for (const [key, definition] of Object.entries(set)) {
        assertIdentifier(key, `${path}.${key}`);
        const spec = schema[key];
        if (!spec)
            throw new ContractError(`${path}.${key}`, 'unknown token');
        if (!isRecord(definition) || !tokenTypes.has(definition.$type))
            throw new ContractError(`${path}.${key}`, 'invalid definition');
        if (Object.keys(definition).some(k => !['$type', '$value', 'description'].includes(k)))
            throw new ContractError(`${path}.${key}`, 'unknown definition property');
        if (definition.$type !== spec.type)
            throw new ContractError(`${path}.${key}`, 'token type disagrees with contract');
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
    assertIdentifier(definition.id, 'theme.id');
    const cssNames = new Set<string>();
    for (const key of Object.keys(schema)) {
        assertIdentifier(key, 'contract');
        const name = key.replaceAll('.', '-');
        if (cssNames.has(name))
            throw new ContractError('contract', 'CSS variable name collision');
        cssNames.add(name);
    }
    if (definition.schemaVersion !== 1)
        throw new ContractError('theme.schemaVersion', 'unsupported schema');
    if (Object.keys(definition).some(k => !['schemaVersion', 'id', 'tokens', 'schemes', 'densities'].includes(k)))
        throw new ContractError('theme', 'unknown property');
    validateSet(definition.tokens, schema, 'theme.tokens');
    for (const key of Object.keys(schema))
        if (!definition.tokens[key])
            throw new ContractError(`theme.tokens.${key}`, 'missing required token');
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
    // Validate every supplied axis combination now, not on the first user interaction.
    for (const scheme of ['light', 'dark'] as const)
        for (const density of ['comfortable', 'compact'] as const)
            resolveSet({ ...definition.tokens, ...definition.schemes?.[scheme], ...definition.densities?.[density] });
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
        const def = set[key];
        if (!def)
            throw new ContractError(stack.at(-1) ?? key, `unresolved reference ${key}`);
        if (visiting.has(key))
            throw new ContractError(key, `reference cycle: ${[...stack, key].join(' -> ')}`);
        visiting.add(key);
        stack.push(key);
        let value: TokenValue;
        if (typeof def.$value === 'object') {
            const target = set[def.$value.$ref];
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
export function resolveTheme(definition: ThemeDefinition, options: {
    scheme?: Scheme;
    density?: Density;
} = {}, schema: TokenContract = defaultContract): ResolvedTheme {
    const checked = defineTheme(definition, schema);
    const scheme = options.scheme ?? 'light';
    const density = options.density ?? 'comfortable';
    if (!['light', 'dark'].includes(scheme) || !['comfortable', 'compact'].includes(density))
        throw new ContractError('theme.options', 'unsupported axis value');
    return deepFreeze({ schemaVersion: 1, id: checked.id, scheme, density, ...resolveSet({ ...checked.tokens, ...checked.schemes?.[scheme], ...checked.densities?.[density] }) });
}
export interface ThemePatch {
    readonly id?: string;
    readonly tokens?: TokenSet;
    readonly schemes?: ThemeDefinition['schemes'];
    readonly densities?: ThemeDefinition['densities'];
}
export function extendTheme(base: ThemeDefinition, patch: ThemePatch, schema: TokenContract = defaultContract): ThemeDefinition {
    assertPortable(patch);
    if (Object.keys(patch).some(key => !['id', 'tokens', 'schemes', 'densities'].includes(key)))
        throw new ContractError('theme.patch', 'unknown patch property');
    const axis = <T extends Record<string, TokenSet>>(a: T | undefined, b: T | undefined): T => Object.fromEntries([...new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})])].map(k => [k, { ...a?.[k], ...b?.[k] }])) as T;
    return defineTheme({ schemaVersion: 1, id: patch.id ?? base.id, tokens: { ...base.tokens, ...patch.tokens }, schemes: axis(base.schemes, patch.schemes), densities: axis(base.densities, patch.densities) }, schema);
}
export function themeVariables(theme: ResolvedTheme): Readonly<Record<`--faye-${string}`, string>> {
    return Object.freeze(Object.fromEntries(Object.entries(theme.values).map(([key, value]) => [`--faye-${key.replaceAll('.', '-')}`, String(value)])));
}
/** Emit fully resolved values: aliases cannot become stale after a nested scope changes. */
export function themeRule(theme: ResolvedTheme, selector: string): string {
    if (!/^(?::root|\.[a-z][a-z0-9-]*|\[data-faye-theme="[a-z0-9.-]+"\])$/.test(selector))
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
/** Compile complete scheme/density scopes. Load the emitted CSS before selecting themeId. */
export function compileThemeCSS(definition: ThemeDefinition, schema: TokenContract = defaultContract): string {
    const checked = defineTheme(definition, schema);
    const rules: string[] = [];
    for (const scheme of ['light', 'dark'] as const)
        for (const density of ['comfortable', 'compact'] as const) {
            const resolved = resolveTheme(checked, { scheme, density }, schema);
            const declarations = Object.entries(themeVariables(resolved)).map(([k, v]) => `${k}:${v}`).join(';');
            rules.push(`[data-faye-theme="${checked.id}"][data-faye-scheme="${scheme}"][data-faye-density="${density}"]{color-scheme:${scheme};${declarations}}`);
        }
    return '@layer faye.tokens{\n' + rules.join('\n') + '\n}';
}
