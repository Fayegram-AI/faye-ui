import { assertPortable, assertRecord, canonicalJson, ContractError, deepFreeze, type ThemeDefinition, type TokenContract } from '@fayegram-ai/contracts';
import { contract } from '@fayegram-ai/tokens/contract';
import { defineTheme } from '@fayegram-ai/theme';
export interface DesignExchange {
    readonly schemaVersion: 1;
    readonly authority: 'repository';
    readonly sourceRevision: string;
    readonly baseDigest: string;
    readonly payloadDigest: string;
    readonly stableIds: Readonly<Record<string, string>>;
    readonly theme: ThemeDefinition;
}
async function digest(value: unknown): Promise<string> {
    if (!globalThis.crypto?.subtle) throw new ContractError('exchange', 'SHA-256 requires Web Crypto in a secure host context');
    const bytes = new TextEncoder().encode(canonicalJson(value));
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(n => n.toString(16).padStart(2, '0')).join('');
}
function ids(input: Readonly<Record<string, string>>, schema: TokenContract): Readonly<Record<string, string>> {
    assertPortable(input); assertRecord(input, 'exchange.stableIds');
    const values = new Set<string>();
    if (Object.keys(input).length !== Object.keys(schema).length) throw new ContractError('exchange.stableIds', 'every contract token needs exactly one stable ID');
    for (const [name, value] of Object.entries(input)) {
        if (!Object.hasOwn(schema, name) || typeof value !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value) || values.has(value)) throw new ContractError(name, 'unknown token, invalid or duplicate stable ID');
        values.add(value);
    }
    return { ...input };
}
/** Local tool-neutral exchange. Hashes detect changes, not identity/authentication. */
export async function createDesignExchange(theme: ThemeDefinition, sourceRevision: string, stableIds?: Readonly<Record<string, string>>, schema: TokenContract = contract): Promise<DesignExchange> {
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(sourceRevision)) throw new ContractError('exchange.sourceRevision', 'expected a source revision identifier');
    const checked = defineTheme(theme, schema), hash = await digest(checked);
    return deepFreeze({ schemaVersion: 1, authority: 'repository', sourceRevision, baseDigest: hash, payloadDigest: hash, stableIds: ids(stableIds ?? Object.fromEntries(Object.keys(schema).map(name => [name, 'faye-ui:' + name])), schema), theme: checked });
}
/** Prepare an edited payload while retaining the repository base for conflict checking. */
export async function updateDesignExchange(base: DesignExchange, theme: ThemeDefinition, schema: TokenContract = contract): Promise<DesignExchange> {
    await validateDesignExchange(base, schema);
    const checked = defineTheme(theme, schema);
    return deepFreeze({ ...base, theme: checked, payloadDigest: await digest(checked) });
}
export async function validateDesignExchange(input: DesignExchange, schema: TokenContract = contract): Promise<DesignExchange> {
    assertPortable(input); assertRecord(input, 'exchange');
    if (input.schemaVersion !== 1 || input.authority !== 'repository' || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(input.sourceRevision) || !/^[a-f0-9]{64}$/.test(input.baseDigest) || !/^[a-f0-9]{64}$/.test(input.payloadDigest) || Object.keys(input).some(k => !['schemaVersion', 'authority', 'sourceRevision', 'baseDigest', 'payloadDigest', 'stableIds', 'theme'].includes(k))) throw new ContractError('exchange', 'invalid schema, authority, revision or digest');
    ids(input.stableIds, schema); const theme = defineTheme(input.theme, schema);
    if (await digest(theme) !== input.payloadDigest) throw new ContractError('exchange', 'payload digest mismatch');
    return deepFreeze(structuredClone(input));
}
/** Returns reviewed input; persistence remains the caller's explicit repository operation. */
export async function applyDesignExchange(current: ThemeDefinition, incoming: DesignExchange, expectedRevision: string, schema: TokenContract = contract, expectedStableIds?: Readonly<Record<string, string>>): Promise<ThemeDefinition> {
    const checked = await validateDesignExchange(incoming, schema);
    if (checked.sourceRevision !== expectedRevision || checked.baseDigest !== await digest(defineTheme(current, schema))) throw new ContractError('exchange', 'repository revision conflict; export a new base and review the changes');
    const expectedIds = ids(expectedStableIds ?? Object.fromEntries(Object.keys(schema).map(name => [name, 'faye-ui:' + name])), schema);
    if (canonicalJson(checked.stableIds) !== canonicalJson(expectedIds)) throw new ContractError('exchange', 'stable token identity conflict; review explicit ID migration');
    return checked.theme;
}
