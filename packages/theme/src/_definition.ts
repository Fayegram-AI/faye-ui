import { assertIdentifier, assertPortable, assertRecord, validateTokenContract, ContractError, isRecord, type ThemeDefinition, type TokenContract, type TokenSet, type TokenType, type TokenValue } from '@fayegram-ai/contracts';
import { validateAxes, contextSelections, contextualTokens, type ThemeContext } from './contexts.js';
import { isCSSLength, isCSSEasing, isCSSColor, isCSSShadow } from './css-values.js';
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
/** Validate every reachable context once. Audits consume values during this same traversal. */
export function validateDefinition(definition: ThemeDefinition, schema: TokenContract,
    visit?: (context: ThemeContext, resolved: ReturnType<typeof resolveSet>) => void): void {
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
    for (const context of contextSelections(definition)) {
        const resolved = resolveSet(contextualTokens(definition, context));
        visit?.(context, resolved);
    }
}
export function resolveSet(set: TokenSet): {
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
