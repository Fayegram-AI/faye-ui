import { assertIdentifier, assertRecord } from '@fayegram-ai/contracts';
import { createThemeAssetController, type ThemeAssetController } from './asset-controller.js';
export * from './asset-controller.js';
const owners = new WeakSet<HTMLElement>();
function normalizedOrigin(value: unknown): string {
    if (typeof value !== 'string')
        throw new TypeError('Theme asset origins must be absolute HTTP(S) origins');
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash)
        throw new TypeError('Theme asset origins must not contain credentials, paths, queries or fragments');
    return url.origin;
}
/** Trusted, scoped CSS assets only. This loader does not sandbox third-party CSS.
 * Relative URLs resolve against baseURI, but permission comes from the document
 * origin, never from an external <base>. Shadow scopes receive their own link.
 */
export function createThemeAssetManager(target: HTMLElement, options: {
    allowedOrigins?: readonly string[];
    nonce?: string;
    timeout?: number;
    onCommit?: (id: string) => void;
} = {}): ThemeAssetController {
    if (owners.has(target))
        throw new Error('A theme asset manager already owns this scope');
    const document = target.ownerDocument, previousId = target.getAttribute('data-faye-ui-theme');
    const timeout = options.timeout ?? 15000, nonce = options.nonce, onCommit = options.onCommit;
    if (!Number.isInteger(timeout) || timeout < 1 || timeout > 2147483647)
        throw new RangeError('Theme load timeout must be a positive 32-bit millisecond integer');
    if (nonce !== undefined && typeof nonce !== 'string')
        throw new TypeError('Theme nonce must be a string');
    if (onCommit !== undefined && typeof onCommit !== 'function')
        throw new TypeError('Theme onCommit must be a function');
    if (options.allowedOrigins !== undefined && !Array.isArray(options.allowedOrigins))
        throw new TypeError('Theme allowedOrigins must be an array');
    const allowed = new Set((options.allowedOrigins ?? []).map(normalizedOrigin));
    const ownURL = new URL(document.URL);
    if (['https:', 'http:'].includes(ownURL.protocol))
        allowed.add(ownURL.origin);
    const resolveURL = (href: string): URL => {
        if (typeof href !== 'string' || !href.trim() || /[\u0000-\u0020\u007f]/.test(href))
            throw new TypeError('Theme asset href must be a nonempty URL without raw whitespace');
        const url = new URL(href, document.baseURI);
        if (!['https:', 'http:'].includes(url.protocol) || !allowed.has(url.origin) || url.username || url.password)
            throw new Error('Theme asset origin is not allowed');
        return url;
    };
    const styleContainer = (): HTMLElement | ShadowRoot => {
        if (target.ownerDocument !== document)
            throw new Error('Theme scope moved to another document');
        const root = target.getRootNode();
        if (root.nodeType === 11 && 'host' in root)
            return root as ShadowRoot;
        if (!document.head)
            throw new Error('Theme document must have a stylesheet head');
        return document.head;
    };
    assertIdentifier(previousId ?? 'faye-ui', 'theme.initialId');
    owners.add(target);
    let disposed = false, ownedId: string | undefined;
    const controller = createThemeAssetController({ initialId: previousId ?? 'faye-ui', prepare: (asset, signal) => new Promise((resolve, reject) => {
            const container = styleContainer();
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = asset.href; // Already resolved and authorized before superseding work.
            link.media = 'not all';
            link.dataset.fayeUiThemeAsset = asset.id;
            if (nonce)
                link.nonce = nonce;
            if (asset.integrity) {
                link.integrity = asset.integrity;
                link.crossOrigin = 'anonymous';
            }
            let settled = false;
            const clean = () => { clearTimeout(timer); signal.removeEventListener('abort', abort); link.onload = null; link.onerror = null; };
            const fail = (error: unknown) => {
                if (settled)
                    return;
                settled = true;
                clean();
                link.remove();
                reject(error);
            };
            const abort = () => fail(new DOMException('Theme load aborted', 'AbortError'));
            const timer = setTimeout(() => fail(new Error('Theme asset load timed out')), timeout);
            signal.addEventListener('abort', abort, { once: true });
            link.onerror = () => fail(new Error(`Unable to load theme asset: ${asset.id}`));
            link.onload = () => {
                if (settled)
                    return;
                settled = true;
                clean();
                resolve({
                    activate() {
                        if (styleContainer() !== container)
                            throw new Error('Theme scope moved to another style root while loading');
                        const before = target.getAttribute('data-faye-ui-theme');
                        try {
                            link.media = 'all';
                            target.dataset.fayeUiTheme = asset.id;
                            onCommit?.(asset.id);
                            ownedId = asset.id;
                        }
                        catch (error) {
                            link.media = 'not all';
                            before === null ? target.removeAttribute('data-faye-ui-theme') : target.setAttribute('data-faye-ui-theme', before);
                            throw error;
                        }
                    },
                    dispose() { link.remove(); },
                });
            };
            if (signal.aborted)
                abort();
            else {
                try {
                    container.append(link);
                }
                catch (error) {
                    fail(error);
                }
            }
        }) });
    return {
        async load(asset) {
            if (disposed)
                throw new Error('Theme asset manager is disposed');
            assertRecord(asset, 'theme.asset');
            const request = { id: asset.id, href: asset.href, ...(asset.integrity === undefined ? {} : { integrity: asset.integrity }) };
            request.href = resolveURL(request.href).href;
            styleContainer();
            return controller.load(request);
        },
        getSnapshot: controller.getSnapshot,
        getCleanupErrors: controller.getCleanupErrors,
        dispose() {
            if (disposed)
                return;
            controller.dispose();
            disposed = true;
            owners.delete(target);
            if (ownedId && target.dataset.fayeUiTheme === ownedId)
                previousId === null ? target.removeAttribute('data-faye-ui-theme') : target.setAttribute('data-faye-ui-theme', previousId);
        },
    };
}
