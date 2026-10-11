import { canonicalJson, ContractError, assertIdentifier, type ThemeDefinition, type TokenContract, type TokenSet } from '@fayegram-ai/contracts';
import { contract } from '@fayegram-ai/tokens/contract';
import { defineTheme, extendTheme, resolveTheme, validateTokenValue } from '@fayegram-ai/theme';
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
/** A tool-owned final condition edits one complete context, not a base value masked by other layers.
 * Existing unrelated conditions remain untouched. This prefix is reserved to this editing tool. */
export function editThemeContext(theme: ThemeDefinition, updates: TokenSet, options: ThemeContextOptions = {}, schema: TokenContract = contract): ThemeDefinition {
    const checked = defineTheme(theme, schema), resolved = resolveTheme(checked, options, schema);
    const when = { scheme: resolved.scheme, density: resolved.density, ...(Object.keys(resolved.axes).length ? { axes: resolved.axes } : {}) };
    const key = canonicalJson(when);
    const previous = (checked.conditions ?? []).find(item => item.id.startsWith(prefix) && canonicalJson(item.when) === key);
    const conditions = (checked.conditions ?? []).filter(item => item !== previous);
    const ids = new Set(conditions.map(item => item.id));
    let index = 0;
    while (ids.has(`${prefix}c${index}`))
        index++;
    const next = { id: previous?.id ?? `${prefix}c${index}`, when, tokens: { ...previous?.tokens, ...updates } };
    return extendTheme(checked, { conditions: [...conditions, next] }, schema);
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
