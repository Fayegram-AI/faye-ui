import type { ColorPreference, Scheme } from '@fayegram-ai/contracts';
export interface PreferenceSnapshot {
    readonly preference: ColorPreference;
    readonly scheme: Scheme;
}
export interface PreferenceStore {
    getSnapshot: () => PreferenceSnapshot;
    getServerSnapshot: () => PreferenceSnapshot;
    subscribe: (listener: () => void) => () => void;
    setPreference: (value: ColorPreference) => void;
    connect: (window: Window) => () => void;
}
export function isColorPreference(value: unknown): value is ColorPreference { return value === 'light' || value === 'dark' || value === 'system'; }
export function createPreferenceStore(initial: ColorPreference = 'system', serverScheme: Scheme = 'light', storageKey = 'faye-ui:color-scheme'): PreferenceStore {
    if (!isColorPreference(initial) || !['light', 'dark'].includes(serverScheme) || typeof storageKey !== 'string')
        throw new Error('Invalid initial color preference');
    let explicitlySet = false;
    let system = serverScheme;
    let snapshot: PreferenceSnapshot = Object.freeze({ preference: initial, scheme: initial === 'system' ? system : initial });
    const serverSnapshot = snapshot;
    const listeners = new Set<() => void>();
    let browser: Window | undefined;
    let disconnect: (() => void) | undefined;
    let connections = 0;
    let connecting = false;
    const commit = (preference: ColorPreference) => {
        const scheme = preference === 'system' ? system : preference;
        if (snapshot.preference === preference && snapshot.scheme === scheme)
            return;
        snapshot = Object.freeze({ preference, scheme });
        const errors: unknown[] = [];
        for (const listener of [...listeners]) {
            try {
                listener();
            }
            catch (error) {
                errors.push(error);
            }
        }
        if (errors.length === 1)
            throw errors[0];
        if (errors.length > 1)
            throw new AggregateError(errors, 'Preference subscribers failed');
    };
    const read = () => {
        try {
            const value = browser?.localStorage.getItem(storageKey);
            return isColorPreference(value) ? value : initial;
        }
        catch {
            return initial;
        }
    };
    return {
        getSnapshot: () => snapshot, getServerSnapshot: () => serverSnapshot,
        subscribe: listener => {
            if (typeof listener !== 'function')
                throw new TypeError('A preference subscriber must be a function');
            // Each subscription owns its own cleanup, even when callbacks are equal.
            const subscribed = () => listener();
            listeners.add(subscribed);
            return () => { listeners.delete(subscribed); };
        },
        setPreference: value => {
            if (!isColorPreference(value))
                throw new Error('Invalid color preference');
            explicitlySet = true;
            try {
                browser?.localStorage.setItem(storageKey, value);
            }
            catch { /* Preference stays usable with blocked storage. */ }
            commit(value);
        },
        connect: window => {
            if (connecting)
                throw new Error('Preference connect cannot reenter initialization');
            if (browser && browser !== window)
                throw new Error('A preference store cannot be shared across different Window objects');
            if (connections === 0) {
                browser = window;
                let media: MediaQueryList | undefined;
                try {
                    media = window.matchMedia?.('(prefers-color-scheme: dark)');
                }
                catch { /* Preserve the server fallback without browser media access. */ }
                const onMedia = () => {
                    if (media)
                        system = media.matches ? 'dark' : 'light';
                    commit(snapshot.preference);
                };
                const onStorage = (event: StorageEvent) => {
                    try {
                        if (event.storageArea && event.storageArea !== window.localStorage)
                            return;
                    }
                    catch {
                        return;
                    }
                    if (event.key !== storageKey && event.key !== null)
                        return;
                    commit(isColorPreference(event.newValue) ? event.newValue : initial);
                };
                const detach = () => {
                    try {
                        media?.removeEventListener('change', onMedia);
                    }
                    finally {
                        try {
                            window.removeEventListener('storage', onStorage);
                        }
                        finally {
                            browser = undefined;
                        }
                    }
                };
                // Install ownership/listeners before notifying. A failing subscriber
                // must not leave an unreturnable connection and a retained Window.
                connections = 1;
                connecting = true;
                try {
                    media?.addEventListener('change', onMedia);
                    window.addEventListener('storage', onStorage);
                    disconnect = detach;
                    system = media ? (media.matches ? 'dark' : 'light') : serverScheme;
                    if (explicitlySet) {
                        try {
                            window.localStorage.setItem(storageKey, snapshot.preference);
                        }
                        catch { /* Storage may be blocked. */ }
                    }
                    commit(explicitlySet ? snapshot.preference : read());
                }
                catch (error) {
                    connections = 0;
                    disconnect = undefined;
                    try {
                        detach();
                    }
                    catch (cleanupError) {
                        throw new AggregateError([error, cleanupError], 'Preference connection failed');
                    }
                    throw error;
                }
                finally {
                    connecting = false;
                }
            }
            else
                connections++;
            let active = true;
            return () => {
                if (!active)
                    return;
                active = false;
                if (--connections === 0) {
                    const detach = disconnect;
                    disconnect = undefined;
                    detach?.();
                }
            };
        },
    };
}
