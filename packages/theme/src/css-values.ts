import { namedColors } from './named-colors.js';
import { parseColor } from './color.js';
/** Conservative CSS value grammar for portable theme data. No vars, URLs or executable expressions. */
const numeric = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i;
const lengthUnit = /^(?:px|rem|em|%|vh|vw|dvh|dvw|svh|svw|lvh|lvw|vmin|vmax|ch|ex|cap|ic|lh|rlh|cqw|cqh|cqi|cqb|cqmin|cqmax)$/;
interface Dimension {
    kind: 'number' | 'length';
    value?: number;
}
interface Lexeme {
    text: string;
    start: number;
    end: number;
}
export function isCSSLength(source: string): boolean {
    if (source.length > 2048)
        return false;
    const text = source.trim();
    const literal = /^([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)([a-z]+|%)?$/i.exec(text);
    if (literal)
        return Number.isFinite(Number(literal[1])) && (literal[2] ? lengthUnit.test(literal[2]) : Number(literal[1]) === 0);
    if (!/^(?:calc|min|max|clamp)\(/.test(text))
        return false;
    try {
        const lexemes: Lexeme[] = [];
        const lexer = /\s*(?:(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?(?:[a-z]+|%)?|[a-z]+|[()+*/,\-])/gy;
        let offset = 0;
        while (offset < text.length) {
            lexer.lastIndex = offset;
            const match = lexer.exec(text);
            if (!match || lexemes.length >= 256)
                return false;
            lexemes.push({ text: match[0].trim(), start: match.index + match[0].search(/\S/), end: lexer.lastIndex });
            offset = lexer.lastIndex;
        }
        let cursor = 0, depth = 0;
        const peek = () => lexemes[cursor]?.text;
        const take = (expected: string) => {
            if (peek() !== expected)
                throw Error('syntax');
            cursor++;
        };
        const primary = (): Dimension => {
            if (++depth > 16)
                throw Error('depth');
            let result: Dimension;
            if (peek() === '+' || peek() === '-') {
                const sign = peek() === '-' ? -1 : 1;
                cursor++;
                result = primary();
                if (result.value !== undefined)
                    result = { ...result, value: sign * result.value };
            }
            else if (peek() === '(') {
                cursor++;
                result = expression();
                take(')');
            }
            else if (['calc', 'min', 'max', 'clamp'].includes(peek() ?? '')) {
                const name = peek();
                cursor++;
                take('(');
                const args = [expression()];
                while (peek() === ',') {
                    cursor++;
                    args.push(expression());
                }
                take(')');
                if ((name === 'calc' && args.length !== 1) || (name === 'clamp' && args.length !== 3) || args.some(arg => arg.kind !== args[0]!.kind))
                    throw Error('types');
                result = args[0]!;
                if (result.kind === 'number') {
                    const values = args.map(arg => arg.value!);
                    const value = name === 'min' ? Math.min(...values) : name === 'max' ? Math.max(...values) : name === 'clamp' ? Math.max(values[0]!, Math.min(values[1]!, values[2]!)) : values[0]!;
                    result = { kind: 'number', value };
                }
            }
            else {
                const part = peek();
                cursor++;
                const token = /^((?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)([a-z]+|%)?$/i.exec(part ?? '');
                if (!token || !Number.isFinite(Number(token[1])) || (token[2] && !lengthUnit.test(token[2])))
                    throw Error('value');
                result = token[2] ? { kind: 'length' } : { kind: 'number', value: Number(token[1]) };
            }
            depth--;
            return result;
        };
        const product = (): Dimension => {
            let left = primary();
            while (peek() === '*' || peek() === '/') {
                const operator = peek();
                cursor++;
                const right = primary();
                if (operator === '/' && (right.kind !== 'number' || right.value === 0))
                    throw Error('division');
                if (operator === '*' && left.kind === 'length' && right.kind === 'length')
                    throw Error('dimensions');
                left = left.kind === 'length' || right.kind === 'length' ? { kind: 'length' } : { kind: 'number', value: operator === '*' ? left.value! * right.value! : left.value! / right.value! };
                if (left.kind === 'number' && !Number.isFinite(left.value))
                    throw Error('overflow');
            }
            return left;
        };
        const expression = (): Dimension => {
            let left = product();
            while (peek() === '+' || peek() === '-') {
                const lexeme = lexemes[cursor]!;
                if (!/\s/.test(text[lexeme.start - 1] ?? '') || !/\s/.test(text[lexeme.end] ?? ''))
                    throw Error('operator spacing');
                const operator = peek();
                cursor++;
                const right = product();
                if (left.kind !== right.kind)
                    throw Error('dimension addition');
                left = left.kind === 'length' ? left : { kind: 'number', value: operator === '+' ? left.value! + right.value! : left.value! - right.value! };
                if (left.kind === 'number' && !Number.isFinite(left.value))
                    throw Error('overflow');
            }
            return left;
        };
        const result = expression();
        return cursor === lexemes.length && result.kind === 'length';
    }
    catch {
        return false;
    }
}
export function isCSSEasing(value: string): boolean {
    if (/^(linear|ease|ease-in|ease-out|ease-in-out|step-start|step-end)$/.test(value))
        return true;
    const bezier = /^cubic-bezier\(([^()]+)\)$/.exec(value);
    if (bezier) {
        const parts = bezier[1]!.split(',').map(s => s.trim());
        const n = parts.map(Number);
        return parts.length === 4 && parts.every(s => numeric.test(s)) && n.every(Number.isFinite) && n[0]! >= 0 && n[0]! <= 1 && n[2]! >= 0 && n[2]! <= 1;
    }
    const steps = /^steps\(\s*(\d+)\s*(?:,\s*(start|end|jump-start|jump-end|jump-none|jump-both)\s*)?\)$/.exec(value);
    return !!steps && Number.isSafeInteger(Number(steps[1])) && Number(steps[1]) >= (steps[2] === 'jump-none' ? 2 : 1);
}
const systemColors = /^(?:transparent|currentColor|black|white|Canvas|CanvasText|Highlight|HighlightText|ButtonText|ButtonFace|ButtonBorder|GrayText|LinkText|VisitedText|ActiveText|SelectedItem|SelectedItemText)$/i;
/** Closed, numeric CSS Color 4 subset. Unresolved expressions belong in trusted sheets, not portable token files. */
export function isCSSColor(value: string): boolean {
    if (typeof value !== 'string' || value.length > 2048)
        return false;
    const text = value.trim();
    if (systemColors.test(text) || Object.hasOwn(namedColors, text.toLowerCase()))
        return true;
    if (/^(?:#|rgba?\(|hsla?\()/i.test(text)) {
        try {
            parseColor(text);
            return true;
        }
        catch {
            return false;
        }
    }
    const fn = /^(oklch|oklab|lab|lch|hwb|color)\(([^()]+)\)$/i.exec(text);
    if (!fn)
        return false;
    const parts = fn[2]!.split('/');
    if (parts.length > 2)
        return false;
    const finiteChannel = (s: string, units = '') => { const m = new RegExp(`^([+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:e[+-]?\\d+)?)(%${units})?$`, 'i').exec(s); return !!m && Number.isFinite(Number(m[1])); };
    if (parts[1] !== undefined) {
        const a = parts[1].trim();
        if (!finiteChannel(a) || Number.parseFloat(a) < 0 || Number.parseFloat(a) > (a.endsWith('%') ? 100 : 1))
            return false;
    }
    const hue = (s: string) => { const m = /^([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(deg|turn|rad|grad)?$/i.exec(s); return !!m && Number.isFinite(Number(m[1])); };
    const channels = parts[0]!.trim().split(/\s+/);
    const model = fn[1]!.toLowerCase();
    if (model === 'color') {
        if (!/^(srgb|srgb-linear|display-p3|a98-rgb|prophoto-rgb|rec2020|xyz|xyz-d50|xyz-d65)$/.test(channels.shift() ?? ''))
            return false;
    }
    if (channels.length !== 3)
        return false;
    if (model === 'hwb')
        return hue(channels[0]!) && channels.slice(1).every(s => s.endsWith('%') && finiteChannel(s));
    return channels.every((channel, i) => i === 2 && (model === 'lch' || model === 'oklch') ? hue(channel) : finiteChannel(channel));
}
/** Balanced tokenization avoids splitting commas or spaces inside color/length functions. */
function splitTopLevel(text: string, separator: 'space' | 'comma'): string[] {
    const pieces: string[] = [];
    let depth = 0, start = 0;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (c === '(')
            depth++;
        else if (c === ')') {
            if (--depth < 0)
                throw Error('parenthesis');
        }
        if (depth === 0 && (separator === 'comma' ? c === ',' : /\s/.test(c!))) {
            const piece = text.slice(start, i).trim();
            if (piece)
                pieces.push(piece);
            else if (separator === 'comma')
                throw Error('empty shadow');
            start = i + 1;
        }
    }
    if (depth !== 0)
        throw Error('parenthesis');
    const last = text.slice(start).trim();
    if (last)
        pieces.push(last);
    else if (separator === 'comma')
        throw Error('empty shadow');
    return pieces;
}
export function isCSSShadow(value: string): boolean {
    if (value === 'none')
        return true;
    if (typeof value !== 'string' || value.length > 2048)
        return false;
    try {
        return splitTopLevel(value, 'comma').every(shadow => {
            const parts = splitTopLevel(shadow, 'space');
            let inset = 0, colors = 0, endedLengths = false;
            const lengths: string[] = [];
            for (const part of parts) {
                if (part === 'inset') {
                    inset++;
                    if (lengths.length)
                        endedLengths = true;
                    continue;
                }
                if (isCSSColor(part)) {
                    colors++;
                    if (lengths.length)
                        endedLengths = true;
                    continue;
                }
                if (isCSSLength(part) && !part.includes('%')) {
                    if (endedLengths)
                        return false;
                    lengths.push(part);
                    continue;
                }
                return false;
            }
            return inset <= 1 && colors <= 1 && lengths.length >= 2 && lengths.length <= 4 && !(lengths[2]?.startsWith('-'));
        });
    }
    catch {
        return false;
    }
}
