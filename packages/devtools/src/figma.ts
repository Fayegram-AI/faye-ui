/** Optional Figma Variables adapter. Nothing contacts Figma until a host calls the write API. */
import { assertPortable, assertRecord, canonicalJson, ContractError, deepFreeze, isRecord, parsePortable, type ThemeDefinition, type TokenContract, type TokenDefinition, type TokenValue } from '@fayegram-ai/contracts';
import { contract } from '@fayegram-ai/tokens/contract';
import { resolveTheme } from '@fayegram-ai/theme';
import { contextualTokens, selectContext, type ThemeContext, type ThemeContextOptions } from '@fayegram-ai/theme/contexts';
import { parseColor } from '@fayegram-ai/theme/color';
import { editThemeContext } from './theme-model.js';
import { validateDesignExchange, updateDesignExchange, type DesignExchange } from './design-exchange.js';
export type FigmaType = 'COLOR' | 'FLOAT' | 'STRING';
export type FigmaValue = string | number | { readonly r: number; readonly g: number; readonly b: number; readonly a: number } | { readonly type: 'VARIABLE_ALIAS'; readonly id: string };
interface ProjectedValue { readonly value: FigmaValue; readonly aliasStableId?: string; }
export interface FigmaAdapterOptions {
    readonly contexts: readonly ThemeContextOptions[];
    /** Explicit CSS rem conversion for Figma's unitless float values. */
    readonly remPixels: number;
    /** Actual document/account capacity; unsupported counts fail before writes. */
    readonly maxModes: number;
    readonly schema?: TokenContract;
}
export interface FigmaPlan {
    readonly schemaVersion: 1;
    readonly collectionName: string;
    readonly sourceRevision: string;
    readonly sourceDigest: string;
    readonly remPixels: number;
    readonly modes: readonly { readonly key: string; readonly name: string; readonly context: ThemeContext }[];
    readonly variables: readonly { readonly token: string; readonly stableId: string; readonly name: string; readonly description: string; readonly type: FigmaType; readonly values: Readonly<Record<string, ProjectedValue>> }[];
    readonly notices: readonly string[];
}
interface PluginData { getPluginData(key: string): string; setPluginData(key: string, value: string): void; }
export interface FigmaCollectionLike extends PluginData {
    readonly id: string; readonly name: string; readonly defaultModeId: string;
    readonly modes: readonly { readonly modeId: string; readonly name: string }[];
    hiddenFromPublishing: boolean;
    addMode(name: string): string; renameMode(id: string, name: string): void; remove(): void;
}
export interface FigmaVariableLike extends PluginData {
    readonly id: string; readonly variableCollectionId: string; readonly name: string; readonly resolvedType: string;
    description: string; hiddenFromPublishing: boolean; readonly valuesByMode: Readonly<Record<string, unknown>>;
    setValueForMode(mode: string, value: FigmaValue): void; remove(): void;
}
export interface FigmaVariablesHost<C extends FigmaCollectionLike, V extends FigmaVariableLike> {
    getLocalVariableCollectionsAsync(): Promise<readonly C[]>;
    getLocalVariablesAsync(): Promise<readonly V[]>;
    createVariableCollection(name: string): C;
    createVariable(name: string, collection: C, type: FigmaType): V;
}
const dataKey = 'faye-ui-v1';
function validatePlan(plan: FigmaPlan): void {
    assertPortable(plan);
    if (plan.schemaVersion !== 1 || typeof plan.collectionName !== 'string' || !plan.collectionName.trim() || plan.collectionName.length > 100 || typeof plan.sourceRevision !== 'string' || !plan.sourceRevision || !/^[a-f0-9]{64}$/.test(plan.sourceDigest) || !Number.isFinite(plan.remPixels) || plan.remPixels <= 0 || plan.remPixels > 1000 || !Array.isArray(plan.modes) || !plan.modes.length || plan.modes.length > 256 || !Array.isArray(plan.variables) || !plan.variables.length) throw new ContractError('figma.plan', 'invalid plan header');
    const modes = new Set(plan.modes.map(m => m.key)), stable = new Map(plan.variables.map(v => [v.stableId, v]));
    if (modes.size !== plan.modes.length || stable.size !== plan.variables.length || new Set(plan.variables.map(v=>v.token)).size !== plan.variables.length || new Set(plan.variables.map(v=>v.name)).size !== plan.variables.length) throw new ContractError('figma.plan', 'duplicate modes, tokens or identities');
    for (const mode of plan.modes) if (typeof mode.name !== 'string' || !mode.name || mode.key !== canonicalJson(mode.context)) throw new ContractError('figma.plan', 'invalid mode');
    for (const item of plan.variables) {
        if (!['FLOAT','COLOR','STRING'].includes(item.type) || typeof item.name !== 'string' || !item.name || typeof item.token !== 'string' || !item.token || typeof item.stableId !== 'string' || !item.stableId || typeof item.description !== 'string' || Object.keys(item.values).length !== modes.size) throw new ContractError('figma.plan', 'invalid variable');
        for (const key of modes) {
            const projection = item.values[key];
            if (!projection) throw new ContractError(item.token, 'missing mode value');
            if (projection.aliasStableId) { const target = stable.get(projection.aliasStableId); if (!target || target.type !== item.type) throw new ContractError(item.token, 'missing/incompatible alias'); }
            else if (item.type === 'FLOAT' ? typeof projection.value !== 'number' || !Number.isFinite(projection.value) : item.type === 'STRING' ? typeof projection.value !== 'string' : !isRecord(projection.value) || !['r','g','b','a'].every(k=>typeof (projection.value as Record<string,unknown>)[k] === 'number' && Number.isFinite((projection.value as Record<string,number>)[k]) && (projection.value as Record<string,number>)[k]! >= 0 && (projection.value as Record<string,number>)[k]! <= 1)) throw new ContractError(item.token, 'invalid projected value');
        }
    }
    for (const key of modes) {
        const active = new Set<string>(), done = new Set<string>();
        const visit = (id: string) => { if (done.has(id)) return; if (active.has(id) || active.size >= 128) throw new ContractError('figma.plan', 'alias cycle or excessive chain'); active.add(id); const target=stable.get(id)!.values[key]?.aliasStableId; if(target)visit(target); active.delete(id);done.add(id); };
        for (const id of stable.keys()) visit(id);
    }
}
function project(type: string, value: TokenValue, remPixels: number): { type: FigmaType; value: FigmaValue } {
    if (type === 'color') {
        try { const c = parseColor(String(value)); return { type: 'COLOR', value: { r: c.r / 255, g: c.g / 255, b: c.b / 255, a: c.a } }; }
        catch { return { type: 'STRING', value: String(value) }; }
    }
    if (typeof value === 'number') return { type: 'FLOAT', value };
    if (type === 'length') {
        const match = /^([+-]?(?:\d+(?:\.\d+)?|\.\d+))(px|rem)?$/.exec(value);
        if (match && (match[2] || Number(match[1]) === 0)) return { type: 'FLOAT', value: Number(match[1]) * (match[2] === 'rem' ? remPixels : 1) };
    }
    if (type === 'duration') { const match = /^(\d+(?:\.\d+)?|\.\d+)(ms|s)$/.exec(value); if (match) return { type: 'FLOAT', value: Number(match[1]) * (match[2] === 's' ? 1000 : 1) }; }
    if (type === 'fontWeight' && ['normal', 'bold'].includes(value)) return { type: 'FLOAT', value: value === 'normal' ? 400 : 700 };
    return { type: 'STRING', value: String(value) };
}
/** Reviewable projection; aliases and exact repository source remain in the exchange. */
export async function createFigmaPlan(exchange: DesignExchange, collectionName: string, options: FigmaAdapterOptions): Promise<FigmaPlan> {
    const schema: TokenContract = options.schema ?? contract;
    const checked = await validateDesignExchange(exchange, schema);
    assertPortable(options.contexts);
    if (!collectionName.trim() || collectionName.length > 100 || !Number.isFinite(options.remPixels) || options.remPixels <= 0 || options.remPixels > 1000 || !Number.isSafeInteger(options.maxModes) || options.maxModes < 1 || options.maxModes > 256 || !options.contexts.length || options.contexts.length > options.maxModes) throw new ContractError('figma', 'invalid collection, rem conversion or mode capacity');
    const modes = options.contexts.map(context => { const selected = selectContext(checked.theme, context); return { key: canonicalJson(selected), name: [selected.scheme, selected.density, ...Object.entries(selected.axes).map(([k, v]) => k + '=' + v)].join(' / '), context: selected }; });
    if (new Set(modes.map(m => m.key)).size !== modes.length) throw new ContractError('figma', 'duplicate selected contexts');
    const resolved = modes.map(m => resolveTheme(checked.theme, m.context, schema)), sets = modes.map(m => contextualTokens(checked.theme, m.context));
    const projections = new Map(Object.keys(schema).map(name => [name, resolved.map(r => project(schema[name]!.type, r.values[name]!, options.remPixels))]));
    const variableTypes = new Map([...projections].map(([name, values]) => [name, values.every(v => v.type === values[0]!.type) ? values[0]!.type : 'STRING' as FigmaType]));
    // Connected alias variables must share a Figma type in every mode.
    let changed = true;
    while (changed) {
        changed = false;
        for (const set of sets) for (const [name, definition] of Object.entries(set)) if (typeof definition.$value === 'object') {
            const target = definition.$value.$ref;
            if (variableTypes.get(name) !== variableTypes.get(target)) {
                if (variableTypes.get(name) !== 'STRING') { variableTypes.set(name, 'STRING'); changed = true; }
                if (variableTypes.get(target) !== 'STRING') { variableTypes.set(target, 'STRING'); changed = true; }
            }
        }
    }
    const notices: string[] = [];
    const variables = Object.keys(schema).sort().map(name => {
        const type = variableTypes.get(name)!;
        if (type === 'STRING' && ['color', 'length', 'duration'].includes(schema[name]!.type)) notices.push(name + ': retained as exact CSS string; Figma cannot bind this as a native numeric/color value');
        return { token: name, stableId: checked.stableIds[name]!, name: name.replaceAll('.', '/'), description: schema[name]!.description, type, values: Object.fromEntries(modes.map((mode, i) => [mode.key, { value: type === 'STRING' ? String(resolved[i]!.values[name]) : projections.get(name)![i]!.value, ...(typeof sets[i]![name]!.$value === 'object' ? { aliasStableId: (checked.stableIds[(sets[i]![name]!.$value as { $ref: string }).$ref])! } : {}) }])) };
    });
    return deepFreeze({ schemaVersion: 1, collectionName, sourceRevision: checked.sourceRevision, sourceDigest: checked.payloadDigest, remPixels: options.remPixels, modes, variables, notices });
}
export interface FigmaSnapshot {
    readonly schemaVersion: 1;
    readonly collectionId: string;
    readonly plan: FigmaPlan;
    readonly modes: Readonly<Record<string, string>>;
    readonly variables: readonly { readonly id: string; readonly token: string; readonly stableId: string; readonly type: string; readonly values: Readonly<Record<string, FigmaValue>> }[];
}
/** Host-invoked write to a new, unpublished collection. Roll back every acquired resource on failure. */
export async function exportFigmaVariables<C extends FigmaCollectionLike, V extends FigmaVariableLike>(plan: FigmaPlan, host: FigmaVariablesHost<C, V>): Promise<string> {
    validatePlan(plan);
    if ((await host.getLocalVariableCollectionsAsync()).some(c => c.name === plan.collectionName)) throw new ContractError('figma', 'collection name conflict; review a fresh collection name');
    let collection: C | undefined; const created: V[] = [];
    try {
        collection = host.createVariableCollection(plan.collectionName); collection.hiddenFromPublishing = true;
        const modes: Record<string, string> = {};
        for (const [i, mode] of plan.modes.entries()) { const id = i === 0 ? collection.defaultModeId : collection.addMode(mode.name); if (i === 0) collection.renameMode(id, mode.name); modes[mode.key] = id; }
        const variables = new Map<string, V>();
        for (const item of plan.variables) {
            const variable = host.createVariable(item.name, collection, item.type); created.push(variable); variables.set(item.stableId, variable);
            variable.description = item.description; variable.hiddenFromPublishing = true;
            variable.setPluginData(dataKey, JSON.stringify({ token: item.token, stableId: item.stableId }));
        }
        for (const item of plan.variables) for (const [mode, projection] of Object.entries(item.values)) {
            const variable = variables.get(item.stableId)!;
            const target = projection.aliasStableId ? variables.get(projection.aliasStableId) : undefined;
            if (projection.aliasStableId && !target) throw new ContractError(item.token, 'alias stable ID missing');
            variable.setValueForMode(modes[mode]!, target ? { type: 'VARIABLE_ALIAS', id: target.id } : projection.value);
        }
        const metadata = Array.from(JSON.stringify({ plan, modes })), parts = Math.ceil(metadata.length / 20000);
        if (parts > 16) throw new ContractError('figma.plan', 'metadata exceeds bounded chunk budget');
        for (let i = 0; i < parts; i++) collection.setPluginData(dataKey + '-' + i, metadata.slice(i * 20000, (i + 1) * 20000).join(''));
        collection.setPluginData(dataKey, JSON.stringify({ schemaVersion: 1, parts }));
        return collection.id;
    } catch (error) {
        const failures: unknown[] = [error];
        for (const variable of created.reverse()) try { variable.remove(); } catch (cleanup) { failures.push(cleanup); }
        if (collection) try { collection.remove(); } catch (cleanup) { failures.push(cleanup); }
        if (failures.length > 1) throw new AggregateError(failures, 'Figma export failed; some rollback operations also failed');
        throw error;
    }
}
/** Read only. Host edits remain a reviewable snapshot before repository import. */
export async function readFigmaVariables<C extends FigmaCollectionLike, V extends FigmaVariableLike>(host: FigmaVariablesHost<C, V>, collectionId: string): Promise<FigmaSnapshot> {
    const collection = (await host.getLocalVariableCollectionsAsync()).find(c => c.id === collectionId);
    if (!collection) throw new ContractError('figma', 'collection not found');
    const header = parsePortable(collection.getPluginData(dataKey)); assertRecord(header, 'figma.metadata');
    if (header.schemaVersion !== 1 || typeof header.parts !== 'number' || !Number.isSafeInteger(header.parts) || header.parts < 1 || header.parts > 16) throw new ContractError('figma.metadata', 'invalid bounded part count');
    const metadata = parsePortable(Array.from({length:header.parts}, (_, i) => collection.getPluginData(dataKey + '-' + i)).join('')); assertRecord(metadata, 'figma.metadata');
    const variables = (await host.getLocalVariablesAsync()).filter(v => v.variableCollectionId === collectionId).map(variable => {
        const data = parsePortable(variable.getPluginData(dataKey)); assertRecord(data, 'figma.variableMetadata');
        // Native plugin-host records need normalization into this realm's portable
        // data. Figma's main sandbox need not supply the browser structuredClone API.
        const values = parsePortable(JSON.stringify(variable.valuesByMode)); assertRecord(values, 'figma.values');
        return { id: variable.id, token: String(data.token), stableId: String(data.stableId), type: variable.resolvedType, values: values as Record<string, FigmaValue> };
    });
    const snapshot = { schemaVersion: 1, collectionId, plan: metadata.plan, modes: metadata.modes, variables } as unknown as FigmaSnapshot;
    assertPortable(snapshot); return deepFreeze(snapshot);
}
/** No-change import preserves source text/aliases, including native float32 color storage. */
export async function importFigmaVariables(exchange: DesignExchange, snapshot: FigmaSnapshot, options: FigmaAdapterOptions): Promise<{ readonly exchange: DesignExchange; readonly changed: readonly string[] }> {
    assertPortable(snapshot);
    const expected = await createFigmaPlan(exchange, snapshot.plan.collectionName, options), schema: TokenContract = options.schema ?? contract;
    if (snapshot.schemaVersion !== 1 || canonicalJson(snapshot.plan) !== canonicalJson(expected)) throw new ContractError('figma', 'source revision, projection or context conflict');
    const byToken = new Map(snapshot.variables.map(v => [v.token, v])), byId = new Map(snapshot.variables.map(v => [v.id, v]));
    if (byToken.size !== expected.variables.length || byId.size !== snapshot.variables.length || Object.keys(snapshot.modes).length !== expected.modes.length || new Set(Object.values(snapshot.modes)).size !== expected.modes.length) throw new ContractError('figma', 'missing/duplicate variables or mode IDs');
    let theme: ThemeDefinition = exchange.theme; const changed: string[] = [];
    for (const mode of expected.modes) {
        const updates: Record<string, TokenDefinition> = {}, modeId = snapshot.modes[mode.key];
        if (!modeId) throw new ContractError('figma', 'selected mode missing');
        for (const item of expected.variables) {
            const variable = byToken.get(item.token);
            if (!variable || variable.stableId !== item.stableId || variable.type !== item.type || !Object.hasOwn(variable.values, modeId)) throw new ContractError(item.token, 'stable ID/type/value conflict');
            const actual: unknown = variable.values[modeId]!, projection = item.values[mode.key]!;
            const target = isRecord(actual) && actual.type === 'VARIABLE_ALIAS' ? byId.get(String(actual.id)) : undefined;
            if (isRecord(actual) && actual.type === 'VARIABLE_ALIAS' && (!target || target.type !== variable.type)) throw new ContractError(item.token, 'external or incompatible alias');
            // Figma stores RGBA components as float32. Accept only the exact
            // projected value or its deterministic native representation, so
            // real edits are retained without introducing an epsilon tolerance.
            const nativeColor = item.type === 'COLOR' && isRecord(projection.value)
                ? Object.fromEntries(Object.entries(projection.value).map(([key, component]) => [key, Math.fround(component as number)])) : undefined;
            if (target && target.stableId === projection.aliasStableId || !target && !projection.aliasStableId && (canonicalJson(actual) === canonicalJson(projection.value) || nativeColor && canonicalJson(actual) === canonicalJson(nativeColor))) continue;
            let value: TokenValue | { $ref: string };
            const type = schema[item.token]!.type;
            if (target) value = { $ref: target.token };
            else if (item.type === 'COLOR') {
                assertRecord(actual, item.token); const components = ['r', 'g', 'b', 'a'].map(k => actual[k] ?? (k === 'a' ? 1 : undefined));
                if (!components.every(n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1)) throw new ContractError(item.token, 'invalid Figma color');
                value = `rgb(${(components[0] as number) * 255} ${(components[1] as number) * 255} ${(components[2] as number) * 255} / ${components[3]})`;
            } else if (item.type === 'FLOAT') {
                if (typeof actual !== 'number' || !Number.isFinite(actual)) throw new ContractError(item.token, 'invalid Figma float');
                const original = contextualTokens(exchange.theme, mode.context)[item.token]!.$value;
                const text = typeof original === 'object' ? String(resolveTheme(exchange.theme, mode.context, schema).values[item.token]) : String(original);
                value = type === 'length' ? text.endsWith('rem') ? `${actual / options.remPixels}rem` : `${actual}px` : type === 'duration' ? text.endsWith('ms') ? `${actual}ms` : `${actual / 1000}s` : actual;
            } else { if (typeof actual !== 'string') throw new ContractError(item.token, 'invalid Figma string'); value = actual; }
            updates[item.token] = { $type: type, $value: value }; changed.push(item.token + ' @ ' + mode.name);
        }
        if (Object.keys(updates).length) theme = editThemeContext(theme, updates, mode.context, schema);
    }
    return deepFreeze({ exchange: await updateDesignExchange(exchange, theme, schema), changed });
}
