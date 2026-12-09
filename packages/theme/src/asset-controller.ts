import { assertIdentifier, assertRecord } from '@fayegram-ai/contracts';
export interface ThemeAsset {
    readonly id: string;
    readonly href: string;
    readonly integrity?: string;
}
export interface PreparedTheme {
    /** Synchronous commit. Roll back any DOM changes before throwing. */
    activate(): void;
    dispose(): void;
}
export interface ThemeAssetController {
    load(asset: ThemeAsset): Promise<string>;
    getSnapshot(): string;
    /** Resource cleanup errors never roll back an already committed theme. */
    getCleanupErrors(): readonly unknown[];
    dispose(): void;
}
// Deliberately bounded policy: recognized SHA-2 algorithms, canonical padded
// base64 digests, no future/ignored metadata options. The browser verifies bytes.
function normalizeIntegrity(value: unknown): string | undefined {
    if (value === undefined)
        return undefined;
    if (typeof value !== 'string' || !value.trim() || value.length > 4096)
        throw new TypeError('Theme asset integrity must be a bounded nonempty string');
    const tokens = value.trim().split(/\s+/);
    const digest = /^(?:sha256-[A-Za-z0-9+/]{42}[AEIMQUYcgkosw048]=|sha384-[A-Za-z0-9+/]{64}|sha512-[A-Za-z0-9+/]{85}[AQgw]==)$/;
    if (tokens.length > 32 || tokens.some(token => !digest.test(token)))
        throw new TypeError('Theme asset integrity requires canonical sha256, sha384 or sha512 digests');
    return [...new Set(tokens)].join(' ');
}
const cancelled = () => new DOMException('Theme request was superseded or disposed', 'AbortError');
/** Load themes on demand. The newest request cancels any earlier pending request and releases its resources.
 * Schedule further controller calls after activation, cancellation, or cleanup callbacks return.
 */
export function createThemeAssetController(options: {
    initialId: string;
    prepare: (asset: ThemeAsset, signal: AbortSignal) => Promise<PreparedTheme>;
}): ThemeAssetController {
    assertIdentifier(options.initialId, 'theme.initialId');
    if (typeof options.prepare !== 'function')
        throw new TypeError('Theme asset prepare callback is required');
    const prepare = options.prepare;
    const cleanupErrors: unknown[] = [];
    let current = options.initialId, sequence = 0, disposed = false;
    let phase: 'activation commit' | 'request handoff' | 'resource cleanup' | undefined;
    let pending: AbortController | undefined, active: PreparedTheme | undefined;
    const assertIdle = () => {
        if (phase)
            throw new Error(`Theme ${phase} cannot reenter load or dispose; schedule it after the transition`);
    };
    const cleanup = (theme?: PreparedTheme) => {
        const previousPhase = phase;
        phase = 'resource cleanup';
        try {
            theme?.dispose();
        }
        catch (error) {
            cleanupErrors.push(error);
        }
        finally {
            phase = previousPhase;
        }
    };
    const stage = (request: ThemeAsset, signal: AbortSignal): Promise<PreparedTheme> => new Promise((resolve, reject) => {
        let settled = false;
        const abort = () => {
            if (settled)
                return;
            settled = true;
            signal.removeEventListener('abort', abort);
            reject(cancelled());
        };
        signal.addEventListener('abort', abort, { once: true });
        if (signal.aborted) {
            abort();
            return;
        }
        const failed = (error: unknown) => {
            if (settled)
                return; // Consume a late rejection after cancellation.
            settled = true;
            signal.removeEventListener('abort', abort);
            reject(error);
        };
        try {
            Promise.resolve(prepare(request, signal)).then(theme => {
                if (settled) {
                    cleanup(theme);
                    return;
                }
                settled = true;
                signal.removeEventListener('abort', abort);
                resolve(theme);
            }, failed);
        }
        catch (error) {
            failed(error);
        }
    });
    return {
        getSnapshot: () => current,
        getCleanupErrors: () => [...cleanupErrors],
        async load(asset) {
            assertIdle();
            if (disposed)
                throw new Error('Theme asset controller is disposed');
            // Validate a captured value before canceling a valid in-flight request.
            assertRecord(asset, 'theme.asset');
            const { id, href } = asset;
            const integrity = normalizeIntegrity(asset.integrity);
            const request = Object.freeze({ id, href, ...(integrity === undefined ? {} : { integrity }) });
            assertIdentifier(request.id, 'theme.asset.id');
            if (typeof request.href !== 'string' || !request.href.trim())
                throw new TypeError('Theme asset href is required');
            const revision = ++sequence;
            const previousPending = pending;
            const controller = new AbortController();
            pending = controller;
            phase = 'request handoff';
            try {
                previousPending?.abort();
            }
            finally {
                phase = undefined;
            }
            let prepared: PreparedTheme | undefined;
            try {
                prepared = await stage(request, controller.signal);
                if (disposed || revision !== sequence || controller.signal.aborted)
                    throw cancelled();
                if (!prepared || typeof prepared.activate !== 'function' || typeof prepared.dispose !== 'function')
                    throw new TypeError('Prepared theme must provide activate and dispose functions');
                phase = 'activation commit';
                try {
                    prepared.activate();
                }
                finally {
                    phase = undefined;
                }
                const previous = active;
                active = prepared;
                prepared = undefined;
                current = request.id;
                cleanup(previous);
                return request.id;
            }
            catch (error) {
                cleanup(prepared);
                if (controller.signal.aborted || disposed || revision !== sequence)
                    throw cancelled();
                throw error;
            }
            finally {
                if (pending === controller)
                    pending = undefined;
            }
        },
        dispose() {
            assertIdle();
            if (disposed)
                return;
            disposed = true;
            sequence++;
            const request = pending;
            pending = undefined;
            request?.abort();
            const previous = active;
            active = undefined;
            cleanup(previous);
        },
    };
}
