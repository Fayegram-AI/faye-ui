'use client';
import { useCallback, useLayoutEffect, useRef, useState, type Ref, type RefCallback } from 'react';
import { useEnvironment } from '@fayegram-ai/provider/context';
type EarlyEdit = { node: HTMLInputElement | HTMLTextAreaElement; value: string; start: number | null; end: number | null; direction: 'forward' | 'backward' | 'none' | null };

/** Replay a real pre-hydration edit through the control's existing change handler.
 * React preserves the DOM value initially, but a composite's first store render can
 * otherwise replace it before the user's next keystroke. No selected value is inferred.
 */
export function useHydrationInputRef<T extends HTMLElement>(
    forwardedRef?: Ref<T>,
    textareaId?: string,
    onRecovered?: (node: HTMLInputElement | HTMLTextAreaElement, event: Event) => void,
): RefCallback<T> {
    const environment = useEnvironment();
    // React initializes textarea.value before attaching its ref (unlike inputs).
    // Read the uniquely identified server node before host reconciliation. This
    // snapshot has no DOM side effects and is discarded for a different node.
    const [earlyEdit] = useState<EarlyEdit | null>(() => {
        const document = environment.ownerDocument ?? (typeof window !== 'undefined' ? window.document : undefined);
        const node = textareaId ? document?.getElementById(textareaId) : null;
        const view = document?.defaultView;
        return view && node instanceof view.HTMLTextAreaElement && node.hasAttribute('data-faye-ui-textarea') && !node.disabled && !node.readOnly && node.value !== node.defaultValue
            ? { node, value: node.value, start: node.selectionStart, end: node.selectionEnd, direction: node.selectionDirection } : null;
    });
    const recovered = useRef(onRecovered);
    useLayoutEffect(() => { recovered.current = onRecovered; }, [onRecovered]);
    const first = useRef(true);
    const pending = useRef<EarlyEdit | null>(earlyEdit);
    const ref = useCallback((node: T | null) => {
        if (node && first.current) {
            first.current = false;
            if (pending.current && !pending.current.node.isSameNode(node)) pending.current = null;
            const view = node.ownerDocument.defaultView;
            if (view && (node instanceof view.HTMLInputElement || node instanceof view.HTMLTextAreaElement) && !node.disabled && !node.readOnly && node.value !== node.defaultValue) {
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
        const setter = view && Object.getOwnPropertyDescriptor(node instanceof view.HTMLTextAreaElement ? view.HTMLTextAreaElement.prototype : view.HTMLInputElement.prototype, 'value')?.set;
        if (!view || !setter) return;
        // Use the public DOM setter to distinguish the edit from React's initial value
        // tracking. The normal bubbling event updates the root/caller, including forms.
        node.value = node.defaultValue;
        setter.call(node, value);
        const event = new view.Event('input', { bubbles: true });
        node.dispatchEvent(event);
        // The composite's layout updates and React's controlled-value restoration
        // finish in this commit. Restore the captured range after those writes;
        // a caller that rejects the edit retains authority over the DOM value.
        view.queueMicrotask(() => {
            if (!node.isConnected || node.value !== value) return;
            if (start !== null && end !== null) node.setSelectionRange(start, end, direction ?? 'none');
            recovered.current?.(node, event);
        });
    }, []);
    return ref;
}
