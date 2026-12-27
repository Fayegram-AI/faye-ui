'use client';
/** Shared open state, editing semantics and focus ownership for editable pickers. */
import { Combobox as Base } from '@base-ui/react/combobox';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ComponentProps } from 'react';
import { flushSync } from 'react-dom';
import { useHydrationInputRef } from './_hydration-input.js';
import { useNodeRef } from './_node-ref.js';
import { observeOpeningPress } from './_picker-item.js';

type Change = Base.Root.ChangeEventDetails;
type Escape = Change & { reason: 'escape-key' };
type ChangeSource = { reason: 'escape-key'; event: KeyboardEvent }
    | { reason: 'input-change'; event: Event }
    | { reason: 'focus-out'; event: FocusEvent | KeyboardEvent };
type RootOptions = Pick<Base.Root.Props<unknown>, 'open' | 'defaultOpen' | 'onOpenChange' | 'inline' | 'readOnly' | 'disabled'>;
export interface PickerOptions {
    /** Request suggestions after recovering an accepted edit in a focused input. Defaults to false. */
    openOnHydratedEdit?: boolean;
}

/** Events originating at this boundary use the same cancellation and propagation
 * contract as selection, outside press and navigation events from the parts. */
function changeDetails(source: { reason: 'escape-key'; event: KeyboardEvent }): Escape;
function changeDetails(source: ChangeSource): Change;
function changeDetails(source: ChangeSource): Change {
    let canceled = false, propagate = false;
    return {
        ...source,
        trigger: undefined,
        cancel() { canceled = true; },
        allowPropagation() { propagate = true; },
        get isCanceled() { return canceled; },
        get isPropagationAllowed() { return propagate; },
    };
}

type Activation =
    | ReturnType<typeof triggerActivation>
    | { type: 'dismiss'; details: Escape | null };
type EscapeClosed = (details: Escape) => boolean;
type KeyDown = Parameters<NonNullable<Base.Input.Props['onKeyDown']>>[0];

function plainEscape(event: KeyboardEvent) {
    return !(event.isComposing || event.keyCode === 229 || event.repeat ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey);
}

type Exit = { canceled?: boolean; origin?: HTMLElement };

/** An outside press may reach the root through both dismissal and focus
 * handling. Associate the native events before either handler can run. The
 * next press always starts a separate decision, even on the same element. */
function observeExits(input: HTMLInputElement, exits: WeakMap<Event, Exit>) {
    const document = input.ownerDocument;
    const controller = new (document.defaultView?.AbortController ?? AbortController)();
    const options = { capture: true, signal: controller.signal };
    let press: { path: WeakSet<EventTarget>; exit: Exit; down: MouseEvent } | undefined;
    const reset = () => { press = undefined; };
    const focusout = (event: Event) => {
        if (exits.has(event)) return;
        const target = (event as FocusEvent).relatedTarget;
        // A press can cause one focus transfer. A canceled default action
        // causes none. Releasing outside the window need not generate a click.
        const exit: Exit = press && !press.exit.origin && !press.down.defaultPrevented &&
            target && press.path.has(target) ? press.exit : {};
        // Shadow trees can clear the event target after dispatch. Capture the
        // origin while the event path is still available to the root.
        exit.origin = event.composedPath()[0] as HTMLElement;
        exits.set(event, exit);
    };
    document.addEventListener('pointerdown', event => {
        press = { path: new WeakSet(event.composedPath()), exit: {}, down: event };
        exits.set(event, press.exit);
    }, options);
    document.addEventListener('mousedown', event => {
        if (!press || !event.target || !press.path.has(event.target)) return;
        press.down = event;
        exits.set(event, press.exit);
    }, options);
    document.addEventListener('click', event => {
        if (press && event.detail && event.target && press.path.has(event.target)) exits.set(event, press.exit);
        reset();
    }, options);
    document.addEventListener('pointercancel', reset, options);
    document.addEventListener('keydown', reset, options);
    // Focus changes wholly inside a shadow root do not reach the document.
    for (const root of new Set([document, input.getRootNode()])) root.addEventListener('focusout', focusout, options);
    return () => controller.abort();
}

/** The document exposes only the host when both controls are inside a shadow root. */
function focusedControl(input: HTMLInputElement) {
    const root = input.getRootNode() as Document | ShadowRoot;
    return root.activeElement ?? input.ownerDocument.activeElement;
}

function triggerActivation(input: HTMLInputElement, details: Change) {
    const { event, trigger } = details;
    const active = focusedControl(input);
    const direct = event.type === 'keydown' || event.type === 'keyup' ||
        (event.type === 'click' && 'detail' in event && event.detail === 0);
    // Mouse presses already focus the field. A touch press may leave the
    // trigger focused. Keep that gesture away from the text editor.
    const touch = event.type === 'mousedown' && active === trigger;
    return { type: 'focus', input, active, destination: direct ? 'input' : touch ? 'popup' : null } as const;
}

/** A focus move can precede the popup's focus handlers. Cover only the interval
 * from the open request to its destination, including a scheduled initialFocus. */
function observeOpening(
    { active, input }: ReturnType<typeof triggerActivation>,
    trigger: Change['trigger'],
    finish: () => void,
    onExit: (event: FocusEvent, current: Element | null, scheduled: boolean) => void,
) {
    const document = input.ownerDocument;
    const sources = new Set<Element>([input]);
    if (trigger) sources.add(trigger);
    if (active && active !== document.body) sources.add(active);
    const controller = new (document.defaultView?.AbortController ?? AbortController)();
    const { signal } = controller;
    let moved: FocusEvent | undefined;
    let ready = false;
    let panel: HTMLDivElement | null = null;

    function check(event: FocusEvent, current: Element | null) {
        if (panel && current && (current === input || panel.contains(current))) return finish();
        if (current && sources.has(current)) return;
        if (!panel) return onExit(event, current, false);
        // Finish dispatch first, then close before the scheduled focus move
        // can reclaim the field, even when the event stays in a shadow tree.
        queueMicrotask(() => {
            if (!signal.aborted) flushSync(() => onExit(event, current, true));
        });
    }
    function track(native: Event) {
        const event = native as FocusEvent;
        if (!ready) {
            moved = event;
            return;
        }
        const next = event.relatedTarget;
        const to = next && 'nodeType' in next && next.nodeType === Node.ELEMENT_NODE ? next as Element : null;
        check(event, event.type === 'focusin' ? focusedControl(input) : to);
    }
    for (const node of sources) node.addEventListener('focusout', track, { capture: true, signal });
    // A scripted click can start on body, which never dispatches focusout.
    if (!active || active === document.body) document.addEventListener('focusin', track, { capture: true, signal });
    return {
        stop: () => controller.abort(),
        accept() {
            ready = true;
            if (moved) check(moved, focusedControl(input));
        },
        expect(popup: HTMLDivElement | null) { panel = popup; },
    };
}

/** Opening, dismissal and hydration all consult the same logical open state.
 * Mounting can outlive a close while the popup finishes its exit animation. */
export function usePickerBehavior(options: PickerOptions & RootOptions) {
    const { open: controlled, defaultOpen, onOpenChange, inline, disabled, readOnly, openOnHydratedEdit } = options;
    const [internal, setInternal] = useState(defaultOpen ?? false);
    const open = controlled ?? internal;
    const external = useRef<HTMLInputElement | null>(null);
    const [insidePopup, setInsidePopup] = useState(false);
    const [activation, setActivation] = useState<Activation | null>(null);
    // A controlled owner can decline a request. Keep the gesture only if the
    // rendered popup state agrees, so a later unrelated change cannot replay it.
    const dismissed = activation?.type === 'dismiss';
    const dismissal = dismissed ? activation.details : null;
    if ((dismissed && open) || (activation?.type === 'focus' && !open)) setActivation(null);
    // The first closed render releases temporary inline completion. Keep only
    // the fact of dismissal through exit, not the key event or its DOM target.
    useEffect(() => {
        if (dismissal) setActivation(current => current === activation ? { type: 'dismiss', details: null } : current);
    }, [activation, dismissal]);
    const register = useCallback((input: HTMLInputElement | null, inside: boolean) => {
        external.current = inside ? null : input;
        if (input) setInsidePopup(inside);
    }, []);

    const pending = useRef<ReturnType<typeof observeOpening> | null>(null);
    const endPress = useRef<(() => void) | null>(null);
    const [exits] = useState(() => new WeakMap<Event, Exit>());
    const observe = open && !inline && !!onOpenChange;
    useLayoutEffect(() => {
        if (observe && external.current) return observeExits(external.current, exits);
    }, [observe, exits, insidePopup]);
    function stopObserving() {
        pending.current?.stop();
        pending.current = null;
    }
    function releaseOpening() {
        stopObserving();
        endPress.current?.();
        endPress.current = null;
    }
    useLayoutEffect(() => releaseOpening, []);
    useLayoutEffect(() => {
        if (!open) releaseOpening();
    });

    function request(next: boolean, details: Change, restoreFocus?: HTMLElement) {
        // Popup actions and the touch panel can dismiss without a key event
        // on the editor. Apply the same keyboard policy at the state owner.
        if (details.reason === 'escape-key' && !plainEscape(details.event)) {
            details.cancel();
            return;
        }
        stopObserving();
        const input = external.current;
        const transfer = next && input && !inline && details.reason === 'trigger-press'
            ? triggerActivation(input, details) : null;
        if (transfer && onOpenChange) {
            const finish = () => {
                stopObserving();
                setActivation(null);
            };
            pending.current = observeOpening(transfer, details.trigger, finish, (event, active, scheduled) => {
                const exit = changeDetails({ reason: 'focus-out', event });
                request(false, exit);
                if (exit.isCanceled) {
                    // Keep a scheduled destination. Otherwise resume the original transfer.
                    if (scheduled) finish();
                    else setActivation({ ...transfer, active, destination: transfer.destination ?? 'input' });
                } else details.cancel();
            });
        }
        const exit = !next && (details.reason === 'outside-press' || details.reason === 'focus-out' ||
            details.reason === 'escape-key')
            ? exits.get(details.event) ?? {} : null;
        try {
            if (exit?.canceled === false) return;
            if (exit?.canceled) details.cancel();
            else {
                onOpenChange?.(next, details);
                if (exit) {
                    exit.canceled = details.isCanceled;
                    exits.set(details.event, exit);
                }
            }
        } catch (error) {
            stopObserving();
            throw error;
        }
        if (details.isCanceled) {
            stopObserving();
            // Keeping an open list must not leave the next field focused while
            // it is hidden from assistive technology.
            if (open && !inline && input && details.reason === 'focus-out') {
                const previous = exit?.origin ?? (details.event.target as HTMLElement | null);
                const target = previous?.isConnected && typeof previous.focus === 'function' ? previous : input;
                (restoreFocus ?? target).focus({ preventScroll: true });
            }
            return;
        }
        if (next && details.event.type === 'mousedown') {
            endPress.current?.();
            endPress.current = observeOpeningPress(details.event as MouseEvent);
        }
        setActivation(!next && input && !inline && details.reason === 'escape-key'
            ? { type: 'dismiss', details: readOnly || input.readOnly ? null : details } : transfer);
        if (controlled === undefined) setInternal(next);
        pending.current?.accept();
    }

    function focusOnOpen(target: boolean | HTMLElement | null | void, popup: HTMLDivElement | null) {
        if (!open || activation?.type !== 'focus') return;
        if (target === true || target === null) {
            if (pending.current) pending.current.expect(popup);
            else setActivation(null);
            return;
        }
        stopObserving();
        setActivation(null);
        const { input, active, destination } = activation;
        if (input !== external.current || !input.isConnected || input.disabled) return;
        // Resolve an explicit element once. If it cannot receive focus (for
        // example, a disabled action), keep the normal opening destination.
        const current = focusedControl(input);
        if (target && (current === active || current === input)) target.focus({ preventScroll: true });
        if (destination && active !== input && focusedControl(input) === active) {
            (destination === 'input' ? input : popup)?.focus({ preventScroll: true });
        }
        return true;
    }

    function recovered(node: HTMLInputElement | HTMLTextAreaElement, event: Event) {
        if (!openOnHydratedEdit || inline || open || readOnly || disabled || node !== external.current ||
            node.readOnly || node.disabled || !node.value.trim() || !node.matches(':focus')) return;
        request(true, changeDetails({ reason: 'input-change', event }));
    }

    // A second dismissal listener can see the same native key after a
    // consumer handled it. Keep this decision local to the current picker.
    function guardEscape(event: KeyboardEvent) {
        exits.set(event, { canceled: true });
    }

    function escape(event: KeyDown, inside: boolean, composing: boolean, escapeClosed: EscapeClosed) {
        if (event.key !== 'Escape') return;
        if (event.baseUIHandlerPrevented) return guardEscape(event.nativeEvent);
        event.preventBaseUIHandler();
        if (composing || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) {
            event.stopPropagation();
            return;
        }
        // Search inputs have a native Escape-to-clear action independent of
        // popup dismissal. Suppress it even when a held key starts repeating.
        const prevented = event.defaultPrevented;
        if (event.currentTarget.type === 'search') event.preventDefault();
        if (prevented || !plainEscape(event.nativeEvent)) {
            event.stopPropagation();
            return;
        }
        if (inline || disabled || event.currentTarget.disabled) return;
        const details = changeDetails({ reason: 'escape-key', event: event.nativeEvent });
        const editable = !inside && !readOnly && !event.currentTarget.readOnly;
        if (open) {
            request(false, details);
        } else if (!editable || !escapeClosed(details)) {
            return;
        }
        if (!details.isCanceled) event.preventDefault();
        if (!details.isPropagationAllowed) event.stopPropagation();
    }

    return {
        root: { open, onOpenChange: request }, insidePopup, dismissed, dismissal,
        context: (escapeClosed: EscapeClosed) => ({
            readOnly, open, dismissed, external, register, recovered, focusOnOpen, guardEscape,
            leavePopup: (event: FocusEvent | KeyboardEvent, focus: HTMLElement) => {
                if (!open || inline) return true;
                const exit = changeDetails({ reason: 'focus-out', event });
                request(false, exit, focus);
                return !exit.isCanceled;
            },
            opening: activation?.type === 'focus',
            focusPopup: activation?.type === 'focus' && activation.destination === 'popup',
            escape: (event: KeyDown, inside: boolean, composing: boolean) => escape(event, inside, composing, escapeClosed),
        }),
    };
}

type Picker = ReturnType<ReturnType<typeof usePickerBehavior>['context']>;
export const PickerContext = createContext<Picker | null>(null);
const InsidePopup = createContext<Picker | null>(null);

export function PickerInput({ onKeyDown, onCompositionStart, onCompositionEnd, ref, ...props }: ComponentProps<typeof Base.Input>) {
    const picker = useContext(PickerContext);
    const inside = useContext(InsidePopup) === picker;
    // Some keyboards do not mark Escape itself as composing.
    const composing = useRef(false);
    const register = picker?.register;
    const track = useCallback((input: HTMLInputElement | null) => register?.(input, inside), [register, inside]);
    const inputRef = useHydrationInputRef(useNodeRef(ref, track), undefined, picker?.recovered);
    return <Base.Input {...props} ref={inputRef}
        onCompositionStart={event => { composing.current = true; onCompositionStart?.(event); }}
        onCompositionEnd={event => { composing.current = false; onCompositionEnd?.(event); }}
        onKeyDown={event => {
            onKeyDown?.(event);
            picker?.escape(event, inside, composing.current);
        }}/>;
}

function isNamedRadio(element: HTMLElement): element is HTMLInputElement {
    return element.matches('input[type="radio"][name]:not([name=""])');
}

/** A focusable descendant is not necessarily another sequential stop. Leave
 * the actual movement inside the panel to the browser. */
function isTabStop(node: HTMLElement, from: HTMLElement) {
    if (node.tabIndex < 0) {
        // Editing hosts usually report -1 even when they participate in Tab
        // order. An explicit negative index still removes them from it.
        if (node.hasAttribute('tabindex') || !node.isContentEditable || node.parentElement?.isContentEditable) return false;
    }
    // Positive indices precede the ordinary document sequence.
    if (node.tabIndex > 0 && from.tabIndex <= 0) return false;
    if (node.matches(':disabled') || node.closest('[inert]') || !node.getClientRects().length ||
        getComputedStyle(node).visibility !== 'visible') return false;
    if (!isNamedRadio(node) || node.checked) return true;
    // :indeterminate means this radio group has no selection. In that case
    // it still has an entry point, but its siblings are not extra Tab stops.
    if (isNamedRadio(from) && from.name === node.name && from.form === node.form) return false;
    return node.matches(':indeterminate');
}

/** Keep native Tab order between actions. At either edge, Tab must start
 * from the field, even when its popup is portalled to the end of the page. */
function hasNextAction(panel: HTMLDivElement, from: HTMLElement, backward: boolean) {
    if (from === panel) return false;
    const walker = panel.ownerDocument.createTreeWalker(panel, NodeFilter.SHOW_ELEMENT);
    walker.currentNode = from;
    const next = () => (backward ? walker.previousNode() : walker.nextNode()) as HTMLElement | null;
    for (let node = next(); node && node !== panel; node = next()) {
        if (isTabStop(node, from)) return true;
    }
    return false;
}

type PopupProps = ComponentProps<typeof Base.Popup>;
export function PickerPopup({ initialFocus, ref, onKeyDown, onFocusCapture, onBlur, ...props }: PopupProps) {
    const picker = useContext(PickerContext);
    const popup = useRef<HTMLDivElement>(null);
    const popupRef = useNodeRef(ref, useCallback(node => { popup.current = node; }, []));
    const [applied, setApplied] = useState(false);
    const leaving = useRef<FocusEvent | null>(null);
    useLayoutEffect(() => {
        if (!picker?.open) leaving.current = null;
    }, [picker?.open]);
    if (applied && !picker?.open) setApplied(false);
    const automatic = !initialFocus && !picker?.focusPopup;
    useLayoutEffect(() => {
        if (automatic) picker?.focusOnOpen(false, popup.current);
    }, [automatic, picker]);

    // Initial focus selects a destination once. Keeping a target installed for
    // the lifetime of an external-input popup also traps focus in the popup and
    // hides the input itself. Return to editable-field navigation after resolving
    // the target. A popup with its own input retains its dialog focus behavior.
    let focus = initialFocus;
    // Re-arming initial focus during exit can put the popup's keyboard
    // guards back between adjacent form fields.
    if (picker?.open === false) focus = false;
    else if (applied) focus = picker?.opening ?? false;
    else if (picker && !automatic) focus = interaction => {
        const target = typeof initialFocus === 'function' ? initialFocus(interaction)
            : typeof initialFocus === 'object' ? initialFocus.current : initialFocus;
        if (picker.external.current) {
            setApplied(true);
            if (picker.focusOnOpen(target, popup.current)) return false;
        }
        return target;
    };
    const handleKeyDown: PopupProps['onKeyDown'] = event => {
        onKeyDown?.(event);
        if (event.key === 'Escape' && (event.defaultPrevented || event.baseUIHandlerPrevented)) {
            picker?.guardEscape(event.nativeEvent);
            return;
        }
        const input = picker?.external.current;
        if (!input || event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey ||
            event.defaultPrevented || event.baseUIHandlerPrevented) return;
        const target = event.target as HTMLElement;
        if (!event.currentTarget.contains(target) || hasNextAction(event.currentTarget, target, event.shiftKey)) return;
        // The browser can perform Tab before a batched close commits.
        // An adjacent portal must already be inert at that point.
        flushSync(() => {
            if (picker.leavePopup(event.nativeEvent, target)) input.focus({ preventScroll: true });
            else event.preventDefault();
        });
    };
    const handleBlur: PopupProps['onBlur'] = event => {
        onBlur?.(event);
        const { target, relatedTarget, nativeEvent } = event;
        const input = picker?.external.current;
        if (!input || !relatedTarget || relatedTarget === input || event.currentTarget.contains(relatedTarget) ||
            event.defaultPrevented || event.baseUIHandlerPrevented) return;
        // A child portal can receive focus outside the panel's DOM tree.
        // Wait for its React focus event before treating this as an exit.
        leaving.current = nativeEvent;
        queueMicrotask(() => {
            if (leaving.current !== nativeEvent || !popup.current) return;
            leaving.current = null;
            if (focusedControl(input) !== input) picker.leavePopup(nativeEvent, target as HTMLElement);
        });
    };
    // Keyboard dismissal returns from a touch-opened panel to the editor.
    // A tap on an option should not summon the on-screen keyboard.
    const finalFocus = props.finalFocus ?? (initialFocus || picker?.dismissed ? true : undefined);
    return <InsidePopup value={picker}>
        <Base.Popup {...props} ref={popupRef} inert={picker?.open === false || props.inert}
            initialFocus={focus} finalFocus={finalFocus} onKeyDown={handleKeyDown} onBlur={handleBlur}
            onFocusCapture={event => {
                leaving.current = null;
                onFocusCapture?.(event);
            }}/>
    </InsidePopup>;
}

export function PickerClear(props: ComponentProps<typeof Base.Clear>) {
    const picker = useContext(PickerContext);
    return <Base.Clear {...props} disabled={picker?.readOnly || props.disabled}/>;
}
