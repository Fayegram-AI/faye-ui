import { assertIdentifier, assertPortable, ContractError, deepFreeze, validateDescriptor, type ComponentDescriptor, type ComponentSheet, type SheetPatch, type StyleRule, type Declarations, type CompiledSheet, type TokenContract } from '@faye-ui/contracts';
import { contract as defaultContract } from '@faye-ui/tokens/contract';
import { breakpoints } from '@faye-ui/tokens/scales';
export const LAYERS = '@layer faye.reset,faye.tokens,faye.base,faye.components,faye.variants,faye.brand,faye.product,faye.local;';
const properties = new Set(`alignContent alignItems alignSelf appearance aspectRatio backdropFilter background backgroundColor blockSize border borderBlock borderBlockEnd borderBlockStart borderColor borderInline borderInlineEnd borderInlineStart borderRadius borderStyle borderWidth bottom boxShadow boxSizing color columnGap cursor display fill flex flexBasis flexDirection flexGrow flexShrink flexWrap fontFamily fontSize fontStyle fontWeight gap gridArea gridAutoColumns gridAutoFlow gridAutoRows gridColumn gridColumnEnd gridColumnStart gridRow gridRowEnd gridRowStart gridTemplateAreas gridTemplateColumns gridTemplateRows height inlineSize inset insetBlock insetBlockEnd insetBlockStart insetInline insetInlineEnd insetInlineStart isolation justifyContent justifyItems justifySelf left letterSpacing lineHeight listStyle margin marginBlock marginBlockEnd marginBlockStart marginInline marginInlineEnd marginInlineStart maxBlockSize maxHeight maxInlineSize maxWidth minBlockSize minHeight minInlineSize minWidth objectFit opacity order outline outlineColor outlineOffset outlineStyle outlineWidth overflow overflowX overflowY padding paddingBlock paddingBlockEnd paddingBlockStart paddingInline paddingInlineEnd paddingInlineStart pointerEvents position resize right rowGap stroke textAlign textDecoration textOverflow textTransform top transform transformOrigin transition transitionDelay transitionDuration transitionProperty transitionTimingFunction userSelect verticalAlign visibility whiteSpace width wordBreak zIndex`.split(' '));
const unitless = new Set(['aspectRatio', 'flex', 'flexGrow', 'flexShrink', 'fontWeight', 'lineHeight', 'opacity', 'order', 'zIndex', 'gridColumn', 'gridRow']);
function declarations(input: Declarations, schema: TokenContract, path: string): string {
    if (!input || typeof input !== 'object' || Array.isArray(input))
        throw new ContractError(path, 'expected declarations');
    return Object.entries(input).map(([property, value]) => {
        if (!properties.has(property) && !/^--faye-[a-z0-9-]+$/.test(property))
            throw new ContractError(`${path}.${property}`, 'unsupported CSS property');
        let css: string;
        if (typeof value === 'object' && value !== null) {
            if (Object.keys(value).length !== 1 || !('token' in value) || !schema[value.token])
                throw new ContractError(`${path}.${property}`, 'unknown token reference');
            css = `var(--faye-${value.token.replaceAll('.', '-')})`;
        }
        else if (typeof value === 'number') {
            if (!Number.isFinite(value))
                throw new ContractError(path, 'non-finite number');
            css = String(value) + (value !== 0 && !unitless.has(property) && !property.startsWith('--') ? 'px' : '');
        }
        else if (typeof value === 'string') {
            if (value.length > 2048 || /[;{}<>\\]|\/\*|\*\/|(?:url|image-set|image|paint|element|expression)\s*\(|(?:https?|data|javascript|file|blob):|!important|@import/i.test(value))
                throw new ContractError(path, 'unsafe style value');
            css = value;
        }
        else
            throw new ContractError(path, 'invalid style value');
        const key = property.startsWith('--') ? property : property.replace(/[A-Z]/g, m => `-${m.toLowerCase()}`);
        return `${key}:${css}`;
    }).join(';');
}
const states: Record<string, string> = { hover: ':hover', active: ':active', 'focus-visible': ':focus-visible', disabled: ':is(:disabled,[data-disabled])', checked: '[data-checked]', selected: '[data-selected]', open: ':is([data-open],[data-popup-open])', invalid: ':is([data-invalid],[aria-invalid="true"])' };
export function compileSheet(sheet: ComponentSheet, descriptor: ComponentDescriptor, schema: TokenContract = defaultContract, layer: 'brand' | 'product' | 'local' = 'product'): CompiledSheet {
    if (!['brand', 'product', 'local'].includes(layer))
        throw new ContractError('layer', 'unsupported customization layer');
    assertPortable(sheet as unknown);
    if (Object.keys(sheet).some(k => !['schemaVersion', 'id', 'component', 'defaults', 'rules'].includes(k)))
        throw new ContractError('sheet', 'unknown property');
    if (!Array.isArray(sheet.rules as unknown))
        throw new ContractError('sheet.rules', 'expected rule array');
    validateDescriptor(descriptor);
    assertIdentifier(sheet.id, 'sheet.id');
    if (sheet.schemaVersion !== 1 || sheet.component !== descriptor.name)
        throw new ContractError('sheet', 'schema or component mismatch');
    const classes = Object.fromEntries(descriptor.parts.map(part => [part, `faye-s-${sheet.id.replaceAll('.', '_')}__${descriptor.name.replaceAll('.', '_')}__${part}`]));
    const ids = new Set<string>();
    const provenance: Record<string, string> = {};
    for (const [key, value] of Object.entries(sheet.defaults ?? {})) {
        if (!descriptor.variants?.[key]?.includes(String(value)))
            throw new ContractError(`sheet.defaults.${key}`, 'only declared visual variant defaults are portable');
    }
    const css = sheet.rules.map((rule, index) => {
        if (Object.keys(rule).some(k => !['id', 'part', 'when', 'state', 'breakpoint', 'container', 'declarations'].includes(k)))
            throw new ContractError('sheet.rules', 'unknown rule property');
        assertIdentifier(rule.id, `sheet.rules[${index}].id`);
        if (ids.has(rule.id))
            throw new ContractError('sheet.rules', 'duplicate rule id');
        ids.add(rule.id);
        if (!classes[rule.part])
            throw new ContractError(`sheet.rules.${rule.id}`, 'unknown part');
        let selector = `.${classes[rule.part]}`;
        for (const [key, value] of Object.entries(rule.when ?? {})) {
            if (!descriptor.variants?.[key]?.includes(value))
                throw new ContractError(`sheet.rules.${rule.id}.when`, 'undeclared variant');
            selector += `[data-${key}="${value}"]`;
        }
        if (rule.state) {
            if (!states[rule.state])
                throw new ContractError('sheet.state', 'unsupported state');
            selector += states[rule.state];
        }
        let body = `${selector}{${declarations(rule.declarations, schema, `sheet.rules.${rule.id}`)}}`;
        provenance[rule.id] = `rules[${index}] → ${selector}`;
        if (rule.container) {
            const query = rule.container;
            if (Object.keys(query).some(k => !['name', 'minWidth', 'maxWidth'].includes(k)))
                throw new ContractError('sheet.container', 'unknown field');
            if (query.name && (!/^[a-z][a-z0-9-]*$/.test(query.name) || ['none', 'normal'].includes(query.name)))
                throw new ContractError('sheet.container.name', 'invalid container name');
            const clauses: string[] = [];
            for (const [key, cssName] of [['minWidth', 'min-width'], ['maxWidth', 'max-width']] as const) {
                const value = query[key];
                if (value !== undefined) {
                    if (!/^(?:0|[0-9]+(?:\.[0-9]+)?(?:px|rem|em))$/.test(value))
                        throw new ContractError('sheet.container', 'expected a fixed nonnegative CSS length');
                    clauses.push(`(${cssName}:${value})`);
                }
            }
            if (!clauses.length)
                throw new ContractError('sheet.container', 'query needs at least one bound');
            body = `@container${query.name ? ' ' + query.name : ''} ${clauses.join(' and ')}{${body}}`;
        }
        if (rule.breakpoint) {
            const width = breakpoints[rule.breakpoint];
            if (!width)
                throw new ContractError('sheet.breakpoint', 'unknown breakpoint');
            return `@media(min-width:${width}){${body}}`;
        }
        return body;
    }).join('\n');
    return deepFreeze({ css: `${LAYERS}\n@layer faye.${layer}{\n${css}\n}`, profile: { schemaVersion: 1, id: sheet.id, component: sheet.component, classes, defaults: { ...descriptor.defaults, ...sheet.defaults } }, provenance });
}
/** Named rules replace in place; newly named rules append. Invalid removals fail loudly. */
export function extendSheet(base: ComponentSheet, patch: SheetPatch): ComponentSheet {
    assertPortable(base as unknown);
    assertPortable(patch as unknown);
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
    return deepFreeze({ ...base, defaults: { ...defaults, ...patch.defaults }, rules });
}
export function defineSheet<const T extends ComponentSheet>(sheet: T): T { assertPortable(sheet as unknown); return deepFreeze(structuredClone(sheet)) as T; }
