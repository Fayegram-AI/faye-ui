/** Explicit, offline DTCG 2025.10 interchange. No runtime component imports or network reads. */
import { assertPortable, assertRecord, canonicalJson, parsePortable, ContractError, deepFreeze, isRecord, type JsonValue } from '@fayegram-ai/contracts';
export const DTCG_VERSION = '2025.10';
export const DTCG_MAX_CONTEXTS = 256;
export type DTCGType = 'color' | 'dimension' | 'fontFamily' | 'fontWeight' | 'duration' | 'cubicBezier' | 'number' | 'strokeStyle' | 'border' | 'transition' | 'shadow' | 'gradient' | 'typography';
export interface DTCGToken { readonly $type: DTCGType; readonly $value: JsonValue; readonly $description?: string; readonly $extensions?: Readonly<Record<string, JsonValue>>; readonly $deprecated?: boolean | string; }
export interface DTCGDocument { readonly [key: string]: JsonValue; }
export interface DTCGResult { readonly source: DTCGDocument; readonly tokens: Readonly<Record<string, DTCGToken>>; }
const own = (o: object, k: string) => Object.hasOwn(o, k);
function fail(path: string, message: string): never { throw new ContractError(path, message); }
const token = (o: unknown): boolean => isRecord(o) && (own(o, '$value') || (own(o, '$ref') && (own(o, '$type') || typeof o.$ref === 'string' && o.$ref.includes('/$value')) && !Object.keys(o).some(k => !k.startsWith('$'))));
const number = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const types = new Set<string>(['color', 'dimension', 'fontFamily', 'fontWeight', 'duration', 'cubicBezier', 'number', 'strokeStyle', 'border', 'transition', 'shadow', 'gradient', 'typography']);
const weights: Readonly<Record<string, number>> = Object.freeze({ thin: 100, hairline: 100, 'extra-light': 200, 'ultra-light': 200, light: 300, normal: 400, regular: 400, book: 400, medium: 500, 'semi-bold': 600, 'demi-bold': 600, bold: 700, 'extra-bold': 800, 'ultra-bold': 800, black: 900, heavy: 900, 'extra-black': 950, 'ultra-black': 950 });
export const DTCG_FONT_WEIGHTS = weights;
function pointer(document: unknown, reference: string): unknown {
    if (!reference.startsWith('#')) fail(reference, 'only same-document JSON pointers are accepted here');
    let fragment: string;
    try { fragment = decodeURIComponent(reference.slice(1)); } catch { return fail(reference, 'invalid URI fragment'); }
    if (fragment === '') return document;
    if (!fragment.startsWith('/')) fail(reference, 'invalid JSON pointer');
    let value: unknown = document;
    for (const encoded of fragment.slice(1).split('/')) {
        if (/~(?![01])/u.test(encoded)) fail(reference, 'invalid JSON pointer escape');
        const key = encoded.replaceAll('~1', '/').replaceAll('~0', '~');
        if (Array.isArray(value) ? !/^(0|[1-9]\d*)$/.test(key) || !own(value, key) : !isRecord(value) || !own(value, key)) fail(reference, 'unresolved JSON pointer');
        value = (value as Record<string, unknown>)[key];
    }
    return value;
}
function merge(a: Record<string, unknown>, b: Record<string, unknown>): Record<string, unknown> {
    const out = { ...a };
    for (const [key, value] of Object.entries(b)) out[key] = !key.startsWith('$') && isRecord(value) && isRecord(out[key]) && !token(value) && !token(out[key]) ? merge(out[key] as Record<string, unknown>, value) : value;
    return out;
}
function metadata(o: Record<string, unknown>, path: string): void {
    if (o.$description !== undefined && typeof o.$description !== 'string') fail(path, 'description must be a string');
    if (o.$deprecated !== undefined && typeof o.$deprecated !== 'string' && typeof o.$deprecated !== 'boolean') fail(path, 'deprecated must be boolean or string');
    if (o.$extensions !== undefined) assertRecord(o.$extensions, path + '.$extensions');
    if (o.$type !== undefined && (typeof o.$type !== 'string' || !types.has(o.$type))) fail(path, 'unsupported DTCG type');
}
function validate(type: DTCGType, v: unknown, path: string): void {
    const check = (ok: unknown, detail = 'invalid ' + type + ' value') => { if (!ok) fail(path, detail); };
    const fields = (shape: Record<string, DTCGType>, optional: readonly string[] = []) => {
        assertRecord(v, path);
        for (const [key, t] of Object.entries(shape)) validate(t, v[key], path + '.' + key);
        check(Object.keys(v).every(key => own(shape, key) || optional.includes(key)), 'unexpected composite field');
    };
    switch (type) {
        case 'number': check(number(v)); break;
        case 'fontWeight': check(number(v) ? v >= 1 && v <= 1000 : typeof v === 'string' && own(weights, v)); break;
        case 'fontFamily': check(typeof v === 'string' ? !!v : Array.isArray(v) && v.length > 0 && v.every(s => typeof s === 'string' && !!s)); break;
        case 'dimension': case 'duration': assertRecord(v, path); check(number(v.value) && (type === 'dimension' ? ['px', 'rem'] : ['ms', 's']).includes(String(v.unit)) && Object.keys(v).every(k => ['value', 'unit'].includes(k))); break;
        case 'cubicBezier': check(Array.isArray(v) && v.length === 4 && v.every(number) && v[0]! >= 0 && v[0]! <= 1 && v[2]! >= 0 && v[2]! <= 1); break;
        case 'color': {
            assertRecord(v, path);
            check(['srgb', 'srgb-linear', 'hsl', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'display-p3', 'a98-rgb', 'prophoto-rgb', 'rec2020', 'xyz-d50', 'xyz-d65'].includes(String(v.colorSpace)));
            check(Array.isArray(v.components) && v.components.length === 3 && v.components.every(x => number(x) || x === 'none'));
            const ranges: Record<string, readonly [number, number, boolean?][]> = {
                hsl: [[0, 360, true], [0, 100], [0, 100]], hwb: [[0, 360, true], [0, 100], [0, 100]],
                lab: [[0, 100], [-Infinity, Infinity], [-Infinity, Infinity]], lch: [[0, 100], [0, Infinity], [0, 360, true]],
                oklab: [[0, 1], [-Infinity, Infinity], [-Infinity, Infinity]], oklch: [[0, 1], [0, Infinity], [0, 360, true]],
            };
            const bounds = ranges[String(v.colorSpace)] ?? [[0, 1], [0, 1], [0, 1]];
            check((v.components as (number | string)[]).every((x, i) => x === 'none' || number(x) && x >= bounds[i]![0] && (bounds[i]![2] ? x < bounds[i]![1] : x <= bounds[i]![1])), 'color component outside declared space range');
            check(v.alpha === undefined || number(v.alpha) && v.alpha >= 0 && v.alpha <= 1);
            check(v.hex === undefined || typeof v.hex === 'string' && /^#[0-9a-f]{6}$/i.test(v.hex));
            check(Object.keys(v).every(k => ['colorSpace', 'components', 'alpha', 'hex'].includes(k)));
            break;
        }
        case 'strokeStyle':
            if (typeof v === 'string') check(['solid', 'dashed', 'dotted', 'double', 'groove', 'ridge', 'outset', 'inset'].includes(v));
            else { assertRecord(v, path); check(Array.isArray(v.dashArray) && v.dashArray.length > 0 && ['round', 'butt', 'square'].includes(String(v.lineCap)) && Object.keys(v).every(k => ['dashArray', 'lineCap'].includes(k))); (v.dashArray as unknown[]).forEach((x, i) => validate('dimension', x, path + '.dashArray.' + i)); }
            break;
        case 'border': fields({ color: 'color', width: 'dimension', style: 'strokeStyle' }); break;
        case 'transition': fields({ duration: 'duration', delay: 'duration', timingFunction: 'cubicBezier' }); break;
        case 'typography': fields({ fontFamily: 'fontFamily', fontSize: 'dimension', fontWeight: 'fontWeight', letterSpacing: 'dimension', lineHeight: 'number' }); break;
        case 'shadow':
            if (Array.isArray(v)) { check(v.length > 0); v.forEach((x, i) => { check(!Array.isArray(x), 'shadow references cannot flatten arrays'); validate('shadow', x, path + '.' + i); }); }
            else { fields({ color: 'color', offsetX: 'dimension', offsetY: 'dimension', blur: 'dimension', spread: 'dimension' }, ['inset']); check((v as Record<string, unknown>).inset === undefined || typeof (v as Record<string, unknown>).inset === 'boolean'); }
            break;
        case 'gradient':
            check(Array.isArray(v) && v.length > 0);
            (v as unknown[]).forEach((stop, i) => { assertRecord(stop, path + '.' + i); validate('color', stop.color, path + '.' + i + '.color'); check(number(stop.position) && Object.keys(stop).every(k => ['color', 'position'].includes(k))); });
            (v as Record<string, unknown>[]).forEach(stop => { stop.position = Math.max(0, Math.min(1, stop.position as number)); });
            break;
    }
}
/** Preserve authoring metadata/references in source; resolved values live in a separate snapshot. */
export function resolveDTCG(input: DTCGDocument): DTCGResult {
    assertPortable(input); assertRecord(input, 'dtcg');
    let remaining = 20000;
    const spend = () => { if (--remaining < 0) fail('dtcg', 'expanded document exceeds complexity limit'); };
    const source = structuredClone(input), expanded = new WeakMap<object, Record<string, unknown>>(), extending = new Set<object>();
    const group = (value: unknown, path: string): Record<string, unknown> => {
        spend();
        assertRecord(value, path);
        if (token(value)) fail(path, 'extension target must be a group');
        if (expanded.has(value)) return expanded.get(value)!;
        if (extending.has(value)) fail(path, 'group extension cycle');
        if (extending.size >= 128) fail(path, 'group extension chain exceeds complexity limit');
        extending.add(value); metadata(value, path);
        let out: Record<string, unknown> = {};
        if (value.$extends !== undefined && value.$ref !== undefined) fail(path, 'group cannot have both extends and ref');
        const extension = value.$extends ?? value.$ref;
        if (extension !== undefined) {
            if (typeof extension !== 'string') fail(path, 'extends must be a reference string');
            const ref = extension;
            const target = /^\{[^{}]+\}$/.test(ref) ? ref.slice(1, -1).split('.').reduce<unknown>((o, k) => isRecord(o) && own(o, k) ? o[k] : fail(path, 'unresolved group'), source) : pointer(source, ref);
            out = group(target, path + '.$extends');
        }
        out = merge(out, Object.fromEntries(Object.entries(value).filter(([k]) => !['$extends', '$ref'].includes(k))));
        for (const [key, child] of Object.entries(out)) {
            if (key.startsWith('$') && key !== '$root') { if (!['$type', '$description', '$extensions', '$deprecated'].includes(key)) fail(path, 'unsupported group property ' + key); continue; }
            if (key !== '$root' && (!key || /[$.{}]/.test(key[0]!) || /[.{}]/.test(key))) fail(path, 'invalid token/group name');
            assertRecord(child, path + '.' + key);
            if (key === '$root' && !token(child)) fail(path, '$root must be a token');
            if (!token(child) && typeof child.$ref === 'string' && !Object.keys(child).some(k => !k.startsWith('$'))) {
                const target = pointer(source, child.$ref);
                const targetIsGroup = isRecord(target) && !token(target) && Object.entries(target).every(([k, v]) => k.startsWith('$') || isRecord(v));
                if (!targetIsGroup) { const { $ref, ...rest } = child; out[key] = { ...rest, $value: { $ref } }; continue; }
            }
            if (!token(child)) out[key] = group(child, path + '.' + key);
        }
        extending.delete(value); expanded.set(value, out); return out;
    };
    const document = group(source, 'dtcg'), definitions = new Map<string, Record<string, unknown>>();
    const flatten = (o: Record<string, unknown>, names: string[], inherited?: unknown) => {
        spend();
        const type = o.$type ?? inherited;
        for (const [name, child] of Object.entries(o)) if (!name.startsWith('$') || name === '$root') {
            const path = [...names, name].join('.');
            assertRecord(child, path);
            if (token(child)) {
                metadata(child, path); const t = child.$type ?? type;
                if (typeof t !== 'string' || !types.has(t)) fail(path, 'token has no valid type');
                if (own(child, '$value') && own(child, '$ref')) fail(path, 'value and reference are mutually exclusive');
                if (Object.keys(child).some(k => !['$value', '$ref', '$type', '$description', '$extensions', '$deprecated'].includes(k))) fail(path, 'unsupported token property');
                definitions.set(path, { ...child, $type: t });
            } else flatten(child as Record<string, unknown>, [...names, name], type);
        }
    };
    flatten(document, []);
    const active = new Set<string>(), result: Record<string, DTCGToken> = {};
    const resolveValue = (v: unknown, path: string): JsonValue => {
        spend();
        if (active.size >= 128) fail(path, 'reference chain exceeds complexity limit');
        if (typeof v === 'string' && /^\{[^{}]+\}$/.test(v)) return resolveToken(v.slice(1, -1)).$value;
        if (isRecord(v) && own(v, '$ref')) {
            if (Object.keys(v).length !== 1 || typeof v.$ref !== 'string') fail(path, 'invalid value reference');
            const key = 'pointer:' + v.$ref;
            if (active.has(key)) fail(path, 'JSON pointer cycle');
            active.add(key); const resolved = resolveValue(pointer(document, v.$ref), path); active.delete(key); return resolved;
        }
        if (Array.isArray(v)) return v.map((x, i) => resolveValue(x, path + '.' + i));
        if (isRecord(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, resolveValue(x, path + '.' + k)]));
        return v as JsonValue;
    };
    const resolveToken = (path: string): DTCGToken => {
        if (own(result, path)) return result[path]!;
        const def = definitions.get(path); if (!def) return fail(path, 'unresolved token alias');
        if (active.has(path)) fail(path, 'token alias cycle');
        active.add(path);
        if (typeof def.$value === 'string' && /^\{[^{}]+\}$/.test(def.$value)) {
            const other = definitions.get(def.$value.slice(1, -1));
            if (other && other.$type !== def.$type) fail(path, 'token alias type mismatch');
        }
        const value = resolveValue(own(def, '$ref') ? { $ref: def.$ref } : def.$value, path);
        validate(def.$type as DTCGType, value, path);
        const { $ref: _reference, ...rest } = def;
        const resolved = { ...rest, $value: value } as unknown as DTCGToken;
        active.delete(path); result[path] = resolved; return resolved;
    };
    [...definitions.keys()].sort().forEach(resolveToken);
    assertPortable(result);
    return deepFreeze({ source, tokens: result });
}
/** Parse and validate source; exported source retains authoring references/metadata. */
export function parseDTCG(source: string): DTCGResult { return resolveDTCG(parsePortable(source) as DTCGDocument); }
export function serializeDTCG(source: DTCGDocument): string { return canonicalJson(resolveDTCG(source).source) + '\n'; }

export interface DTCGResolverOptions {
    /** Explicit URI-to-document map. Nothing is read from filesystem or network. */
    readonly files?: Readonly<Record<string, DTCGDocument>>;
    /** Inputs are case-sensitive strings; absent required modifiers are errors. */
    readonly inputs?: Readonly<Record<string, string>>;
}
export interface DTCGResolverResult extends DTCGResult { readonly selection: Readonly<Record<string, string>>; readonly warnings: readonly string[]; }
/** Ordered sets/modifiers are merged before token aliases are evaluated. */
export function resolveDTCGResolver(input: DTCGDocument, options: DTCGResolverOptions = {}): DTCGResolverResult {
    assertPortable(input); assertPortable(options); assertRecord(input, 'resolver');
    if (input.version !== DTCG_VERSION || !Array.isArray(input.resolutionOrder)) fail('resolver', 'expected version 2025.10 and resolutionOrder');
    const files = options.files ?? {}, inputs = options.inputs ?? {}, selection: Record<string, string> = {}, warnings: string[] = [];
    const names = new Set<string>(), modifiers = new Map<string, Record<string, unknown>>(), stack = new Set<string>();
    const dereference = (v: unknown, base: DTCGDocument = input, location = ''): { value: unknown; document: DTCGDocument; location: string } => {
        if (!isRecord(v) || !own(v, '$ref')) return { value: v, document: base, location };
        if (typeof v.$ref !== 'string' || Object.keys(v).length !== 1) return fail('resolver', 'invalid reference object');
        const key = location + '|' + v.$ref;
        if (stack.has(key)) fail('resolver', 'reference cycle');
        stack.add(key);
        const split = v.$ref.indexOf('#'), uri = split === -1 ? v.$ref : v.$ref.slice(0, split), fragment = split === -1 ? '#' : v.$ref.slice(split);
        if (fragment.startsWith('#/resolutionOrder/')) fail(v.$ref, 'inline resolution items cannot be referenced');
        const normalized = uri ? new URL(uri, new URL(location || 'resolver.json', 'https://dtcg.invalid/')).href.replace('https://dtcg.invalid/', '') : location;
        const doc = uri ? own(files, normalized) ? files[normalized]! : fail(v.$ref, 'external document missing from explicit files map') : base;
        assertRecord(doc, v.$ref);
        const result = dereference(pointer(doc, fragment), doc as DTCGDocument, normalized);
        stack.delete(key); return result;
    };
    const order = input.resolutionOrder.map((item, i) => {
        const isReference = isRecord(item) && own(item, '$ref');
        const resolved = dereference(item); assertRecord(resolved.value, 'resolver.resolutionOrder.' + i);
        const value = resolved.value;
        const name = isReference ? String((item as Record<string, string>).$ref).split('/').at(-1)! : value.name;
        const type = isReference ? own(value, 'contexts') ? 'modifier' : 'set' : value.type;
        if (typeof name !== 'string' || !name || !['set', 'modifier'].includes(String(type)) || names.has(name)) fail('resolver', 'missing/duplicate inline or referenced name/type');
        names.add(name);
        if (type === 'modifier') {
            assertRecord(value.contexts, name + '.contexts');
            const contexts = Object.keys(value.contexts);
            if (!contexts.length) fail(name, 'modifier has no contexts');
            if (contexts.length === 1) warnings.push(name + ': modifier has only one context');
            if (value.default !== undefined && (typeof value.default !== 'string' || !own(value.contexts, value.default))) fail(name, 'invalid default context');
            modifiers.set(name, value);
        } else if (!Array.isArray(value.sources)) fail(name, 'set needs sources');
        return { ...resolved, name, type };
    });
    let combinations = 1;
    for (const [name, value] of modifiers) {
        combinations *= Object.keys(value.contexts as object).length;
        if (combinations > DTCG_MAX_CONTEXTS) fail('resolver', 'context product exceeds 256');
        const selected = inputs[name] ?? value.default;
        if (typeof selected !== 'string' || !own(value.contexts as object, selected)) fail(name, 'missing or invalid context input');
        selection[name] = selected;
    }
    for (const [name, value] of Object.entries(inputs)) if (typeof value !== 'string' || !modifiers.has(name)) fail(name, 'unknown modifier or non-string input');
    let merged: Record<string, unknown> = {};
    const visiting = new Set<object>();
    const sources = (items: unknown, document: DTCGDocument, location: string) => {
        if (!Array.isArray(items)) fail('resolver.sources', 'expected an array');
        for (const item of items as unknown[]) {
            const target = dereference(item, document, location); assertRecord(target.value, 'resolver.source');
            if (visiting.has(target.value)) fail('resolver', 'set source cycle');
            if (visiting.size >= 128) fail('resolver', 'set chain exceeds complexity limit');
            if (own(target.value, 'contexts')) fail('resolver', 'sources cannot reference modifiers or modifier contexts');
            if (isRecord(item) && typeof item.$ref === 'string' && /#\/modifiers\//.test(item.$ref)) fail('resolver', 'sources cannot reference modifier contexts');
            if (own(target.value, 'sources')) { visiting.add(target.value); sources(target.value.sources, target.document, target.location); visiting.delete(target.value); }
            else merged = merge(merged, target.value);
        }
    };
    for (const item of order) sources(item.type === 'set' ? (item.value as Record<string, unknown>).sources : ((item.value as Record<string, unknown>).contexts as Record<string, unknown>)[selection[item.name]!], item.document, item.location);
    const result = resolveDTCG(merged as DTCGDocument);
    return deepFreeze({ ...result, selection, warnings });
}
