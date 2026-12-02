/** Walk the rendered tree, including projected children and open shadow boundaries. */
export function focusParent(element: Element): Element | null {
    return element.assignedSlot ?? element.parentElement ?? (element.getRootNode() as ShadowRoot).host ?? null;
}

export function closestFocusAncestor(element: Element, selector: string): Element | null {
    for (let node: Element | null = element; node; node = focusParent(node)) {
        if (node.matches(selector)) return node;
    }
    return null;
}

/** Focus events between controls in the same shadow tree never reach the outer document.
 * Follow only the open trees containing focus, including mutations to their virtual targets. */
export function observeFocusTree(document: Document, focusIn: () => void, focusOut: () => void, changed: MutationCallback, reassigned: () => void) {
    const Observer = document.defaultView?.MutationObserver;
    const observer = Observer && new Observer(changed);
    const options = {
        subtree: true, childList: true, attributes: true,
        attributeFilter: ['data-faye-ui-focus', 'aria-activedescendant', 'aria-expanded', 'data-faye-ui-focus-part',
            'data-faye-ui-focus-target', 'data-faye-ui-focus-surface', 'data-faye-ui-focus-surface-action', 'hidden', 'inert', 'aria-hidden', 'id']
    };
    let shadows: ShadowRoot[] = [];
    function listen(tree: Document | ShadowRoot) {
        tree.addEventListener('focusin', focusIn, true);
        tree.addEventListener('focusout', focusOut, true);
        tree.addEventListener('slotchange', reassigned);
    }
    function unlisten(tree: Document | ShadowRoot) {
        tree.removeEventListener('focusin', focusIn, true);
        tree.removeEventListener('focusout', focusOut, true);
        tree.removeEventListener('slotchange', reassigned);
    }
    listen(document);
    observer?.observe(document.documentElement, options);
    return {
        hasShadows: () => shadows.length > 0,
        activeElement(settled = false) {
            let active = document.activeElement;
            while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
            if (!settled && (!active || active === document.body) && shadows.every(tree => tree.host.isConnected)) return active;
            // A slotted control remains the document's activeElement. Its rendered ancestors
            // can still own a scope and receive slot reassignment events within a shadow tree.
            const next: ShadowRoot[] = [];
            for (let node = active; node; node = focusParent(node)) {
                if (node.shadowRoot) next.push(node.shadowRoot);
            }
            if (next.length !== shadows.length || next.some((tree, i) => tree !== shadows[i])) {
                observer?.disconnect();
                observer?.observe(document.documentElement, options);
                shadows.forEach(unlisten);
                for (const tree of next) {
                    listen(tree);
                    observer?.observe(tree, options);
                }
                shadows = next;
            }
            return active;
        },
        dispose() {
            observer?.disconnect();
            shadows.forEach(unlisten);
            unlisten(document);
        }
    };
}

/** The ARIA option or proxy can be filtered by CSS without its ID changing. Watch only
 * candidate elements and their ancestry while the cue is active. Outlines do not resize them. */
export function observeFocusVisibility(document: Document, refresh: () => void) {
    const view = document.defaultView;
    const mutation = view?.MutationObserver && new view.MutationObserver(refresh);
    const resize = view?.ResizeObserver && new view.ResizeObserver(refresh);
    let ancestry = new Set<Element>();
    let candidates: Element[] = [];
    return (...targets: (Element | null)[]) => {
        const next = targets.filter((target): target is Element => !!target);
        if (!next.length && !candidates.length) return;
        const ancestors = new Set<Element>();
        for (const target of next) {
            for (let node: Element | null = target; node && !ancestors.has(node); node = focusParent(node)) ancestors.add(node);
        }
        if (ancestors.size !== ancestry.size || [...ancestors].some(node => !ancestry.has(node))) {
            mutation?.disconnect();
            for (const element of ancestors) mutation?.observe(element, { attributes: true, attributeFilter: ['class', 'style'] });
            ancestry = ancestors;
        }
        if (next.length !== candidates.length || next.some((target, i) => target !== candidates[i])) {
            resize?.disconnect();
            if (next.length) view?.addEventListener('resize', refresh);
            else view?.removeEventListener('resize', refresh);
            for (const element of next) resize?.observe(element);
            candidates = next;
        }
    };
}
