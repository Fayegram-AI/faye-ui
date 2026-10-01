import type { ColorPreference, Scheme } from '@faye-ui/contracts';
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
    if (!isColorPreference(initial) || !['light', 'dark'].includes(serverScheme))
        throw new Error('Invalid initial color preference');
    let explicitlySet = false;
    let system = serverScheme;
    let snapshot: PreferenceSnapshot = Object.freeze({ preference: initial, scheme: initial === 'system' ? system : initial });
    const serverSnapshot = snapshot;
    const listeners = new Set<() => void>();
    let browser: Window | undefined;
    let disconnect: (() => void) | undefined;
    let connections = 0;
    const commit = (preference: ColorPreference) => {
        const scheme = preference === 'system' ? system : preference;
        if (snapshot.preference === preference && snapshot.scheme === scheme)
            return;
        snapshot = Object.freeze({ preference, scheme });
        for (const listener of [...listeners])
            listener();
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
        subscribe: listener => { listeners.add(listener); return () => { listeners.delete(listener); }; },
        setPreference: value => {
            if (!isColorPreference(value))
                throw new Error('Invalid color preference');
            explicitlySet = true;
            commit(value);
            try {
                browser?.localStorage.setItem(storageKey, value);
            }
            catch { /* Preference stays usable with blocked storage. */ }
        },
        connect: window => {
            if (browser && browser !== window)
                throw new Error('A preference store cannot be shared across different Window objects');
            if (connections++ === 0) {
                browser = window;
                const media = window.matchMedia('(prefers-color-scheme: dark)');
                system = media.matches ? 'dark' : 'light';
                commit(explicitlySet ? snapshot.preference : read());
                const onMedia = () => { system = media.matches ? 'dark' : 'light'; commit(snapshot.preference); };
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
                media.addEventListener('change', onMedia);
                window.addEventListener('storage', onStorage);
                disconnect = () => { media.removeEventListener('change', onMedia); window.removeEventListener('storage', onStorage); browser = undefined; };
            }
            let active = true;
            return () => {
                if (!active)
                    return;
                active = false;
                if (--connections === 0) {
                    disconnect?.();
                    disconnect = undefined;
                }
            };
        },
    };
}
