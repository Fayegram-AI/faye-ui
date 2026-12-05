'use client';
import { useCallback, useEffect, useRef, type ComponentProps } from 'react';
import { Combobox as Base } from '@base-ui/react/combobox';

/** A touch tap commits through click; mouse dragging retains Base UI's mouseup path. */
export function PickerItem({ onPointerDownCapture, onPointerCancel, onMouseUp, onClick, ...props }: ComponentProps<typeof Base.Item>) {
    const touch = useRef<{ id: number; dispose: () => void } | null>(null);
    const release = useCallback(() => {
        const current = touch.current;
        touch.current = null;
        current?.dispose();
    }, []);
    useEffect(() => release, [release]);
    return <Base.Item {...props} onPointerDownCapture={event => {
        onPointerDownCapture?.(event);
        if (event.isPrimary) {
            release();
            if (event.pointerType === 'touch') {
                const document = event.currentTarget.ownerDocument, view = document.defaultView;
                // A touch may produce no click. The next primary gesture can start
                // outside this item; it must restore ordinary mouse drag selection.
                const nextPointer = (next: PointerEvent) => { if (next.isPrimary) release(); };
                document.addEventListener('pointerdown', nextPointer, true);
                view?.addEventListener('blur', release);
                touch.current = { id: event.pointerId, dispose: () => {
                    document.removeEventListener('pointerdown', nextPointer, true);
                    view?.removeEventListener('blur', release);
                } };
            }
        }
        // Canceling touch pointerdown suppresses WebKit's compatibility click. Its
        // subsequent mousedown already preserves input focus in the upstream item.
        if (touch.current?.id === event.pointerId && !event.defaultPrevented && !event.baseUIHandlerPrevented) event.preventBaseUIHandler();
    }} onPointerCancel={event => {
        if (touch.current?.id === event.pointerId) release();
        onPointerCancel?.(event);
    }} onMouseUp={event => {
        onMouseUp?.(event);
        // Without the upstream pointerdown bookkeeping, a compatibility mouseup
        // could be mistaken for drag selection and commit again before click.
        if (touch.current !== null) event.preventBaseUIHandler();
    }} onClick={event => {
        // Virtual activation is independent of an outstanding physical touch.
        if (event.detail > 0) release();
        onClick?.(event);
    }}/>;
}
