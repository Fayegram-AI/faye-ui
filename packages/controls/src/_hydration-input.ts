'use client';
import { useCallback, useLayoutEffect, useRef, type Ref, type RefCallback } from 'react';

/** Replay a real pre-hydration edit through the control's existing change handler.
 * React preserves the DOM value initially, but a composite's first store render can
 * otherwise replace it before the user's next keystroke. No selected value is inferred.
 */
export function useHydrationInputRef<T extends HTMLElement>(forwardedRef?: Ref<T>): RefCallback<T> {
    const first = useRef(true);
    const pending = useRef<{ node: HTMLInputElement; value: string; start: number | null; end: number | null; direction: 'forward' | 'backward' | 'none' | null } | null>(null);
    const ref = useCallback((node: T | null) => {
        if (node && first.current) {
            first.current = false;
            const view = node.ownerDocument.defaultView;
            if (view && node instanceof view.HTMLInputElement && !node.disabled && !node.readOnly && node.value !== node.defaultValue) {
                pending.current = { node, value: node.value, start: node.selectionStart, end: node.selectionEnd, direction: node.selectionDirection };
            }
        }
        if (typeof forwardedRef === 'function') return forwardedRef(node);
        if (forwardedRef) forwardedRef.current = node;
    }, [forwardedRef]);
    useLayoutEffect(() => {
        const edit = pending.current;
        pending.current = null;
        if (!edit || !edit.node.isConnected) return;
        const { node, value, start, end, direction } = edit;
        const view = node.ownerDocument.defaultView;
        const setter = view && Object.getOwnPropertyDescriptor(view.HTMLInputElement.prototype, 'value')?.set;
        if (!view || !setter) return;
        // Use the public DOM setter to distinguish the edit from React's initial value
        // tracking. The normal bubbling event updates the root/caller, including forms.
        node.value = node.defaultValue;
        setter.call(node, value);
        node.dispatchEvent(new view.Event('input', { bubbles: true }));
        // The composite's layout updates and React's controlled-value restoration
        // finish in this commit. Restore the captured range after those writes;
        // a caller that rejects the edit retains authority over the DOM value.
        view.queueMicrotask(() => {
            if (node.isConnected && node.value === value && start !== null && end !== null) node.setSelectionRange(start, end, direction ?? 'none');
        });
    }, []);
    return ref;
}
