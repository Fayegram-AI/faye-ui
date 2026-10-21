/** Adds the existing focus cue only for explicit always mode. Native focus-visible remains authoritative. */
const documents = new WeakMap<Document, { refresh(): void; acquire(): () => void }>();
const marker = 'data-faye-ui-focus-ring';

function policy(document: Document) {
    let users = 0, marked: Element | null = null, previous: string | null = null;
    let observer: MutationObserver | undefined;
    const releaseMarker = () => {
        if (marked?.getAttribute(marker) === '') {
            if (previous === null) marked.removeAttribute(marker);
            else marked.setAttribute(marker, previous);
        }
        marked = null;
    };
    const refresh = () => {
        let active = document.activeElement;
        while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
        let scope: Element | null = active;
        while (scope && !scope.hasAttribute('data-faye-ui-focus')) {
            scope = scope.parentElement ?? (scope.getRootNode() as ShadowRoot).host ?? null;
        }
        const target = scope?.getAttribute('data-faye-ui-focus') === 'always' && active !== document.body && active !== document.documentElement ? active : null;
        if (target === marked) return;
        releaseMarker();
        if (target) { marked = target; previous = target.getAttribute(marker); target.setAttribute(marker, ''); }
    };
    return {
        refresh,
        acquire() {
            if (users++ === 0) {
                document.addEventListener('focusin', refresh, true);
                document.addEventListener('focusout', releaseMarker, true);
                const Observer = document.defaultView?.MutationObserver;
                if (Observer) { observer = new Observer(refresh); observer.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-faye-ui-focus'] }); }
            }
            refresh();
            return () => {
                if (--users !== 0) return;
                document.removeEventListener('focusin', refresh, true);
                document.removeEventListener('focusout', releaseMarker, true);
                observer?.disconnect(); observer = undefined;
                releaseMarker();
            };
        },
    };
}

export function connectFocusPolicy(document: Document) {
    let entry = documents.get(document);
    if (!entry) { entry = policy(document); documents.set(document, entry); }
    return entry.acquire();
}
export function refreshFocusPolicy(document: Document) { documents.get(document)?.refresh(); }
