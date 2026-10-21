import { useSyncExternalStore } from 'react';
export type SystemContrast = 'more' | 'normal';
const stores = new WeakMap<Document, ReturnType<typeof createStore>>();
const serverSnapshot = (): SystemContrast | undefined => undefined;
const emptySubscribe = () => () => {};
function createStore(document: Document) {
    let media: MediaQueryList | undefined;
    try { media = document.defaultView?.matchMedia?.('(prefers-contrast: more)'); } catch { /* Native CSS remains the fallback. */ }
    const listeners = new Set<() => void>();
    const notify = () => { for (const listener of listeners) listener(); };
    return {
        getSnapshot: (): SystemContrast | undefined => media ? media.matches ? 'more' : 'normal' : undefined,
        subscribe(listener: () => void) {
            if (!listeners.size) media?.addEventListener('change', notify);
            listeners.add(listener);
            return () => { listeners.delete(listener); if (!listeners.size) media?.removeEventListener('change', notify); };
        },
    };
}
export function useSystemContrast(ownerDocument?: Document) {
    const document = ownerDocument ?? (typeof globalThis.document === 'undefined' ? undefined : globalThis.document);
    let store = document ? stores.get(document) : undefined;
    if (document && !store) { store = createStore(document); stores.set(document, store); }
    return useSyncExternalStore(store?.subscribe ?? emptySubscribe, store?.getSnapshot ?? serverSnapshot, serverSnapshot);
}
