'use client';
import { useEffect, useState, type HTMLAttributes } from 'react';
import { autoUpdate, computePosition, offset, flip, shift, type Placement, type Strategy, type ReferenceElement } from '@floating-ui/dom';
import { useComponentStyle } from '@fayegram-ai/provider/provider';
import { Portal } from './portal.js';
import './popper.css';
export interface PopperProps extends HTMLAttributes<HTMLDivElement> {
    open: boolean;
    anchor: ReferenceElement | null;
    placement?: Placement;
    strategy?: Strategy;
    distance?: number;
    collisionPadding?: number;
    portalled?: boolean;
    container?: HTMLElement | ShadowRoot;
    onPositionError?: (error: unknown) => void;
}
/** Positioning only: no implicit role, focus trap, dismissal, or modal semantics. */
export function Popper({ open, anchor, placement = 'bottom-start', strategy = 'fixed', distance = 6, collisionPadding = 8, portalled = true, container, onPositionError, style, className, children, ...props }: PopperProps) {
    const root = useComponentStyle('popper', 'root');
    const [floating, setFloating] = useState<HTMLDivElement | null>(null);
    const [position, setPosition] = useState<{
        x: number;
        y: number;
        placement: Placement;
        anchor: ReferenceElement;
        strategy: Strategy;
        element: HTMLElement;
        requestedPlacement: Placement;
        distance: number;
        collisionPadding: number;
    }>();
    if (![distance, collisionPadding].every(Number.isFinite) || collisionPadding < 0)
        throw new RangeError('Invalid Popper geometry');
    useEffect(() => {
        const node = floating;
        if (!open || !anchor || !node)
            return;
        let alive = true, revision = 0;
        const update = () => {
            const own = ++revision;
            void computePosition(anchor, node, { placement, strategy, middleware: [offset(distance), flip({ padding: collisionPadding }), shift({ padding: collisionPadding })] }).then(result => {
                if (![result.x, result.y].every(Number.isFinite))
                    throw new Error('Positioning returned non-finite coordinates');
                if (alive && own === revision)
                    setPosition({ x: result.x, y: result.y, placement: result.placement, anchor, strategy, element: node, requestedPlacement: placement, distance, collisionPadding });
            }).catch(error => {
                if (alive && own === revision) {
                    setPosition(undefined);
                    onPositionError?.(error);
                }
            });
        };
        const stop = autoUpdate(anchor, node, update);
        return () => { alive = false; stop(); };
    }, [open, anchor, floating, placement, strategy, distance, collisionPadding, onPositionError]);
    if (!open || !anchor)
        return null;
    const ready = position?.anchor === anchor && position.strategy === strategy && position.element === floating && position.requestedPlacement === placement && position.distance === distance && position.collisionPadding === collisionPadding;
    return <Portal disabled={!portalled} container={container}><div {...root.attributes} {...props} ref={setFloating} className={['faye-ui-popper', root.className, className].filter(Boolean).join(' ')} data-placement={position?.placement ?? placement} style={{ ...style, position: strategy, left: ready ? position.x : 0, top: ready ? position.y : 0, visibility: ready ? style?.visibility : 'hidden' }}>{children}</div></Portal>;
}
