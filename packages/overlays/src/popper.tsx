'use client';
import { useEffect, useMemo, useRef, useState, type ComponentProps, type HTMLAttributes } from 'react';
import { Tooltip as Base } from '@base-ui/react/tooltip';
import { useThemedPortalProps, type PortalContainer } from '@fayegram-ai/provider/provider';
import { useComponentStyle, useConfiguredProps } from '@fayegram-ai/provider/context';
import { scopePositioner } from '@fayegram-ai/provider/parts';
import { popperGeometry } from './_popper-geometry.js';
import './popper.css';
type Side = 'top' | 'right' | 'bottom' | 'left';
type Placement = Side | `${Side}-${'start' | 'end'}`;
type Strategy = 'fixed' | 'absolute';
type VirtualAnchor = Exclude<Extract<NonNullable<ComponentProps<typeof Base.Positioner>['anchor']>, { getBoundingClientRect: unknown }>, Element>;
type ReferenceElement = Element | VirtualAnchor;
export interface PopperProps extends HTMLAttributes<HTMLDivElement> {
    open: boolean;
    anchor: ReferenceElement | null;
    placement?: Placement;
    strategy?: Strategy;
    distance?: number;
    collisionPadding?: number;
    portalled?: boolean;
    /** Omit to inherit the default destination. Pass null to wait for a host. */
    container?: PortalContainer;
    onPositionError?: (error: unknown) => void;
}
const Positioner = /* @__PURE__ */ scopePositioner(Base.Positioner);
function PositionerPortal(props: ComponentProps<typeof Base.Portal>) {
    return <Base.Portal {...useThemedPortalProps(props)} render={<span style={{ display: 'contents' }}/>}/>;
}

/** Positioning only: no implicit role, focus trap, dismissal, or modal semantics. */
export function Popper(input: PopperProps) {
    const { open, anchor, placement = 'bottom-start', strategy = 'fixed', distance = 6, collisionPadding = 8, portalled = true, container, onPositionError, style, className, children, ...props } = useConfiguredProps('popper', 'root', input);
    const root = useComponentStyle('popper', 'root');
    const [inlineContainer, setInlineContainer] = useState<HTMLSpanElement | null>(null);
    const [failureKey, setFailureKey] = useState<object | null>(null);
    const errorHandler = useRef(onPositionError);
    errorHandler.current = onPositionError;
    // Keep caller-supplied virtual anchors from rejecting the positioning engine's
    // async measurement. Report each continuous failure once and recover on update.
    const guarded = useMemo(() => {
        if (!anchor || !open) return null;
        let alive = true, failing = false;
        const key = {};
        const contextElement = 'nodeType' in anchor && anchor.nodeType === 1 ? anchor as Element : (anchor as VirtualAnchor).contextElement;
        return {
            key,
            activate: () => { alive = true; },
            dispose: () => { alive = false; },
            reference: {
                contextElement,
                getBoundingClientRect() {
                    try {
                        const rect = anchor.getBoundingClientRect();
                        if (![rect.x, rect.y, rect.top, rect.right, rect.bottom, rect.left, rect.width, rect.height].every(Number.isFinite)) throw Error('Anchor returned non-finite coordinates');
                        if (failing) { failing = false; queueMicrotask(() => { if (alive) setFailureKey(null); }); }
                        return rect;
                    } catch (error) {
                        if (!failing) { failing = true; queueMicrotask(() => { if (alive) { setFailureKey(key); errorHandler.current?.(error); } }); }
                        return { x: 0, y: 0, top: 0, right: 0, bottom: 0, left: 0, width: 0, height: 0 };
                    }
                },
            },
        };
    }, [anchor, open]);
    useEffect(() => { guarded?.activate(); return () => guarded?.dispose(); }, [guarded]);
    if (![distance, collisionPadding].every(Number.isFinite) || collisionPadding < 0)
        throw new RangeError('Invalid Popper geometry');
    if (!open || !guarded)
        return null;
    const [side, align = 'center'] = placement.split('-') as [Side, 'start' | 'end' | 'center'];
    // Tooltip's positioner does not register a nested dismissible node. Using a
    // Popover positioner here would block the containing overlay's dismissal.
    // No Trigger/Popup is rendered: semantics and focus remain caller-owned.
    return <Base.Root open onOpenChange={(_next, details) => { details.cancel(); details.allowPropagation(); }}>
        {!portalled && <span ref={setInlineContainer} style={{ display: 'contents' }}/>}
        <PositionerPortal container={portalled ? container : inlineContainer}>
            <Positioner anchor={guarded.reference} side={side} align={align} positionMethod={strategy} sideOffset={distance} collisionPadding={collisionPadding} collisionAvoidance={{ side: 'flip', align: 'flip', fallbackAxisSide: 'none' }} render={(positionerProps, state) => {
                // Normalize the engine's translation to coordinates. A single
                // positioned surface preserves percentage widths, CSS/inline
                // z-index and caller transforms without a second stacking box.
                const { role: _role, style: geometry, ...positioner } = positionerProps;
                return <div {...positioner} {...root.attributes} {...props} className={['faye-ui-popper', 'faye-ui-popper-positioner', root.className, className].filter(Boolean).join(' ')} data-placement={state.align === 'center' ? state.side : `${state.side}-${state.align}`} style={{ ...style, ...popperGeometry(geometry ?? {}), visibility: failureKey === guarded.key ? 'hidden' : style?.visibility }}>{children}</div>;
            }}/>
        </PositionerPortal>
    </Base.Root>;
}
