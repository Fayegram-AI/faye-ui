import { assertIdentifier, assertRecord, ContractError, type TokenContract, type TokenType } from '@fayegram-ai/contracts';
// This is a bounded portable language, not an arbitrary CSS/JavaScript evaluator.
const properties = new Set(`accentColor alignContent alignItems alignSelf appearance aspectRatio backdropFilter background backgroundColor backgroundClip backgroundOrigin backgroundPosition backgroundRepeat backgroundSize blockSize border borderBlock borderBlockEnd borderBlockStart borderColor borderInline borderInlineEnd borderInlineStart borderRadius borderStyle borderWidth borderTop borderRight borderBottom borderLeft borderTopColor borderRightColor borderBottomColor borderLeftColor borderTopStyle borderRightStyle borderBottomStyle borderLeftStyle borderTopWidth borderRightWidth borderBottomWidth borderLeftWidth borderStartStartRadius borderStartEndRadius borderEndStartRadius borderEndEndRadius borderTopLeftRadius borderTopRightRadius borderBottomLeftRadius borderBottomRightRadius bottom boxShadow boxSizing breakAfter breakBefore breakInside caretColor color columnCount columnGap cursor display fill fillOpacity flex flexBasis flexDirection flexGrow flexShrink flexWrap fontFamily fontFeatureSettings fontSize fontStyle fontVariantNumeric fontWeight gap gridArea gridAutoColumns gridAutoFlow gridAutoRows gridColumn gridColumnEnd gridColumnStart gridRow gridRowEnd gridRowStart gridTemplateAreas gridTemplateColumns gridTemplateRows height inlineSize inset insetBlock insetBlockEnd insetBlockStart insetInline insetInlineEnd insetInlineStart isolation justifyContent justifyItems justifySelf left letterSpacing lineHeight listStyle margin marginBlock marginBlockEnd marginBlockStart marginInline marginInlineEnd marginInlineStart maxBlockSize maxHeight maxInlineSize maxWidth minBlockSize minHeight minInlineSize minWidth objectFit objectPosition opacity order orphans outline outlineColor outlineOffset outlineStyle outlineWidth overflow overflowX overflowY overflowWrap overscrollBehavior padding paddingBlock paddingBlockEnd paddingBlockStart paddingInline paddingInlineEnd paddingInlineStart pointerEvents position printColorAdjust resize right rowGap scrollBehavior scrollMargin scrollMarginBlock scrollMarginBlockStart scrollMarginBlockEnd scrollMarginInline scrollMarginInlineStart scrollMarginInlineEnd scrollPadding scrollPaddingBlock scrollPaddingBlockStart scrollPaddingBlockEnd scrollPaddingInline scrollPaddingInlineStart scrollPaddingInlineEnd stroke strokeWidth strokeOpacity strokeDasharray strokeDashoffset tabSize textAlign textDecoration textDecorationColor textDecorationStyle textDecorationThickness textOverflow textTransform textUnderlineOffset top touchAction transform transformOrigin transition transitionDelay transitionDuration transitionProperty transitionTimingFunction userSelect verticalAlign visibility whiteSpace widows width wordBreak zIndex`.split(' '));
const unitless = new Set('aspectRatio columnCount fillOpacity flex flexGrow flexShrink fontWeight lineHeight opacity order orphans widows zIndex gridArea gridColumn gridColumnStart gridColumnEnd gridRow gridRowStart gridRowEnd strokeWidth strokeOpacity strokeDasharray strokeDashoffset tabSize'.split(' '));
const times = new Set(['transitionDuration', 'transitionDelay']);
const lengths = new Set(`blockSize borderRadius borderWidth borderTopWidth borderRightWidth borderBottomWidth borderLeftWidth borderStartStartRadius borderStartEndRadius borderEndStartRadius borderEndEndRadius borderTopLeftRadius borderTopRightRadius borderBottomLeftRadius borderBottomRightRadius bottom columnGap flexBasis fontSize gap height inlineSize inset insetBlock insetBlockEnd insetBlockStart insetInline insetInlineEnd insetInlineStart left letterSpacing margin marginBlock marginBlockEnd marginBlockStart marginInline marginInlineEnd marginInlineStart maxBlockSize maxHeight maxInlineSize maxWidth minBlockSize minHeight minInlineSize minWidth outlineOffset outlineWidth padding paddingBlock paddingBlockEnd paddingBlockStart paddingInline paddingInlineEnd paddingInlineStart right rowGap scrollMargin scrollMarginBlock scrollMarginBlockStart scrollMarginBlockEnd scrollMarginInline scrollMarginInlineStart scrollMarginInlineEnd scrollPadding scrollPaddingBlock scrollPaddingBlockStart scrollPaddingBlockEnd scrollPaddingInline scrollPaddingInlineStart scrollPaddingInlineEnd textDecorationThickness textUnderlineOffset top verticalAlign width`.split(' '));
const colorProperties = new Set('accentColor backgroundColor borderColor borderTopColor borderRightColor borderBottomColor borderLeftColor caretColor color fill outlineColor stroke textDecorationColor'.split(' '));
function tokenTypes(property: string): readonly TokenType[] | undefined {
    if (colorProperties.has(property))
        return ['color', 'string'];
    if (times.has(property))
        return ['duration', 'string'];
    if (lengths.has(property))
        return ['length', 'string'];
    if (property === 'fontFamily')
        return ['fontFamily', 'string'];
    if (property === 'fontWeight')
        return ['fontWeight', 'number', 'string'];
    if (property === 'lineHeight')
        return ['number', 'length', 'string'];
    if (property === 'boxShadow')
        return ['shadow', 'string'];
    if (property === 'transitionTimingFunction')
        return ['easing', 'string'];
    if (unitless.has(property))
        return ['number', 'string'];
    return undefined;
}
/** Validates lexical structure without a schema; compilation additionally resolves token types. */
export function declarations(input: unknown, schema: TokenContract | undefined, path: string, focusCue = false): string {
    assertRecord(input, path);
    return Object.entries(input).map(([property, value]) => {
        const variable = /^--faye-ui-[a-z0-9-]+$/.test(property);
        if (!properties.has(property) && !variable)
            throw new ContractError(`${path}.${property}`, 'unsupported CSS property');
        let css: string;
        if (typeof value === 'object' && value !== null) {
            assertRecord(value, `${path}.${property}`);
            if (Object.keys(value).length !== 1 || !Object.hasOwn(value, 'token'))
                throw new ContractError(`${path}.${property}`, 'expected a token reference');
            assertIdentifier(value.token, `${path}.${property}.token`);
            if (schema) {
                if (!Object.hasOwn(schema, value.token))
                    throw new ContractError(`${path}.${property}`, 'unknown token reference');
                const types = tokenTypes(property);
                if (types && !types.includes(schema[value.token]!.type))
                    throw new ContractError(`${path}.${property}`, `incompatible ${schema[value.token]!.type} token`);
            }
            css = `var(--faye-ui-${value.token.replaceAll('.', '-')})`;
        }
        else if (typeof value === 'number') {
            if (!Number.isFinite(value))
                throw new ContractError(`${path}.${property}`, 'non-finite number');
            if (property === 'transitionDuration' && value < 0)
                throw new ContractError(`${path}.${property}`, 'duration cannot be negative');
            if (variable || unitless.has(property))
                css = String(value);
            else if (times.has(property))
                css = `${value}ms`;
            else if (lengths.has(property))
                css = String(value) + (value === 0 ? '' : 'px');
            else
                throw new ContractError(`${path}.${property}`, 'this property requires an explicit CSS string');
        }
        else if (typeof value === 'string') {
            if (value.length > 2048 || /[;{}<>\\\u0000-\u0008\u000b\u000c\u000e-\u001f]|\/\*|\*\/|(?:url|image-set|image|paint|element|expression)\s*\(|(?:https?|data|javascript|file|blob):|!\s*important|@import/i.test(value))
                throw new ContractError(`${path}.${property}`, 'unsafe style value');
            css = value;
        }
        else
            throw new ContractError(`${path}.${property}`, 'invalid style value');
        // Validate legacy declarations above, even when this managed state does not render them.
        // Sheets can supply contrast-appropriate ink; geometry and incidental fills belong to the framework.
        if (focusCue)
            return property === 'outlineColor' ? `--_faye-ui-cue-ink:${css}` : '';
        const key = variable ? property : property.replace(/[A-Z]/g, character => `-${character.toLowerCase()}`);
        return `${key}:${css}`;
    }).filter(Boolean).join(';');
}
