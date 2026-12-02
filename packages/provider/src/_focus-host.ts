import { useCallback, useSyncExternalStore } from 'react';
import { focusParent } from './_focus-tree.js';

/** The outermost opted-in same-origin frame determines which host can own the preference. */
export function embeddingFrame(document: Document): Element | undefined {
    let outer: Element | undefined;
    try {
        let frame = document.defaultView?.frameElement;
        while (frame?.hasAttribute('data-faye-ui-focus-host')) {
            outer = frame;
            frame = frame.ownerDocument.defaultView?.frameElement;
        }
    } catch { /* A cross-origin boundary starts an independent policy. */ }
    return outer;
}

export function focusHost(document: Document): Document {
    return embeddingFrame(document)?.ownerDocument ?? document;
}

function preference(element?: Element | null) {
    const value = element?.getAttribute('data-faye-ui-focus');
    return value === 'always' || value === 'auto' ? value : undefined;
}

/** Document ownership takes precedence. A partially managed host publishes its policy on a scope. */
export function readFocus(root: Element, scope?: Element | null) {
    const documentPreference = preference(root);
    if (documentPreference) return documentPreference;
    for (let node = scope; node; node = focusParent(node)) {
        const value = preference(node);
        if (value) return value;
    }
}

export function useHostedFocus(document: Document | undefined, readDocument: boolean) {
    const frame = document && embeddingFrame(document);
    const root = frame?.ownerDocument.documentElement ?? (readDocument ? document?.documentElement : undefined);
    const subscribe = useCallback((notify: () => void) => {
        const Observer = root?.ownerDocument.defaultView?.MutationObserver;
        if (!root || !Observer) return () => {};
        const observer = new Observer(notify);
        const slots = new Set<ShadowRoot>();
        // Watch only the ancestry that contributes to this preference. Navigation may discard a child
        // without unmounting React, and the back/forward cache can revive it later.
        const disconnect = () => {
            observer.disconnect();
            for (const shadow of slots) shadow.removeEventListener('slotchange', connect);
            slots.clear();
        };
        const connect = () => {
            disconnect();
            const options = { attributes: true, attributeFilter: ['data-faye-ui-focus'] };
            observer.observe(root, options);
            for (let node = frame; node && node !== root; node = focusParent(node) ?? undefined) {
                observer.observe(node, options);
                if (node.shadowRoot) {
                    slots.add(node.shadowRoot);
                    node.shadowRoot.addEventListener('slotchange', connect);
                }
            }
            notify();
        };
        const child = document?.defaultView;
        child?.addEventListener('pagehide', disconnect);
        child?.addEventListener('pageshow', connect);
        connect();
        return () => {
            disconnect();
            child?.removeEventListener('pagehide', disconnect);
            child?.removeEventListener('pageshow', connect);
        };
    }, [document, root, frame]);
    const read = () => root && readFocus(root, frame);
    return useSyncExternalStore(subscribe, read, () => undefined);
}
