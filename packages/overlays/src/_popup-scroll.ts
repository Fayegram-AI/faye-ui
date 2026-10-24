'use client';
import { useCallback, type Ref, type RefCallback } from 'react';

/** Contain vertical wheel handoff even in hosts that ignore CSS containment on floating RTL surfaces. */
function containWheel(event: WheelEvent, popup: HTMLElement) {
    if (event.defaultPrevented || event.ctrlKey || event.shiftKey || event.deltaX || !event.deltaY) return;
    const view = popup.ownerDocument.defaultView;
    if (!view || !(event.target instanceof view.Element)) return;
    // Native input/select wheel actions retain their own behavior.
    if (event.target.closest('input,select,[role=slider],[role=spinbutton]')) return;
    let element: Element | null = event.target;
    let scrollable = false;
    while (element && popup.contains(element)) {
        const range = element.scrollHeight - element.clientHeight;
        const style = view.getComputedStyle(element);
        if (/^(auto|scroll|overlay)$/.test(style.overflowY)) {
            const nestedBoundary = scrollable;
            scrollable = true;
            if (range > 1 && (event.deltaY > 0 ? element.scrollTop < range - 1 : element.scrollTop > 1)) {
                // Some hosts also lose handoff from an exhausted nested scroller. Normalize
                // pixel/line/page units and transfer only to an ancestor inside this popup.
                if (nestedBoundary) {
                    const unit = event.deltaMode === 1 ? parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2 : event.deltaMode === 2 ? element.clientHeight : 1;
                    element.scrollTop = Math.max(0, Math.min(range, element.scrollTop + event.deltaY * unit));
                    event.preventDefault();
                }
                return;
            }
            // Explicit inner containment wins over the popup's fallback handoff.
            if (style.overscrollBehaviorY === 'contain' || style.overscrollBehaviorY === 'none') {
                event.preventDefault();
                return;
            }
        }
        if (element === popup) break;
        element = element.parentElement;
    }
    if (scrollable) event.preventDefault();
}

/** The listener is owned by the rendered popup node, including render replacements and ref cleanup. */
export function usePopupScrollRef<T extends HTMLElement>(ref: Ref<T> | undefined): RefCallback<T> {
    return useCallback(node => {
        if (!node) { if (typeof ref === 'function') ref(null); else if (ref) ref.current = null; return; }
        const wheel = (event: WheelEvent) => containWheel(event, node);
        node.addEventListener('wheel', wheel, { passive: false });
        const cleanup = typeof ref === 'function' ? ref(node) : undefined;
        if (ref && typeof ref !== 'function') ref.current = node;
        return () => {
            node.removeEventListener('wheel', wheel);
            if (typeof cleanup === 'function') cleanup(); else if (typeof ref === 'function') ref(null); else if (ref) ref.current = null;
        };
    }, [ref]);
}
