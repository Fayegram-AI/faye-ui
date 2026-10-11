import { assertIdentifier, assertRecord, ContractError, type ThemeDefinition, type TokenContract, type TokenSet, type Scheme } from '@fayegram-ai/contracts';
import { defaultTheme } from '@fayegram-ai/tokens/default-theme';
import { contract } from '@fayegram-ai/tokens/contract';
import { extendTheme, resolveTheme } from './index.js';
import { createPalette } from './color.js';
export const semanticColorRoles = ['accent', 'secondary', 'danger', 'success', 'warning', 'info'] as const;
export type SemanticColorRole = typeof semanticColorRoles[number];
export type SchemeColor = string | Readonly<Record<Scheme, string>>;
export interface BrandOptions {
    id: string;
    accent: SchemeColor;
    secondary?: SchemeColor;
    danger?: SchemeColor;
    success?: SchemeColor;
    warning?: SchemeColor;
    info?: SchemeColor;
    minimumContrast?: number;
    radius?: string;
    fontFamily?: string;
    /** Apply surface/layout changes before deriving palette foregrounds. */
    tokens?: TokenSet;
    schemes?: ThemeDefinition['schemes'];
}
/** Create a theme with custom color palettes, typography, and corner radii. */
export function createBrandTheme(options: BrandOptions, base: ThemeDefinition = defaultTheme, schema: TokenContract = contract): ThemeDefinition {
    assertRecord(options, 'brand');
    if (Object.keys(options).some(key => !['id', ...semanticColorRoles, 'minimumContrast', 'radius', 'fontFamily', 'tokens', 'schemes'].includes(key)))
        throw new ContractError('brand', 'unknown option');
    assertIdentifier(options.id, 'brand.id');
    if (options.accent === undefined)
        throw new ContractError('brand.accent', 'an accent color is required');
    if (options.minimumContrast !== undefined && (!Number.isFinite(options.minimumContrast) || options.minimumContrast < 1 || options.minimumContrast > 21))
        throw new ContractError('brand.minimumContrast', 'expected a finite contrast ratio from 1 to 21');
    const tokens: Record<string, TokenSet[string]> = { ...options.tokens,
        ...(options.radius !== undefined ? { 'radius.control': { $type: 'length', $value: options.radius } } : {}),
        ...(options.fontFamily !== undefined ? { 'font.body': { $type: 'fontFamily', $value: options.fontFamily } } : {}) };
    const prepared = extendTheme(base, { id: options.id, tokens, ...(options.schemes !== undefined ? { schemes: options.schemes } : {}) }, schema);
    const schemes: Partial<Record<Scheme, TokenSet>> = {};
    for (const scheme of ['light', 'dark'] as const) {
        const values = resolveTheme(prepared, { scheme }, schema).values;
        const colors: Record<string, TokenSet[string]> = {};
        for (const role of semanticColorRoles) {
            const input = options[role];
            // Surface changes also require recalculating existing semantic roles.
            if (input === undefined && options.tokens === undefined && options.schemes === undefined)
                continue;
            if (input !== undefined && typeof input !== 'string') {
                assertRecord(input, `brand.${role}`);
                if (Object.keys(input).some(key => !['light', 'dark'].includes(key)) || typeof input.light !== 'string' || typeof input.dark !== 'string')
                    throw new ContractError(`brand.${role}`, 'expected explicit light and dark color strings');
            }
            const seed = input === undefined ? String(values[`color.${role}`]) : typeof input === 'string' ? input : input[scheme];
            const palette = createPalette(seed, String(values['color.surface']), options.minimumContrast ?? 4.5, { textSurfaces: ['canvas', 'raised', 'subtle', 'hover', 'pressed'].map(name => String(values[`color.${name}`])) });
            for (const [key, value] of Object.entries({ [role]: palette.main, [`${role}-hover`]: palette.hover, [`${role}-active`]: palette.active, [`${role}-soft`]: palette.soft, [`${role}-soft-hover`]: palette.softHover, [`${role}-soft-active`]: palette.softActive, [`${role}-text`]: palette.softText, [`on-${role}`]: palette.onMain }))
                colors[`color.${key}`] = { $type: 'color', $value: value };
            if (role === 'accent')
                colors['color.focus'] = { $type: 'color', $value: palette.softText };
        }
        // Explicit brand-level typography/shape options apply in both schemes.
        if (options.radius !== undefined)
            colors['radius.control'] = { $type: 'length', $value: options.radius };
        if (options.fontFamily !== undefined)
            colors['font.body'] = { $type: 'fontFamily', $value: options.fontFamily };
        schemes[scheme] = colors;
    }
    return extendTheme(prepared, { schemes }, schema);
}
