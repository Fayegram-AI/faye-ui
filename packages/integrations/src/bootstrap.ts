import { assertIdentifier } from '@faye-ui/contracts';
export interface BootstrapOptions {
    storageKey?: string;
    defaultPreference?: 'light' | 'dark' | 'system';
    themeId?: string;
    density?: 'comfortable' | 'compact';
    direction?: 'ltr' | 'rtl';
}
function safeJson(value: unknown): string { return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029'); }
/** Place in <head> before visible content. Supply a nonce or authorize its exact hash in CSP. */
export function themeBootstrap(options: BootstrapOptions = {}): string {
    if (options.themeId)
        assertIdentifier(options.themeId, 'bootstrap.themeId');
    if (options.defaultPreference && !['light', 'dark', 'system'].includes(options.defaultPreference))
        throw new Error('Invalid initial preference');
    if (options.density && !['comfortable', 'compact'].includes(options.density))
        throw new Error('Invalid density');
    if (options.direction && !['ltr', 'rtl'].includes(options.direction))
        throw new Error('Invalid direction');
    const config = { storageKey: options.storageKey ?? 'faye-ui:color-scheme', defaultPreference: options.defaultPreference ?? 'system', themeId: options.themeId ?? 'faye', density: options.density ?? 'comfortable', direction: options.direction ?? 'ltr' };
    return `(function(c){var d=document.documentElement,p=c.defaultPreference;try{var s=localStorage.getItem(c.storageKey);if(s==='light'||s==='dark'||s==='system')p=s;}catch(e){}var m=p==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):p;d.setAttribute('data-faye-theme',c.themeId);d.setAttribute('data-faye-scheme',m);d.setAttribute('data-faye-density',c.density);d.setAttribute('dir',c.direction);})(${safeJson(config)});`;
}
export function escapeHtmlAttribute(value: string): string { return value.replace(/[&"<>]/g, c => ({ '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;' }[c]!)); }
export function stylesheetLinks(hrefs: readonly string[], nonce?: string): string {
    return [...new Set(hrefs)].map(href => {
        if (!/^\/(?!\/)[^<>]*\.css(?:\?[^<>]*)?$/.test(href) || /[\\\u0000-\u0020]/.test(href) || new URL(href, 'https://faye.invalid').origin !== 'https://faye.invalid')
            throw new Error('Stylesheet assets must be same-origin absolute CSS paths');
        return `<link rel="stylesheet" href="${escapeHtmlAttribute(href)}"${nonce ? ` nonce="${escapeHtmlAttribute(nonce)}"` : ''}>`;
    }).join('');
}
