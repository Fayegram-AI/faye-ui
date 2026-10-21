import { useSyncExternalStore } from 'react';

export type InputModality = 'unknown' | 'keyboard' | 'pointer';
const documents = new WeakMap<Document, ReturnType<typeof createStore>>();
const navigation = /^(Tab|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Home|End|PageUp|PageDown)$/;
const serverSnapshot = (): InputModality => 'unknown';
const emptySubscribe = () => () => {};
function createStore(document: Document) {
    let modality: InputModality = 'unknown', users = 0;
    const listeners = new Set<() => void>();
    const update = (next: InputModality) => { if (modality === next) return; modality = next; for (const listener of listeners) listener(); };
    const keydown = (event: KeyboardEvent) => { if (!event.isComposing && !event.altKey && !event.ctrlKey && !event.metaKey && navigation.test(event.key)) update('keyboard'); };
    const pointerdown = () => update('pointer');
    const acquire = () => {
        if (users++ === 0) {
            document.addEventListener('keydown', keydown, true);
            document.addEventListener('pointerdown', pointerdown, true);
        }
        return () => {
            if (--users !== 0) return;
            document.removeEventListener('keydown', keydown, true);
            document.removeEventListener('pointerdown', pointerdown, true);
            modality = 'unknown';
        };
    };
    return { acquire, getSnapshot: () => modality, subscribe(listener: () => void) { const release = acquire(); listeners.add(listener); return () => { listeners.delete(listener); release(); }; } };
}
function storeFor(document: Document) {
    let store = documents.get(document);
    if (!store) { store = createStore(document); documents.set(document, store); }
    return store;
}
export function connectInputModality(document: Document) { return storeFor(document).acquire(); }
export function useDocumentInputModality(document?: Document): InputModality {
    const store = document ? storeFor(document) : undefined;
    return useSyncExternalStore(store?.subscribe ?? emptySubscribe, store?.getSnapshot ?? serverSnapshot, serverSnapshot);
}
