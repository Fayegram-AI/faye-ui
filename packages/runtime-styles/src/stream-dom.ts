import { createStyleCollector, createStyleRegistry, type StyleRegistry, type StyleEntry } from './registry.js';
/** Hoist only explicitly owned streamed tags. Never move unrelated nested theme registries. */
export function createStreamingDOMRegistry(container: HTMLElement, owner: string, nonce?: string): StyleRegistry {
    if (typeof owner !== 'string' || !owner || owner.length > 256)
        throw new TypeError('Invalid streaming registry owner');
    const document = container.ownerDocument, view = document.defaultView;
    if (!view)
        throw new Error('Streaming registry requires a live document');
    // Acquire ownership before touching any streamed node.
    const registry = createStyleRegistry(container, nonce);
    let disposed = false;
    const entry = (node: HTMLStyleElement): StyleEntry => ({ id: node.dataset.fayeUiSheet ?? '', order: Number(node.dataset.fayeUiOrder), css: node.textContent ?? '' });
    const reconcile = () => {
        const direct = [...container.querySelectorAll<HTMLStyleElement>(':scope > style[data-faye-ui-sheet]')];
        const streamed = [...document.querySelectorAll<HTMLStyleElement>('style[data-faye-ui-registry]')].filter(node => node.dataset.fayeUiRegistry === owner && node.parentNode !== container);
        if (!streamed.length)
            return;
        const validate = createStyleCollector(), chosen = new Map<string, HTMLStyleElement>(), duplicates: HTMLStyleElement[] = [];
        for (const node of [...direct, ...streamed]) {
            const value = entry(node);
            validate.add(value);
            if (chosen.has(value.id))
                duplicates.push(node);
            else
                chosen.set(value.id, node);
        }
        // All identities were checked before mutating the DOM.
        for (const value of registry.inspect())
            validate.add(value);
        for (const node of duplicates)
            node.remove();
        for (const value of validate.entries()) {
            const node = chosen.get(value.id)!;
            if (nonce)
                node.nonce = nonce;
            container.append(node);
        }
        // Adopt newly streamed tags into the same ownership/ordering model.
        for (const value of validate.entries())
            registry.retain(value)();
    };
    try {
        reconcile();
    }
    catch (error) {
        registry.dispose();
        throw error;
    }
    const observer = new view.MutationObserver(() => {
        if (!disposed)
            reconcile();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
    return { retain: value => registry.retain(value), inspect: () => registry.inspect(), dispose() {
            if (disposed)
                return;
            disposed = true;
            observer.disconnect();
            registry.dispose();
        } };
}
