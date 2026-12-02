import { inputModality } from './_input-modality.js';
import { embeddingFrame, readFocus } from './_focus-host.js';
import { closestFocusAncestor, observeFocusTree, observeFocusVisibility } from './_focus-tree.js';

const marker = 'data-faye-ui-focus-ring';
// Independent bundles mounted in one document must share the marker and its lifetime.
const policyKey = Symbol.for('faye-ui.focus-policy.v1');
type PolicyDocument = Document & { [policyKey]?: ReturnType<typeof createPolicy> };

function available(target: Element | null, virtual = false): target is Element {
    // A visual proxy may intentionally be decorative (e.g. rating stars). A logical
    // active descendant must also participate in the accessibility tree.
    return !!target?.isConnected && (target.checkVisibility?.({ visibilityProperty: true }) ?? true)
        && !closestFocusAncestor(target, virtual ? '[hidden],[inert],[aria-hidden="true"]' : '[hidden],[inert]');
}

function visualTarget(active: Element, hovered: EventTarget | null, previous: Element | null, watch: ReturnType<typeof observeFocusVisibility>): Element {
    const tree = active.getRootNode() as Document | ShadowRoot;
    const id = active.getAttribute('aria-expanded') !== 'false' && active.getAttribute('aria-activedescendant');
    const option = id ? tree.getElementById(id) : null;
    const proxy = active.getAttribute('data-faye-ui-focus-target');
    const target = proxy ? tree.getElementById(proxy) : null;
    // A custom picker may advertise the option underneath the pointer as active.
    // Keep observing the previous keyboard option for as long as its cue is retained.
    const offered = available(option, true) ? option : null;
    const underPointer = offered && hovered && 'nodeType' in hovered && offered.contains(hovered as Node);
    const retained = underPointer && available(previous, true) ? previous : null;
    watch(option, target, retained);
    if (offered && !underPointer) return offered;
    if (retained) return retained;
    if (active.hasAttribute('data-faye-ui-focus-surface-action')) return closestFocusAncestor(active, '[data-faye-ui-focus-surface]') ?? active;
    if (available(target)) return target;
    if (active.matches('input,textarea')) return closestFocusAncestor(active, '[data-faye-ui-focus-part]') ?? active;
    return active;
}

/** One marker per document. The host owns preference; DOM and virtual focus select the target. */
function createPolicy(document: PolicyDocument) {
    const root = document.documentElement;
    const frame = embeddingFrame(document);
    const view = document.defaultView;
    const modality = inputModality(document);
    const queries = ['(prefers-contrast: more)', '(forced-colors: active)'].map(query => {
        try { return view?.matchMedia?.(query); } catch { return undefined; }
    });
    let users = 0;
    let marked: Element | null = null;
    let source: Element | null = null;
    let tree: ReturnType<typeof observeFocusTree> | undefined;
    let releaseModality: (() => void) | undefined;
    let hovered: EventTarget | null = null;
    let windowBlurred = false;
    let initialFocus: Element | null = null;
    let settleTimer: number | undefined;

    const watch = observeFocusVisibility(document, refresh);
    function mark(target: Element | null) {
        if (!target) watch();
        if (marked === target) return;
        marked?.removeAttribute(marker);
        marked = target;
        marked?.setAttribute(marker, '');
    }

    function own(active: Element | null) {
        if (source === active) return;
        source?.removeAttribute('data-faye-ui-focus-source');
        source = active;
        source?.setAttribute('data-faye-ui-focus-source', '');
        mark(null);
    }

    function refresh() {
        const active = tree?.activeElement();
        if (!active || active === document.body || active === root || active.localName === 'iframe') return own(null);
        const preference = (frame && readFocus(frame.ownerDocument.documentElement, frame)) ?? readFocus(root, active);
        own(preference ? active : null);
        if (!preference || windowBlurred || (preference !== 'always' && !queries.some(media => media?.matches)
            && modality.getSnapshot() !== 'keyboard' && active !== initialFocus)) return mark(null);
        mark(visualTarget(active, hovered, marked, watch));
    }

    const hover = (event: Event) => { hovered = event.composedPath()[0] ?? null; };
    const intentionalInput = (event: Event) => {
        const clearInitial = initialFocus !== null && event.type === 'pointerdown';
        const reconcile = hovered !== null || clearInitial;
        hovered = null;
        if (clearInitial) initialFocus = null;
        if (reconcile) refresh();
    };
    const focusIn = () => { windowBlurred = false; refresh(); };
    const focusOut = () => {
        initialFocus = null;
        hovered = null;
        own(null);
        // Native focus can be on body between focusout and focusin, even across microtasks.
        // Keep listening inside the old shadow tree through that handoff.
        if (tree?.hasShadows() && settleTimer === undefined) settleTimer = view?.setTimeout(() => {
            settleTimer = undefined;
            tree?.activeElement(true);
        }, 0);
    };
    const blur = () => { windowBlurred = true; mark(null); };
    return {
        refresh,
        acquire() {
            if (users++ === 0) {
                // Order matters when pointer input clears a keyboard-only cue synchronously.
                document.addEventListener('pointerover', hover, true);
                document.addEventListener('pointermove', hover, true);
                document.addEventListener('pointerdown', intentionalInput, true);
                document.addEventListener('keydown', intentionalInput, true);
                releaseModality = modality.subscribe(refresh);
                tree = observeFocusTree(document, focusIn, focusOut, records => {
                    // Options and proxies can mount after their ID was assigned to the control.
                    if (records.some(record => record.type === 'attributes') || source && (!source.isConnected
                        || source.hasAttribute('aria-activedescendant') || source.hasAttribute('data-faye-ui-focus-target'))
                        || marked && !marked.isConnected) refresh();
                }, refresh);
                view?.addEventListener('blur', blur);
                view?.addEventListener('focus', focusIn);
                for (const media of queries) media?.addEventListener?.('change', refresh);
                // Preserve a visible keyboard cue acquired before this document hydrated.
                const focused = tree.activeElement();
                if (focused?.matches(':focus-visible') && modality.getSnapshot() === 'unknown' && view) {
                    const style = view.getComputedStyle(focused);
                    if (style.outlineStyle && style.outlineStyle !== 'none' && style.outlineWidth !== '0px') initialFocus = focused;
                }
                root.setAttribute('data-faye-ui-focus-managed', '');
                refresh();
            }
            return () => {
                if (--users) return;
                root.removeAttribute('data-faye-ui-focus-managed');
                own(null);
                view?.clearTimeout(settleTimer);
                tree?.dispose();
                tree = undefined;
                releaseModality?.();
                document.removeEventListener('pointerover', hover, true);
                document.removeEventListener('pointermove', hover, true);
                document.removeEventListener('pointerdown', intentionalInput, true);
                document.removeEventListener('keydown', intentionalInput, true);
                view?.removeEventListener('blur', blur);
                view?.removeEventListener('focus', focusIn);
                for (const media of queries) media?.removeEventListener?.('change', refresh);
                delete document[policyKey];
            };
        }
    };
}

export function connectFocusPolicy(document: PolicyDocument) {
    const policy = document[policyKey] ??= createPolicy(document);
    return policy.acquire();
}
export function refreshFocusPolicy(document: PolicyDocument) { document[policyKey]?.refresh(); }
