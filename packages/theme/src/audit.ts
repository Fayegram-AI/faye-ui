import type { ThemeDefinition, TokenContract } from '@fayegram-ai/contracts';
import { contract } from '@fayegram-ai/tokens/contract';
import { resolveTheme, themeContexts } from './index.js';
import { colorContrast } from './color.js';
export interface ContrastRequirement {
    readonly id: string;
    readonly foreground: string;
    readonly background: string;
    readonly minimum: number;
}
export interface ContrastCheck extends ContrastRequirement {
    readonly context: Readonly<{
        scheme: string;
        density: string;
        axes: Readonly<Record<string, string>>;
    }>;
    readonly status: 'passed' | 'failed' | 'unresolved';
    readonly ratio?: number;
    readonly reason?: string;
}
/** Explicit role pairs, not a claim of WCAG conformance or a browser-computed contrast scan. */
export function defaultContrastRequirements(): readonly ContrastRequirement[] {
    const pairs: ContrastRequirement[] = [];
    const add = (foreground: string, background: string, minimum = 4.5) => pairs.push({ id: `${foreground}/${background}`, foreground, background, minimum });
    for (const foreground of ['text', 'muted'])
        for (const background of ['canvas', 'surface', 'raised', 'subtle', 'hover', 'pressed'])
            add(`color.${foreground}`, `color.${background}`);
    for (const foreground of ['faint', 'placeholder', 'link', 'link-visited'])
        for (const background of ['canvas', 'surface', 'raised', 'subtle'])
            add(`color.${foreground}`, `color.${background}`);
    for (const role of ['accent', 'secondary', 'danger', 'success', 'warning', 'info']) {
        for (const suffix of ['', '-hover', '-active'])
            add(`color.on-${role}`, `color.${role}${suffix}`);
        for (const background of ['color.surface', 'color.canvas', 'color.raised', 'color.subtle', 'color.hover', 'color.pressed', ...['-soft', '-soft-hover', '-soft-active'].map(suffix => `color.${role}${suffix}`)])
            add(`color.${role}-text`, background);
    }
    for (const suffix of ['', '-hover', '-active'])
        add('color.on-neutral', `color.neutral${suffix}`);
    for (const role of ['selection', 'selected', 'inverse'])
        add(`color.on-${role}`, `color.${role}`);
    add('color.focus', 'color.surface', 3);
    add('color.border-strong', 'color.surface', 3);
    return Object.freeze(pairs.map(pair => Object.freeze(pair)));
}
export function auditThemeContrast(definition: ThemeDefinition, options: {
    schema?: TokenContract;
    requirements?: readonly ContrastRequirement[];
} = {}) {
    const schema = options.schema ?? contract;
    const requirements = options.requirements ?? defaultContrastRequirements();
    const ids = new Set<string>();
    for (const req of requirements) {
        if (!req || typeof req.id !== 'string' || !req.id || ids.has(req.id) || typeof req.foreground !== 'string' || typeof req.background !== 'string' || !Number.isFinite(req.minimum) || req.minimum < 1 || req.minimum > 21)
            throw new TypeError('Contrast requirements need unique ids, token names and thresholds from 1 to 21');
        ids.add(req.id);
    }
    const checks: ContrastCheck[] = [];
    for (const context of themeContexts(definition, schema)) {
        const values = resolveTheme(definition, context, schema).values;
        for (const requirement of requirements) {
            try {
                const foreground = values[requirement.foreground], background = values[requirement.background];
                if (typeof foreground !== 'string' || typeof background !== 'string')
                    throw new Error('Missing or non-color token');
                const ratio = colorContrast(foreground, background);
                // Never round a failing ratio upward to the threshold.
                checks.push({ ...requirement, context, status: ratio >= requirement.minimum ? 'passed' : 'failed', ratio });
            }
            catch (error) {
                checks.push({ ...requirement, context, status: 'unresolved', reason: String(error) });
            }
        }
    }
    const failed = checks.filter(check => check.status === 'failed').length, unresolved = checks.filter(check => check.status === 'unresolved').length;
    return Object.freeze({ theme: definition.id, scope: 'Declared opaque numeric-sRGB role pairs across compiled contexts; not browser layout or WCAG certification', status: failed ? 'failed' : unresolved ? 'incomplete' : 'passed', passed: checks.length - failed - unresolved, failed, unresolved, checks: Object.freeze(checks.map(check => Object.freeze(check))) });
}
