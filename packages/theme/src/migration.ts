import { assertIdentifier, assertPortable, assertRecord, ContractError, deepFreeze, type ThemeDefinition, type TokenContract, type TokenSet, type TokenDefinition } from '@fayegram-ai/contracts';
import { contract } from '@fayegram-ai/tokens/contract';
import { defineTheme } from './index.js';
import { auditThemeContrast } from './audit.js';
export interface ThemeMigrationOptions {
    readonly base: ThemeDefinition;
    readonly schema?: TokenContract;
    readonly id?: string;
    /** Explicit stable-name changes; aliases in every context are updated too. */
    readonly renames?: Readonly<Record<string, string>>;
    /** Exact obsolete names to discard. Unknown names otherwise fail. */
    readonly remove?: readonly string[];
}
export interface ThemeMigrationResult {
    readonly theme: ThemeDefinition;
    readonly added: readonly string[];
    readonly removed: readonly string[];
    readonly renamed: Readonly<Record<string, string>>;
    readonly contrast: ReturnType<typeof auditThemeContrast>;
    readonly reviewRequired: true;
}
/** Upgrade a version-1 partial/full theme with a supplied current base, never an implicit reset. */
export function migrateTheme(input: unknown, options: ThemeMigrationOptions): ThemeMigrationResult {
    assertPortable(input); assertRecord(input, 'migration.theme');
    const schema = options.schema ?? contract, base = defineTheme(options.base, schema);
    const renames = options.renames ?? {}, remove = new Set(options.remove ?? []);
    assertPortable(renames); assertPortable(options.remove ?? []);
    if (input.schemaVersion !== 1 || !Object.hasOwn(input, 'tokens') || Object.keys(input).some(k => !['schemaVersion', 'id', 'tokens', 'schemes', 'densities', 'axes', 'conditions'].includes(k))) throw new ContractError('migration.theme', 'only documented version-1 themes are accepted');
    const targets = new Set<string>();
    for (const [old, name] of Object.entries(renames)) {
        assertIdentifier(old, 'migration.rename'); assertIdentifier(name, 'migration.rename');
        if (!Object.hasOwn(schema, name) || remove.has(old) || old === name || targets.has(name) || Object.hasOwn(renames, name)) throw new ContractError('migration.rename', 'invalid target, duplicate, removal or chained rename');
        targets.add(name);
    }
    const seen = new Set<string>(), removed = new Set<string>();
    const set = (value: unknown, path: string): TokenSet => {
        assertRecord(value, path); const result: Record<string, TokenDefinition> = {};
        for (const [old, definition] of Object.entries(value)) {
            seen.add(old);
            if (remove.has(old)) { removed.add(old); continue; }
            const name = renames[old] ?? old;
            if (Object.hasOwn(result, name)) throw new ContractError(path, 'rename collides with existing token ' + name);
            assertRecord(definition, path + '.' + old);
            let token = structuredClone(definition);
            if (token.$value && typeof token.$value === 'object') {
                assertRecord(token.$value, path + '.' + old + '.$value');
                const ref = token.$value.$ref;
                if (typeof ref !== 'string') throw new ContractError(path, 'invalid alias');
                token = { ...token, $value: { ...token.$value, $ref: renames[ref] ?? ref } };
            }
            result[name] = token as unknown as TokenDefinition;
        }
        return result;
    };
    const overrides = set(input.tokens, 'migration.tokens');
    const map = (value: unknown, path: string) => { assertRecord(value, path); return Object.fromEntries(Object.entries(value).map(([key, tokens]) => [key, set(tokens, path + '.' + key)])); };
    const axisMap = (defaults: Readonly<Record<string, TokenSet | undefined>> | undefined, incoming: unknown, path: string) => {
        const overrides = incoming === undefined ? {} : map(incoming, path);
        return Object.fromEntries([...new Set([...Object.keys(defaults ?? {}), ...Object.keys(overrides)])].map(key => [key, { ...defaults?.[key], ...overrides[key] }]));
    };
    const theme: ThemeDefinition = {
        schemaVersion: 1, id: options.id ?? String(input.id ?? base.id), tokens: { ...base.tokens, ...overrides },
        schemes: axisMap(base.schemes, input.schemes, 'migration.schemes'),
        densities: axisMap(base.densities, input.densities, 'migration.densities'),
        ...(base.axes ? { axes: base.axes } : {}), ...(base.conditions ? { conditions: base.conditions } : {}),
    };
    if (input.axes !== undefined) {
        assertRecord(input.axes, 'migration.axes');
        const axes = Object.fromEntries(Object.entries(input.axes).map(([name, axis]) => {
            assertRecord(axis, 'migration.axes.' + name);
            if (Object.keys(axis).some(k => !['default', 'values'].includes(k)) || typeof axis.default !== 'string') throw new ContractError(name, 'invalid axis');
            return [name, { default: axis.default, values: map(axis.values, 'migration.axes.' + name) }];
        }));
        Object.assign(theme, { axes: { ...base.axes, ...axes } });
    }
    if (input.conditions !== undefined) {
        if (!Array.isArray(input.conditions)) throw new ContractError('migration.conditions', 'expected array');
        Object.assign(theme, { conditions: input.conditions.map((condition, i) => { assertRecord(condition, 'migration.conditions.' + i); return { ...condition, tokens: set(condition.tokens, 'migration.conditions.' + i) }; }) });
    }
    for (const name of [...Object.keys(renames), ...remove]) if (!seen.has(name)) throw new ContractError('migration', 'requested rename/removal not present: ' + name);
    const checked = defineTheme(theme, schema);
    return deepFreeze({ theme: checked, added: Object.keys(schema).filter(k => !Object.hasOwn(overrides, k)).sort(), removed: [...removed].sort(), renamed: { ...renames }, contrast: auditThemeContrast(checked, { schema }), reviewRequired: true });
}
