import { namedColors } from './named-colors.js';
import { ContractError } from '@fayegram-ai/contracts';
/** Numeric color utilities intentionally accept finite sRGB colors, not unresolved CSS variables. */
export interface RGBA {
    readonly r: number;
    readonly g: number;
    readonly b: number;
    readonly a: number;
}
const finite = (value: number, min: number, max: number, label: string): number => {
    if (!Number.isFinite(value) || value < min || value > max)
        throw new ContractError(label, `expected ${min}–${max}`);
    return value;
};
export function parseColor(input: string): RGBA {
    if (typeof input !== 'string' || input.length > 128)
        throw new ContractError('color', 'expected a finite sRGB color');
    const text = input.trim().toLowerCase();
    const value = text === 'transparent' ? '#00000000' : Object.hasOwn(namedColors, text) ? namedColors[text]! : text;
    if (/^#[\da-f]{3,4}$/.test(value))
        return parseColor('#' + [...value.slice(1)].map(x => x + x).join(''));
    if (/^#[\da-f]{6}([\da-f]{2})?$/.test(value))
        return Object.freeze({ r: parseInt(value.slice(1, 3), 16), g: parseInt(value.slice(3, 5), 16), b: parseInt(value.slice(5, 7), 16), a: value.length === 9 ? parseInt(value.slice(7), 16) / 255 : 1 });
    const fn = /^(rgba?|hsla?)\(([^()]+)\)$/.exec(value);
    if (!fn)
        throw new ContractError('color', 'expected hex, rgb(), or hsl(); resolve other CSS color spaces in the browser');
    const body = fn[2]!;
    if (body.includes(',') && body.includes('/'))
        throw new ContractError('color', 'mixed color syntax');
    if (!body.includes(',') && (body.split('/').length > 2 || body.split('/')[0]!.trim().split(/\s+/).length !== 3 || (body.includes('/') && body.split('/')[1]!.trim().split(/\s+/).length !== 1)))
        throw new ContractError('color', 'modern color alpha needs a slash');
    const pieces = body.includes(',') ? body.split(',').map(x => x.trim()) : body.trim().split(/\s*\/\s*|\s+/);
    if (pieces.length !== 3 && pieces.length !== 4)
        throw new ContractError('color', 'expected three channels and optional alpha');
    const number = (s: string, max: number, percentage = false) => {
        if (!/^[+-]?(?:\d*\.)?\d+%?$/.test(s))
            throw new ContractError('color', 'invalid channel');
        if (percentage && !s.endsWith('%'))
            throw new ContractError('color', 'expected percentage channel');
        return s.endsWith('%') ? finite(parseFloat(s), 0, 100, 'color') * max / 100 : finite(Number(s), 0, max, 'color');
    };
    const a = pieces[3] === undefined ? 1 : number(pieces[3], 1);
    if (fn[1]!.startsWith('rgb') && body.includes(',') && new Set(pieces.slice(0, 3).map(s => s.endsWith('%'))).size !== 1)
        throw new ContractError('color', 'legacy RGB channels must use a consistent number or percentage syntax');
    if (fn[1]!.startsWith('rgb'))
        return Object.freeze({ r: number(pieces[0]!, 255), g: number(pieces[1]!, 255), b: number(pieces[2]!, 255), a });
    const hue = /^([+-]?(?:\d*\.)?\d+)(deg|turn|rad|grad)?$/.exec(pieces[0]!);
    if (!hue)
        throw new ContractError('color', 'invalid hue');
    let h = Number(hue[1]);
    if (hue[2] === 'turn')
        h *= 360;
    if (hue[2] === 'rad')
        h *= 180 / Math.PI;
    if (hue[2] === 'grad')
        h *= .9;
    if (!Number.isFinite(h))
        throw new ContractError('color', 'invalid hue');
    h = ((h % 360) + 360) % 360 / 60;
    const s = number(pieces[1]!, 1, true), l = number(pieces[2]!, 1, true);
    const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(h % 2 - 1)), m = l - c / 2;
    const [r, g, b] = h < 1 ? [c, x, 0] : h < 2 ? [x, c, 0] : h < 3 ? [0, c, x] : h < 4 ? [0, x, c] : h < 5 ? [x, 0, c] : [c, 0, x];
    return Object.freeze({ r: (r! + m) * 255, g: (g! + m) * 255, b: (b! + m) * 255, a });
}
export function formatColor(color: RGBA): string {
    const channels = [color.r, color.g, color.b].map(n => Math.round(finite(n, 0, 255, 'color')).toString(16).padStart(2, '0'));
    finite(color.a, 0, 1, 'color.alpha');
    return `#${channels.join('')}${color.a < 1 ? Math.round(color.a * 255).toString(16).padStart(2, '0') : ''}`;
}
export function alpha(color: string, opacity: number): string { return formatColor({ ...parseColor(color), a: finite(opacity, 0, 1, 'alpha') }); }
/** Premultiplied-alpha interpolation in encoded sRGB, not a perceptually uniform color scale. */
export function mix(color: string, other: string, amount = .5): string {
    finite(amount, 0, 1, 'mix.amount');
    const a = parseColor(color), b = parseColor(other), opacity = a.a * (1 - amount) + b.a * amount;
    const channel = (x: number, y: number) => opacity === 0 ? 0 : Math.min(255, Math.max(0, (x * a.a * (1 - amount) + y * b.a * amount) / opacity));
    return formatColor({ r: channel(a.r, b.r), g: channel(a.g, b.g), b: channel(a.b, b.b), a: opacity });
}
export const lighten = (color: string, amount = .2): string => mix(color, '#ffffff', amount);
export const darken = (color: string, amount = .2): string => mix(color, '#000000', amount);
export function composite(foreground: string, background: string): string {
    const f = parseColor(foreground), b = parseColor(background), a = f.a + b.a * (1 - f.a);
    const channel = (x: number, y: number) => a ? Math.min(255, Math.max(0, (x * f.a + y * b.a * (1 - f.a)) / a)) : 0;
    return formatColor({ r: channel(f.r, b.r), g: channel(f.g, b.g), b: channel(f.b, b.b), a });
}
export function relativeLuminance(color: string): number {
    const c = parseColor(color);
    if (c.a !== 1)
        throw new ContractError('contrast', 'composite translucent colors over an opaque surface before measuring');
    const channel = (n: number) => { const v = n / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
    return .2126 * channel(c.r) + .7152 * channel(c.g) + .0722 * channel(c.b);
}
export function colorContrast(a: string, b: string): number {
    const x = relativeLuminance(a), y = relativeLuminance(b);
    return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}
export function pickForeground(background: string, candidates: readonly string[] = ['#ffffff', '#000000'], minimum = 4.5): string {
    finite(minimum, 1, 21, 'contrast.minimum');
    if (!candidates.length)
        throw new ContractError('contrast', 'at least one foreground candidate is required');
    const ranked = candidates.map(color => ({ color: formatColor(parseColor(color)), contrast: colorContrast(background, color) })).sort((a, b) => b.contrast - a.contrast);
    if (ranked[0]!.contrast + 1e-12 < minimum)
        throw new ContractError('contrast', `no foreground meets ${minimum}:1`);
    return ranked[0]!.color;
}
export interface Palette {
    readonly main: string;
    readonly hover: string;
    readonly active: string;
    readonly soft: string;
    readonly softText: string;
    readonly softHover: string;
    readonly softActive: string;
    readonly onMain: string;
}
/** Creates coherent solid/soft colors and checks solid/hover/active text contrast. */
export function createPalette(seed: string, surface = '#ffffff', minimum = 4.5, options: {
    textSurfaces?: readonly string[];
} = {}): Palette {
    const main = formatColor(parseColor(seed));
    const onMain = pickForeground(main, ['#ffffff', '#000000'], minimum);
    relativeLuminance(surface);
    const destination = onMain === '#ffffff' ? '#000000' : '#ffffff';
    const hover = mix(main, destination, .10), active = mix(main, destination, .18), soft = mix(surface, main, .12);
    const softHover = mix(surface, main, .18), softActive = mix(surface, main, .24);
    const textSurfaces = [surface, soft, softHover, softActive, ...(options.textSurfaces ?? [])];
    textSurfaces.forEach(relativeLuminance);
    const softContrast = (color: string) => Math.min(...textSurfaces.map(background => colorContrast(color, background)));
    let softText = main;
    if (softContrast(softText) < minimum) {
        const target = softContrast('#ffffff') >= softContrast('#000000') ? '#ffffff' : '#000000';
        for (let i = 1; i <= 100; i++) {
            softText = mix(main, target, i / 100);
            if (softContrast(softText) >= minimum)
                break;
        }
    }
    for (const background of [main, hover, active])
        if (colorContrast(background, onMain) < minimum)
            throw new ContractError('palette', 'solid state contrast below minimum');
    if (softContrast(softText) < minimum)
        throw new ContractError('palette', 'soft/surface text contrast below minimum');
    return Object.freeze({ main, hover, active, soft, softHover, softActive, softText, onMain });
}
