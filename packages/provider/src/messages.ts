import { assertPortable, assertRecord, ContractError, deepFreeze } from '@fayegram-ai/contracts';
export const MESSAGE_SCHEMA_VERSION = 1;
export const englishMessages = /* @__PURE__ */ Object.freeze({
    close: 'Close', closeDialog: 'Close dialog', dismissNotification: 'Dismiss notification',
    commands: 'Commands', searchCommands: 'Search commands…', noCommands: 'No matching commands',
    available: 'Available', chosen: 'Chosen', noItems: 'No items', add: 'Add', remove: 'Remove',
    moveSelected: 'Move selected to {destination}', moved: '{count} moved to {destination}', selectAll: 'Select all',
    clearRating: 'Clear rating', ratingValue: '{value} of {max}', removeItem: 'Remove',
    pagination: 'Pagination', tablePagination: 'Table pagination', rowsPerPage: 'Rows per page',
    previousPage: 'Previous page', nextPage: 'Next page', firstPage: 'First page', lastPage: 'Last page', page: 'Page {page}', allRows: 'All rows',
    accessibilityPreferences: 'Accessibility', focusIndicators: 'Focus indicators', interactionHints: 'Interaction hints', contrast: 'Contrast', motion: 'Motion', automatic: 'Automatic', keyboardFocus: 'Keyboard', everyFocus: 'Every focus', systemPreference: 'System', higherContrast: 'Higher', reducedMotion: 'Reduced', resetAccessibility: 'Reset accessibility settings',
    range: '{from}–{to} of {total}', unknown: 'unknown',
});
export type MessageKey = keyof typeof englishMessages;
export interface MessageCatalog {
    readonly schemaVersion: 1;
    readonly locale: string;
    readonly revision: string;
    /** Partial catalogs fall back per key through locale parents, then English. */
    readonly messages: Readonly<Partial<Record<MessageKey, string>>>;
}
export type MessageFormatter = (key: MessageKey, values?: Readonly<Record<string, string | number>>) => string;
function localeTag(value: string): string {
    try { if (typeof value !== 'string' || !value || value.length > 100) throw Error(); return Intl.getCanonicalLocales(value)[0]!; }
    catch { throw new ContractError('locale', 'expected a BCP 47 language tag'); }
}
const parameters = (text: string) => [...new Set([...text.matchAll(/\{([a-z][A-Za-z]*)\}/g)].map(m => m[1]!))].sort();
export function defineMessageCatalog(input: MessageCatalog): MessageCatalog {
    assertPortable(input); assertRecord(input, 'catalog'); assertRecord(input.messages, 'catalog.messages');
    if (input.schemaVersion !== MESSAGE_SCHEMA_VERSION || typeof input.revision !== 'string' || !input.revision || input.revision.length > 100 || Object.keys(input).some(k => !['schemaVersion', 'locale', 'revision', 'messages'].includes(k))) throw new ContractError('catalog', 'unsupported schema or revision');
    const locale = localeTag(input.locale);
    for (const [key, value] of Object.entries(input.messages)) {
        if (!Object.hasOwn(englishMessages, key) || typeof value !== 'string' || !value.trim() || value.length > 2048 || /[<>]/.test(value)) throw new ContractError('catalog.' + key, 'unknown key or invalid plain-text message');
        const source = englishMessages[key as MessageKey];
        if (JSON.stringify(parameters(source)) !== JSON.stringify(parameters(value)) || /[{}]/.test(value.replace(/\{[a-z][A-Za-z]*\}/g, ''))) throw new ContractError('catalog.' + key, 'placeholder names must match source');
    }
    return deepFreeze({ ...structuredClone(input), locale });
}
/** Explicit catalogs only: this function performs no fetching or language-pack imports. */
export function createMessageFormatter(locale = 'en', catalogs: readonly MessageCatalog[] = []): MessageFormatter {
    const checked = catalogs.map(defineMessageCatalog), tag = localeTag(locale), seen = new Set<string>();
    for (const item of checked) { if (seen.has(item.locale)) throw new ContractError('catalog', 'duplicate locale'); seen.add(item.locale); }
    const messages: Record<MessageKey, string> = { ...englishMessages };
    // More specific tags override parent language/script/region fallbacks.
    const parts = tag.split('-'), maximized = new Intl.Locale(tag).maximize();
    const candidates = [...new Set([parts[0]!, maximized.language + '-' + maximized.script, ...parts.slice(1).map((_, i) => parts.slice(0, i + 2).join('-'))])];
    for (const candidate of candidates) {
        const match = checked.find(item => item.locale === candidate);
        if (match) Object.assign(messages, match.messages);
    }
    return (key, values = {}) => {
        if (!Object.hasOwn(messages, key)) throw new ContractError('message', 'unknown key');
        const required = parameters(messages[key]);
        for (const name of required) if (!Object.hasOwn(values, name) || !['string', 'number'].includes(typeof values[name]) || typeof values[name] === 'number' && !Number.isFinite(values[name])) throw new ContractError(key, 'missing/invalid parameter ' + name);
        return messages[key].replace(/\{([a-z][A-Za-z]*)\}/g, (_, name: string) => String(values[name]));
    };
}
/** A pseudo-localized catalog for checking how longer labels fit. */
export function createPseudoCatalog(): MessageCatalog {
    return defineMessageCatalog({ schemaVersion: 1, locale: 'en-XA', revision: 'source-1', messages: Object.fromEntries(Object.entries(englishMessages).map(([key, text]) => [key, '［' + text.replace(/[A-Za-z]+/g, word => word + '·').replace(/\{([^}]+)\}/g, (_, name: string) => '{' + name.replaceAll('·', '') + '}') + '］'])) });
}
