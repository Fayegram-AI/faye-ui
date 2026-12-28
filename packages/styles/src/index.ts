import { assertIdentifier, assertPortable, assertRecord, validateTokenContract, ContractError, deepFreeze, validateDescriptor, type ComponentDescriptor, type ComponentSheet, type SheetPatch, type StyleRule, type Declarations, type CompiledSheet, type TokenContract } from '@fayegram-ai/contracts';
import { contract as defaultContract } from '@fayegram-ai/tokens/contract';
import { breakpoints } from '@fayegram-ai/tokens/scales';
export const LAYERS = '@layer faye-ui.reset,faye-ui.tokens,faye-ui.base,faye-ui.components,faye-ui.variants,faye-ui.brand,faye-ui.product,faye-ui.local;';
import { declarations } from './_declarations.js';
const states: Record<string, string> = { hover: ':hover', active: ':active', 'focus-visible': '[data-faye-ui-focus-ring]', disabled: ':is(:disabled,[data-disabled],[aria-disabled="true"])', checked: ':is(:checked,[data-checked],[aria-checked="true"])', selected: ':is([data-selected],[aria-selected="true"])', open: ':is([data-open],[data-popup-open])', invalid: ':is([data-invalid],[aria-invalid="true"])' };
function validateSheetShape(sheet: ComponentSheet): void {
    assertPortable(sheet);
    assertRecord(sheet, 'sheet');
    if (Object.keys(sheet).some(k => !['schemaVersion', 'id', 'component', 'defaults', 'rules'].includes(k)))
        throw new ContractError('sheet', 'unknown property');
    if (sheet.schemaVersion !== 1)
        throw new ContractError('sheet.schemaVersion', 'unsupported schema');
    assertIdentifier(sheet.id, 'sheet.id');
    assertIdentifier(sheet.component, 'sheet.component');
    if (sheet.defaults !== undefined) {
        assertRecord(sheet.defaults, 'sheet.defaults');
        for (const [key, value] of Object.entries(sheet.defaults)) {
            assertIdentifier(key, 'sheet.defaults');
            if (key.includes('.') || (value !== null && !['string', 'number', 'boolean'].includes(typeof value)))
                throw new ContractError(`sheet.defaults.${key}`, 'expected a flat visual-variant key and primitive value');
        }
    }
    if (!Array.isArray(sheet.rules))
        throw new ContractError('sheet.rules', 'expected rule array');
    const ids = new Set<string>();
    sheet.rules.forEach((rule, index) => {
        const path = `sheet.rules[${index}]`;
        assertRecord(rule, path);
        if (Object.keys(rule).some(k => !['id', 'part', 'when', 'state', 'breakpoint', 'container', 'media', 'declarations'].includes(k)))
            throw new ContractError(path, 'unknown rule property');
        assertIdentifier(rule.id, `${path}.id`);
        assertIdentifier(rule.part, `${path}.part`);
        if (rule.part.includes('.'))
            throw new ContractError(`${path}.part`, 'expected flat part identifier');
        if (ids.has(rule.id))
            throw new ContractError(path, 'duplicate rule id');
        ids.add(rule.id);
        assertRecord(rule.declarations, `${path}.declarations`);
        declarations(rule.declarations, undefined, `${path}.declarations`);
        if (rule.media !== undefined && (typeof rule.media !== 'string' || !['print', 'screen'].includes(rule.media)))
            throw new ContractError(`${path}.media`, 'expected print or screen');
        if (rule.when !== undefined) {
            assertRecord(rule.when, `${path}.when`);
            for (const [key, value] of Object.entries(rule.when)) {
                assertIdentifier(key, `${path}.when`);
                if (key.includes('.') || typeof value !== 'string')
                    throw new ContractError(`${path}.when.${key}`, 'expected flat variant key and string value');
            }
        }
        if (rule.state !== undefined && (typeof rule.state !== 'string' || !Object.hasOwn(states, rule.state)))
            throw new ContractError(`${path}.state`, 'unsupported state');
        if (rule.breakpoint !== undefined) {
            assertIdentifier(rule.breakpoint, `${path}.breakpoint`);
            if (rule.breakpoint.includes('.'))
                throw new ContractError(`${path}.breakpoint`, 'expected flat breakpoint name');
        }
        if (rule.container !== undefined) {
            const query = rule.container;
            assertRecord(query, `${path}.container`);
            if (Object.keys(query).some(k => !['name', 'minWidth', 'maxWidth'].includes(k)))
                throw new ContractError(`${path}.container`, 'unknown field');
            if (query.name !== undefined && (typeof query.name !== 'string' || !/^[a-z][a-z0-9-]*$/.test(query.name) || ['none', 'normal'].includes(query.name)))
                throw new ContractError(`${path}.container.name`, 'invalid container name');
            if (query.minWidth === undefined && query.maxWidth === undefined)
                throw new ContractError(`${path}.container`, 'query needs at least one bound');
            for (const key of ['minWidth', 'maxWidth'] as const) {
                const value = query[key];
                if (value !== undefined && (typeof value !== 'string' || !/^(?:0|[0-9]+(?:\.[0-9]+)?(?:px|rem|em))$/.test(value) || !Number.isFinite(parseFloat(value))))
                    throw new ContractError(`${path}.container.${key}`, 'expected a fixed nonnegative CSS length');
            }
            if (typeof query.minWidth === 'string' && typeof query.maxWidth === 'string') {
                const unit = (value: string) => value.match(/[a-z]+$/)?.[0] ?? '';
                if (unit(query.minWidth) === unit(query.maxWidth) && parseFloat(query.minWidth) > parseFloat(query.maxWidth))
                    throw new ContractError(`${path}.container`, 'minimum exceeds maximum');
            }
        }
    });
}
export function compileSheet(sheet: ComponentSheet, descriptor: ComponentDescriptor, schema: TokenContract = defaultContract, layer: 'brand' | 'product' | 'local' = 'product', options: {
    breakpoints?: Readonly<Record<string, string>>;
} = {}): CompiledSheet {
    if (!['brand', 'product', 'local'].includes(layer))
        throw new ContractError('layer', 'unsupported customization layer');
    const thresholds: Readonly<Record<string, string>> = options.breakpoints ?? breakpoints;
    assertRecord(thresholds, 'breakpoints');
    for (const [name, width] of Object.entries(thresholds)) {
        assertIdentifier(name, 'breakpoints');
        if (name.includes('.') || typeof width !== 'string' || !/^(?:0|[0-9]+(?:\.[0-9]+)?(?:px|rem|em))$/.test(width) || !Number.isFinite(parseFloat(width)))
            throw new ContractError('breakpoints', 'expected flat names and fixed finite lengths');
    }
    validateSheetShape(sheet);
    validateTokenContract(schema);
    validateDescriptor(descriptor);
    assertIdentifier(sheet.id, 'sheet.id');
    if (sheet.schemaVersion !== 1 || sheet.component !== descriptor.name)
        throw new ContractError('sheet', 'schema or component mismatch');
    const classes = Object.fromEntries(descriptor.parts.map(part => [part, `faye-ui-s-${sheet.id.replaceAll('.', '_')}__${descriptor.name.replaceAll('.', '_')}__${part}`]));
    const provenance: Record<string, string> = {};
    for (const [key, value] of Object.entries(sheet.defaults ?? {})) {
        if (!descriptor.variants || !Object.hasOwn(descriptor.variants, key) || !descriptor.variants[key]?.includes(String(value)))
            throw new ContractError(`sheet.defaults.${key}`, 'only declared visual variant defaults are portable');
    }
    const css = sheet.rules.map((rule, index) => {
        if (!Object.hasOwn(classes, rule.part))
            throw new ContractError(`sheet.rules.${rule.id}`, 'unknown part');
        let selector = `.${classes[rule.part]}`;
        for (const [key, value] of Object.entries(rule.when ?? {})) {
            if (!descriptor.variants || !Object.hasOwn(descriptor.variants, key) || !descriptor.variants[key]?.includes(value))
                throw new ContractError(`sheet.rules.${rule.id}.when`, 'undeclared variant');
            // An omitted attribute renders the component's built-in choice. Keep
            // this fallback in the selector so a later profile with no defaults
            // cannot overwrite an explicit choice from another sheet.
            const exact = `[data-${key}="${value}"]`;
            selector += descriptor.defaults && Object.hasOwn(descriptor.defaults, key) && String(descriptor.defaults[key]) === value
                ? `:is(${exact},:not([data-${key}]))` : exact;
        }
        if (rule.state) {
            if (!states[rule.state])
                throw new ContractError('sheet.state', 'unsupported state');
            selector += states[rule.state];
        }
        let body = `${selector}{${declarations(rule.declarations, schema, `sheet.rules.${rule.id}`, rule.state === 'focus-visible')}}`;
        provenance[rule.id] = `rules[${index}] → ${selector}`;
        if (rule.container) {
            const query = rule.container;
            const clauses = [query.minWidth === undefined ? null : `(min-width:${query.minWidth})`, query.maxWidth === undefined ? null : `(max-width:${query.maxWidth})`].filter(Boolean);
            body = `@container${query.name ? ' ' + query.name : ''} ${clauses.join(' and ')}{${body}}`;
        }
        if (rule.breakpoint) {
            const width = Object.hasOwn(thresholds, rule.breakpoint) ? thresholds[rule.breakpoint] : undefined;
            if (!width)
                throw new ContractError('sheet.breakpoint', 'unknown breakpoint');
            body = `@media(min-width:${width}){${body}}`;
        }
        return rule.media ? `@media ${rule.media}{${body}}` : body;
    }).join('\n');
    return deepFreeze({ css: `${LAYERS}\n@layer faye-ui.${layer}{\n${css}\n}`, profile: { schemaVersion: 1, id: sheet.id, component: sheet.component, classes, defaults: { ...sheet.defaults } }, provenance });
}
/** Named rules replace in place; newly named rules append. Invalid removals fail loudly. */
export function extendSheet(base: ComponentSheet, patch: SheetPatch): ComponentSheet {
    validateSheetShape(base);
    assertPortable(patch);
    assertRecord(patch, 'sheet.patch');
    if (Object.keys(patch).some(k => !['defaults', 'removeDefaults', 'removeRules', 'rules'].includes(k)))
        throw new ContractError('sheet.patch', 'unknown property');
    if (patch.defaults !== undefined)
        assertRecord(patch.defaults, 'sheet.patch.defaults');
    for (const key of ['removeDefaults', 'removeRules'] as const) {
        const values = patch[key];
        if (values !== undefined) {
            if (!Array.isArray(values) || new Set(values).size !== values.length)
                throw new ContractError(`sheet.patch.${key}`, 'expected unique identifier array');
            values.forEach(value => assertIdentifier(value, `sheet.patch.${key}`));
        }
    }
    if (patch.rules !== undefined)
        validateSheetShape({ ...base, rules: patch.rules });
    const defaults = { ...base.defaults };
    const rules = [...base.rules];
    for (const key of patch.removeDefaults ?? []) {
        if (!Object.hasOwn(defaults, key))
            throw new ContractError('removeDefaults', `missing ${key}`);
        delete defaults[key];
    }
    for (const id of patch.removeRules ?? []) {
        const index = rules.findIndex(r => r.id === id);
        if (index < 0)
            throw new ContractError('removeRules', `missing ${id}`);
        rules.splice(index, 1);
    }
    const patchIds = new Set<string>();
    for (const rule of patch.rules ?? []) {
        if (patchIds.has(rule.id))
            throw new ContractError('rules', 'duplicate patch rule');
        patchIds.add(rule.id);
        const index = rules.findIndex(r => r.id === rule.id);
        if (index < 0)
            rules.push(rule);
        else
            rules[index] = rule;
    }
    const extended = { ...base, defaults: { ...defaults, ...patch.defaults }, rules };
    validateSheetShape(extended);
    return deepFreeze(structuredClone(extended));
}
export function defineSheet<const T extends ComponentSheet>(sheet: T): T { validateSheetShape(sheet); return deepFreeze(structuredClone(sheet)) as T; }
