'use client';
import { ScrollArea as Base } from '@base-ui/react/scroll-area';
import { styledPart } from '@fayegram-ai/provider/parts';
import { useEffect, useState, type ComponentProps } from 'react';
import type { InteractionOptions } from '@fayegram-ai/contracts/interaction';
import { useInteractionVisuals } from '@fayegram-ai/provider/provider';
import './scroll-area.css';
import { useScrollHandoffRef } from './_scroll-handoff.js';
export interface ScrollAreaRootProps extends ComponentProps<typeof Base.Root> {
    interaction?: InteractionOptions;
}
function Root({ interaction, style, ...props }: ScrollAreaRootProps) {
    const feedback = useInteractionVisuals(interaction);
    return <Base.Root {...props} {...feedback.attributes} style={typeof style === 'function' ? state => ({ ...feedback.style, ...style(state) }) : { ...feedback.style, ...style }}/>;
}
/** Visual drag state follows the primitive's capture, without replacing its scrolling engine. */
function Scrollbar({ onPointerDown, onPointerUp, onPointerCancel, onLostPointerCapture, ...props }: ComponentProps<typeof Base.Scrollbar>) {
    const [dragging, setDragging] = useState<{ element: HTMLElement; pointerId: number } | null>(null);
    useEffect(() => {
        if (!dragging) return;
        const { element, pointerId } = dragging, doc = element.ownerDocument, view = doc.defaultView;
        if (!view) return;
        const clear = () => setDragging(null);
        const finish = (event: PointerEvent) => { if (event.pointerId === pointerId) clear(); };
        const check = () => { if (!element.isConnected || !element.hasAttribute(props.orientation === 'horizontal' ? 'data-has-overflow-x' : 'data-has-overflow-y')) clear(); };
        const observer = new view.MutationObserver(check);
        observer.observe(element, { attributes: true, attributeFilter: ['data-has-overflow-x', 'data-has-overflow-y'] });
        doc.addEventListener('pointerup', finish, true); doc.addEventListener('pointercancel', finish, true); view?.addEventListener('blur', clear);
        return () => { observer.disconnect(); doc.removeEventListener('pointerup', finish, true); doc.removeEventListener('pointercancel', finish, true); view?.removeEventListener('blur', clear); };
    }, [dragging, props.orientation]);
    return <Base.Scrollbar {...props} data-faye-ui-scroll-dragging={!!dragging || undefined} onPointerDown={event => {
        onPointerDown?.(event);
        if (event.defaultPrevented || event.button !== 0 || event.currentTarget.closest('[inert],[aria-disabled=true],[data-disabled],[data-readonly],[aria-readonly=true]')) return;
        const element = event.currentTarget, pointerId = event.pointerId;
        // The primitive accepts or rejects the gesture after consumer handlers.
        queueMicrotask(() => {
            const thumb = element.querySelector<HTMLElement>('.faye-ui-scroll-area-thumb');
            if (element.isConnected && element.hasAttribute(props.orientation === 'horizontal' ? 'data-has-overflow-x' : 'data-has-overflow-y') && thumb?.hasPointerCapture(pointerId)) setDragging({ element, pointerId });
        });
    }} onPointerUp={event => { onPointerUp?.(event); setDragging(active => active?.pointerId === event.pointerId ? null : active); }} onPointerCancel={event => { onPointerCancel?.(event); setDragging(active => active?.pointerId === event.pointerId ? null : active); }} onLostPointerCapture={event => { onLostPointerCapture?.(event); setDragging(active => active?.pointerId === event.pointerId ? null : active); }}/>;
}
export interface ScrollAreaViewportProps extends ComponentProps<typeof Base.Viewport> {
    /** Allow page scrolling at the boundary by default; contain is opt-in for bounded panels. */
    scrollChaining?: 'auto' | 'contain';
}
function Viewport({ scrollChaining = 'auto', ref, ...props }: ScrollAreaViewportProps) { const scrollRef=useScrollHandoffRef(ref,!props.onWheel&&!props.onWheelCapture);return <Base.Viewport {...props} ref={scrollRef} data-scroll-chaining={scrollChaining}/>; }
export const ScrollArea = {
    Root: styledPart(Root, 'scroll-area', 'root'),
    Viewport: styledPart(Viewport, 'scroll-area', 'viewport'),
    Scrollbar: styledPart(Scrollbar, 'scroll-area', 'scrollbar', { keepMounted: true }),
    Thumb: styledPart(Base.Thumb, 'scroll-area', 'thumb'),
    Corner: styledPart(Base.Corner, 'scroll-area', 'corner'),
    Content: styledPart(Base.Content, 'scroll-area', 'content'),
} as const;
