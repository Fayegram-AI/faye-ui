import { canonicalJson, ContractError, assertIdentifier, type ResolvedTheme, type ThemeDefinition, type TokenContract, type TokenSet } from '@fayegram-ai/contracts';
import { contract } from '@fayegram-ai/tokens/contract';
import { defineTheme, extendTheme, resolveTheme, resolveThemeContexts, validateTokenValue } from '@fayegram-ai/theme';
import type { ThemeContextOptions } from '@fayegram-ai/theme/contexts';
const prefix = 'studio-context.';
/** Text draft conversion, shared with the editor. @name is an explicit token reference. */
export function tokenDraft(name: string, text: string, schema: TokenContract = contract): TokenSet {
    const spec = Object.hasOwn(schema, name) ? schema[name] : undefined;
    if (!spec)
        throw new ContractError(name, 'unknown token');
    const draft = text.trim();
    if (!draft)
        throw new ContractError(name, 'a value is required');
    if (draft.startsWith('@')) {
        const ref = draft.slice(1);
        assertIdentifier(ref, name);
        return { [name]: { $type: spec.type, $value: { $ref: ref } } };
    }
    const numeric = spec.type === 'number' || (spec.type === 'fontWeight' && !['normal', 'bold'].includes(draft));
    const value = numeric ? Number(draft) : draft;
    validateTokenValue(spec.type, value, name);
    return { [name]: { $type: spec.type, $value: value } };
}
type ContextEdit = { context: ResolvedTheme; updates: TokenSet };

function applyContextEdits(theme: ThemeDefinition, edits: readonly ContextEdit[], schema: TokenContract) {
    const conditions = theme.conditions ?? [];
    const previous = new Map<string, (typeof conditions)[number]>();
    const ids = new Set(conditions.map(item => item.id));
    for (const item of conditions) {
        if (!item.id.startsWith(prefix)) continue;
        const key = canonicalJson(item.when);
        if (!previous.has(key)) previous.set(key, item);
    }
    const replaced = new Set<string>();
    let index = 0;
    const next = edits.map(({ context, updates }) => {
        const when = { scheme: context.scheme, density: context.density, ...(Object.keys(context.axes).length ? { axes: context.axes } : {}) };
        const prior = previous.get(canonicalJson(when));
        if (prior) replaced.add(prior.id);
        while (ids.has(prefix + 'c' + index)) index++;
        const id = prior?.id ?? prefix + 'c' + index++;
        return { id, when, tokens: { ...prior?.tokens, ...updates } };
    });
    return defineTheme({ ...theme, conditions: [...conditions.filter(item => !replaced.has(item.id)), ...next] }, schema);
}

/** A tool-owned final condition edits one complete context, preserving unrelated conditions. */
export function editThemeContext(theme: ThemeDefinition, updates: TokenSet, options: ThemeContextOptions = {}, schema: TokenContract = contract): ThemeDefinition {
    return applyContextEdits(theme, [{ context: resolveTheme(theme, options, schema), updates }], schema);
}

/** Apply a recipe atomically across contexts. Returning undefined preserves that context. */
export function editThemeContexts(theme: ThemeDefinition, recipe: (context: ResolvedTheme) => TokenSet | undefined, schema: TokenContract = contract): ThemeDefinition {
    const edits: ContextEdit[] = [];
    for (const context of resolveThemeContexts(theme, schema)) {
        const updates = recipe(context);
        if (updates) edits.push({context, updates});
    }
    return edits.length ? applyContextEdits(theme, edits, schema) : defineTheme(theme, schema);
}
/** Remove only this editor's override; underlying brand/scheme/axis rules become effective again. */
export function resetContextToken(theme: ThemeDefinition, name: string, options: ThemeContextOptions = {}, schema: TokenContract = contract): ThemeDefinition {
    if (!Object.hasOwn(schema, name))
        throw new ContractError(name, 'unknown token');
    const checked = defineTheme(theme, schema), resolved = resolveTheme(checked, options, schema);
    const key = canonicalJson({ scheme: resolved.scheme, density: resolved.density, ...(Object.keys(resolved.axes).length ? { axes: resolved.axes } : {}) });
    const conditions = (checked.conditions ?? []).flatMap(item => {
        if (!item.id.startsWith(prefix) || canonicalJson(item.when) !== key)
            return [item];
        const tokens = { ...item.tokens };
        delete tokens[name];
        return Object.keys(tokens).length ? [{ ...item, tokens }] : [];
    });
    return extendTheme(checked, { conditions }, schema);
}
