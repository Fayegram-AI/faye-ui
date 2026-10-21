import { assertIdentifier } from '@fayegram-ai/contracts';
import { axisAttributes, type AxisSelection } from '@fayegram-ai/contracts/scope';
import { accessibilityAttributes, type AccessibilityOptions } from '@fayegram-ai/contracts';
export interface BootstrapOptions {
    storageKey?: string;
    defaultPreference?: 'light' | 'dark' | 'system';
    themeId?: string;
    density?: 'comfortable' | 'compact';
    direction?: 'ltr' | 'rtl';
    /** Fallback when browser media preferences cannot be read. Match the hydration snapshot. */
    serverScheme?: 'light' | 'dark';
    /** Omission preserves server-authored axes; an explicit map replaces them. */
    axes?: AxisSelection;
    motion?: 'system' | 'reduced';
    /** Omission preserves server-authored presentation; match the provider when explicit. */
    accessibility?: AccessibilityOptions;
}
function safeJson(value: unknown): string { return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029'); }
/** Place in <head> before visible content. Supply a nonce or authorize its exact hash in CSP. */
export function themeBootstrap(options: BootstrapOptions = {}): string {
    if (options.themeId !== undefined)
        assertIdentifier(options.themeId, 'bootstrap.themeId');
    if (options.defaultPreference !== undefined && !['light', 'dark', 'system'].includes(options.defaultPreference))
        throw new Error('Invalid initial preference');
    if (options.density !== undefined && !['comfortable', 'compact'].includes(options.density))
        throw new Error('Invalid density');
    if (options.direction !== undefined && !['ltr', 'rtl'].includes(options.direction))
        throw new Error('Invalid direction');
    if (options.serverScheme !== undefined && !['light', 'dark'].includes(options.serverScheme))
        throw new Error('Invalid server scheme');
    if (options.motion !== undefined && !['system', 'reduced'].includes(options.motion))
        throw new Error('Invalid motion preference');
    const axes = options.axes === undefined ? null : axisAttributes(options.axes);
    const accessibility = options.accessibility === undefined ? null : accessibilityAttributes(options.accessibility);
    if (options.storageKey !== undefined && typeof options.storageKey !== 'string')
        throw new Error('Invalid storage key');
    const config = { storageKey: options.storageKey ?? 'faye-ui:color-scheme', defaultPreference: options.defaultPreference ?? 'system', themeId: options.themeId ?? 'faye-ui', density: options.density ?? 'comfortable', direction: options.direction ?? 'ltr', serverScheme: options.serverScheme ?? 'light', axes, accessibility, motion: options.motion ?? null };
    return `(function(c){var d=document.documentElement,p=c.defaultPreference;try{var s=localStorage.getItem(c.storageKey);if(s==='light'||s==='dark'||s==='system')p=s;}catch(e){}var m=p==='system'?c.serverScheme:p;if(p==='system'){try{m=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}catch(e){}}d.setAttribute('data-faye-ui-theme',c.themeId);d.setAttribute('data-faye-ui-scheme',m);d.setAttribute('data-faye-ui-density',c.density);d.setAttribute('dir',c.direction);if(c.axes!==null){d.getAttributeNames().forEach(function(k){if(k.indexOf('data-faye-ui-axis-')===0)d.removeAttribute(k);});Object.keys(c.axes).forEach(function(k){d.setAttribute(k,c.axes[k]);});}if(c.accessibility!==null){Object.keys(c.accessibility).forEach(function(k){d.setAttribute(k,c.accessibility[k]);});}if(c.motion!==null){if(c.motion==='reduced')d.setAttribute('data-faye-ui-motion','reduced');else d.removeAttribute('data-faye-ui-motion');}})(${safeJson(config)});`;
}
export function escapeHtmlAttribute(value: string): string { return value.replace(/[&"<>]/g, c => ({ '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;' }[c]!)); }
export function stylesheetLinks(hrefs: readonly string[], nonce?: string): string {
    return [...new Set(hrefs)].map(href => {
        if (!/^\/(?!\/)[^<>]*\.css(?:\?[^<>]*)?$/.test(href) || /[\\\u0000-\u0020]/.test(href) || new URL(href, 'https://faye-ui.invalid').origin !== 'https://faye-ui.invalid')
            throw new Error('Stylesheet assets must be same-origin absolute CSS paths');
        return `<link rel="stylesheet" href="${escapeHtmlAttribute(href)}"${nonce ? ` nonce="${escapeHtmlAttribute(nonce)}"` : ''}>`;
    }).join('');
}
