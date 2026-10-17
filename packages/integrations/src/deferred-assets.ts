/** A stylesheet URL to load with an on-demand module. */
export interface DeferredStyleAsset {
    readonly href: string;
    readonly integrity?: string;
    /** Stable precedence across independently loaded modules; equal orders sort by URL. */
    readonly order?: number;
}
export interface DeferredModuleOptions<T> {
    readonly load: () => Promise<T>;
    readonly styles: readonly DeferredStyleAsset[];
    readonly root: Document | ShadowRoot;
    readonly nonce?: string;
    readonly allowedOrigins?: readonly string[];
    readonly signal?: AbortSignal;
    readonly timeoutMs?: number;
}
interface RecordEntry {
    readonly href: string;
    readonly integrity?: string;
    readonly nonce?: string;
    readonly order: number;
    readonly link: HTMLLinkElement;
    readonly ready: Promise<void>;
    readonly cancel: () => void;
    users: number;
}
const roots = new WeakMap<Document | ShadowRoot, Map<string, RecordEntry>>();
const aborted = () => new DOMException('Deferred module load was cancelled', 'AbortError');
function integrity(value: string | undefined): string | undefined {
    if (value === undefined) return undefined;
    const digest = /^(?:sha256-[A-Za-z0-9+/]{42}[AEIMQUYcgkosw048]=|sha384-[A-Za-z0-9+/]{64}|sha512-[A-Za-z0-9+/]{85}[AQgw]==)$/;
    const tokens = typeof value === 'string' ? value.trim().split(/\s+/) : [];
    if (!tokens.length || value.length > 4096 || tokens.length > 32 || tokens.some(token => !digest.test(token)))
        throw new TypeError('Expected canonical sha256, sha384 or sha512 stylesheet integrity');
    return [...new Set(tokens)].join(' ');
}
function raceAbort<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
    if (!signal) return promise;
    return new Promise((resolve, reject) => {
        const cancel = () => { signal.removeEventListener('abort', cancel); reject(aborted()); };
        signal.addEventListener('abort', cancel, { once: true });
        if (signal.aborted) cancel();
        promise.then(value => { signal.removeEventListener('abort', cancel); resolve(value); }, error => { signal.removeEventListener('abort', cancel); reject(error); });
    });
}
/** Load styles before importing the module. Call `release` when you no longer need its styles. Use `signal` to cancel waiting for the result. */
export async function loadDeferredModule<T>(options: DeferredModuleOptions<T>): Promise<{ readonly module: T; readonly release: () => void }> {
    const { root, load, signal, nonce } = options;
    const timeout = options.timeoutMs ?? 15000;
    if (!root || ![9, 11].includes(root.nodeType) || typeof load !== 'function' || !Array.isArray(options.styles))
        throw new TypeError('Expected document/shadow root, loader and style asset array');
    if (!Number.isFinite(timeout) || timeout <= 0 || timeout > 60000) throw new RangeError('Stylesheet timeout must be between 0 and 60000ms');
    if (nonce !== undefined && (typeof nonce !== 'string' || nonce.length > 4096)) throw new TypeError('Invalid nonce');
    const document = root.nodeType === 9 ? root as Document : root.ownerDocument!;
    const container = root.nodeType === 9 ? document.head : root;
    if (!container || !document.defaultView || (root.nodeType === 11 && !(root as ShadowRoot).host?.isConnected))
        throw new Error('Deferred assets require a live style root');
    const allowed = new Set([new URL(document.URL).origin]);
    for (const origin of options.allowedOrigins ?? []) {
        const parsed = new URL(origin);
        if (!['http:', 'https:'].includes(parsed.protocol) || parsed.origin !== origin || parsed.username || parsed.password)
            throw new TypeError('Allowed origins must be exact HTTP(S) origins');
        allowed.add(origin);
    }
    // Capture and validate the whole request before acquiring any resource.
    const styles = options.styles.map((asset, index) => {
        if (!asset || typeof asset.href !== 'string') throw new TypeError('Expected stylesheet URL');
        const url = new URL(asset.href, document.baseURI);
        const order = asset.order ?? index;
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || !allowed.has(url.origin))
            throw new TypeError('Stylesheet origin is not allowed');
        if (!Number.isFinite(order)) throw new TypeError('Stylesheet order must be finite');
        return Object.freeze({ href: url.href, integrity: integrity(asset.integrity), order });
    });
    if (new Set(styles.map(asset => asset.href)).size !== styles.length) throw new TypeError('Duplicate deferred stylesheet URL');
    if (signal?.aborted) throw aborted();
    const entries = roots.get(root) ?? new Map<string, RecordEntry>();
    roots.set(root, entries);
    const acquired: RecordEntry[] = [];
    let released = false;
    const release = () => {
        if (released) return;
        released = true;
        for (const record of acquired) {
            if (--record.users === 0) {
                entries.delete(record.href);
                record.cancel();
                record.link.remove();
            }
        }
        if (!entries.size) roots.delete(root);
    };
    try {
        for (const asset of styles) {
            let record = entries.get(asset.href);
            if (record && (record.integrity !== asset.integrity || record.nonce !== nonce || record.order !== asset.order))
                throw new Error(`Conflicting deferred stylesheet identity: ${asset.href}`);
            if (record && record.link.parentNode !== container) throw new Error('Owned stylesheet moved from its style root');
            if (!record) {
                const link = document.createElement('link');
                link.rel = 'stylesheet'; link.href = asset.href; link.media = 'not all';
                link.dataset.fayeUiDeferred = ''; link.dataset.fayeUiOrder = String(asset.order);
                if (nonce) link.nonce = nonce;
                if (asset.integrity) { link.integrity = asset.integrity; link.crossOrigin = 'anonymous'; }
                let cancel!: () => void;
                const ready = new Promise<void>((resolve, reject) => {
                    let settled = false;
                    const finish = (error?: Error) => {
                        if (settled) return;
                        settled = true; clearTimeout(timer);
                        link.removeEventListener('load', loaded); link.removeEventListener('error', failed);
                        error ? reject(error) : resolve();
                    };
                    const loaded = () => finish(), failed = () => finish(new Error(`Stylesheet failed: ${asset.href}`));
                    const timer = setTimeout(() => finish(new Error(`Stylesheet timed out: ${asset.href}`)), timeout);
                    cancel = () => finish(aborted());
                    link.addEventListener('load', loaded, { once: true }); link.addEventListener('error', failed, { once: true });
                });
                // Every ready rejection is consumed, including append rollback before Promise.all.
                void ready.catch(() => {});
                record = { ...asset, nonce, link, ready, cancel, users: 0 };
                entries.set(asset.href, record);
            }
            record.users++;
            acquired.push(record);
            if (!record.link.parentNode) container.append(record.link);
        }
        // Order only links owned by this adapter, never adopt or rewrite host styles.
        for (const record of [...entries.values()].sort((a, b) => a.order - b.order || a.href.localeCompare(b.href, 'en')))
            container.append(record.link);
        await raceAbort(Promise.all(acquired.map(record => record.ready)), signal);
        if (root.nodeType === 11 && (!(root as ShadowRoot).host.isConnected || root.ownerDocument !== document))
            throw new Error('Style root moved during asset staging');
        for (const record of acquired) {
            if (record.link.parentNode !== container) throw new Error('Owned stylesheet moved during staging');
        }
        const module = await raceAbort(Promise.resolve().then(load), signal);
        if (signal?.aborted) throw aborted();
        if (root.nodeType === 11 && (!(root as ShadowRoot).host.isConnected || root.ownerDocument !== document) || root.nodeType === 9 && document.head !== container) throw new Error('Style root moved during module loading');
        if (acquired.some(record => record.link.parentNode !== container)) throw new Error('Owned stylesheet moved during module loading');
        for (const record of acquired) record.link.media = 'all';
        return Object.freeze({ module, release });
    } catch (error) {
        release();
        throw error;
    }
}
