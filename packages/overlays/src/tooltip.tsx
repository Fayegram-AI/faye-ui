'use client';
import { useConfiguredProps } from '@fayegram-ai/provider/context';
import { Tooltip as Base } from '@base-ui/react/tooltip';
import { configuredPart, scopePositioner, styledPart } from '@fayegram-ai/provider/parts';
import { createContext, forwardRef, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import { useThemedPortalProps } from '@fayegram-ai/provider/provider';
import './tooltip.css';
import { usePopupScrollRef } from './_popup-scroll.js';
const DescriptionContext = createContext<{
    generatedId: string;
    descriptionId?: string;
    register: (id: string | undefined) => void;
} | undefined>(undefined);
interface TooltipRootProps<Payload> extends Base.Root.Props<Payload> {
    /** Close a hover-opened tooltip when the pointer leaves its trigger for the popup. */
    disableHoverablePopup?: boolean | undefined;
}
const AccessibleRoot = <Payload,>(props: TooltipRootProps<Payload>) => {
    const generatedId = useId(), [descriptionId, register] = useState<string | undefined>(undefined);
    const value = useMemo(() => ({ generatedId, descriptionId, register }), [generatedId, descriptionId]);
    return <DescriptionContext.Provider value={value}><Base.Root {...props}/></DescriptionContext.Provider>;
};
const AccessibleTrigger: typeof Base.Trigger = props => {
    const context = useContext(DescriptionContext);
    const describedBy = [props['aria-describedby'], context?.descriptionId].filter(Boolean).join(' ') || undefined;
    return <Base.Trigger {...props} aria-describedby={describedBy}/>;
};
const AccessiblePopup: typeof Base.Popup = forwardRef<HTMLDivElement, ComponentProps<typeof Base.Popup>>((props, ref) => {
    const context = useContext(DescriptionContext), fallbackId = useId();
    const id = props.id ?? context?.generatedId ?? fallbackId;
    const register = context?.register;
    useEffect(() => { register?.(id); return () => register?.(undefined); }, [register, id]);
    return <Base.Popup {...props} ref={usePopupScrollRef(ref)} id={id} role={props.role ?? 'tooltip'}/>;
});
function Portal(props: ComponentProps<typeof Base.Portal>) {
    return <Base.Portal {...useThemedPortalProps(props)}/>;
}
export const Tooltip = {
    Provider: configuredPart(Base.Provider, 'tooltip', 'provider'),
    Root: configuredPart(AccessibleRoot, 'tooltip'),
    Trigger: styledPart(AccessibleTrigger, 'tooltip', 'trigger'),
    Positioner: styledPart(scopePositioner(Base.Positioner), 'tooltip', 'positioner', { positionMethod: 'fixed', sideOffset: 6 }),
    Popup: styledPart(AccessiblePopup, 'tooltip', 'popup'),
    Arrow: styledPart(Base.Arrow, 'tooltip', 'arrow'),
    Portal: configuredPart(Portal, 'tooltip', 'portal'),
} as const;

export interface TouchTooltipProps {
    children: ReactElement;
    content: ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    disabled?: boolean;
    longPressDelay?: number;
    touchCloseDelay?: number;
    moveTolerance?: number;
    triggerProps?: ComponentProps<typeof Tooltip.Trigger>;
    positionerProps?: ComponentProps<typeof Tooltip.Positioner>;
    popupProps?: ComponentProps<typeof Tooltip.Popup>;
}
/** Show a tooltip on hover, focus, or touch hold. A quick tap activates the control. */
export function TouchTooltip(input: TouchTooltipProps) {
    const { children, content, open, defaultOpen = false, onOpenChange, disabled = false, longPressDelay = 600, touchCloseDelay = 1500, moveTolerance = 10, triggerProps, positionerProps, popupProps } = useConfiguredProps('touch-tooltip', 'root', input);
    const controlled = useRef(open !== undefined);
    if (controlled.current !== (open !== undefined)) throw new Error('A touch tooltip changed controlledness');
    if (![longPressDelay,touchCloseDelay,moveTolerance].every(value => Number.isFinite(value) && value >= 0)) throw new RangeError('Invalid touch tooltip timing');
    const inactive = disabled || Boolean(triggerProps?.disabled);
    const id = useId(), [internal,setInternal] = useState(defaultOpen);
    const shown = open ?? internal;
    const timers = useRef<{ hold?: ReturnType<typeof setTimeout>; close?: ReturnType<typeof setTimeout> }>({});
    const press = useRef<{ x:number; y:number; id:number; held:boolean } | undefined>(undefined);
    const suppressClick = useRef(false);
    const latest = useRef({open,onOpenChange,disabled:inactive}); latest.current = {open,onOpenChange,disabled:inactive};
    const change = (next: boolean) => { if (latest.current.open === undefined) setInternal(next); latest.current.onOpenChange?.(next); };
    const clear = () => { clearTimeout(timers.current.hold); clearTimeout(timers.current.close); timers.current = {}; };
    useEffect(() => () => { clear(); press.current = undefined; }, []);
    // A committed close ends this gesture's lifetime, including controlled closes.
    // Keep click suppression until release so closing a held preview cannot activate its control.
    useLayoutEffect(() => { if (!shown) { clear(); press.current = undefined; } }, [shown]);
    useEffect(() => { if (inactive) { clear(); press.current = undefined; suppressClick.current = false; setInternal(false); } }, [inactive]);
    const finish = (cancelled: boolean) => {
        clearTimeout(timers.current.hold);
        const held = press.current?.held; press.current = undefined;
        if (held) {
            suppressClick.current = !cancelled;
            if (cancelled) change(false);
            else timers.current.close = setTimeout(() => change(false),touchCloseDelay);
        }
    };
    return <Tooltip.Root open={shown && !inactive} disabled={inactive} triggerId={triggerProps?.id ?? id} onOpenChange={next => { clear(); if (!next && press.current) press.current.held = false; change(next); }}>
        <Tooltip.Trigger {...triggerProps} id={triggerProps?.id ?? id} render={children} disabled={inactive} onPointerDown={event => {
            triggerProps?.onPointerDown?.(event);
            if (!event.defaultPrevented && event.isPrimary && !press.current) suppressClick.current = false;
            if (event.defaultPrevented || disabled || triggerProps?.disabled || event.pointerType !== 'touch' || !event.isPrimary) return;
            clear(); suppressClick.current = false;
            press.current = {x:event.clientX,y:event.clientY,id:event.pointerId,held:false};
            timers.current.hold = setTimeout(() => { if (!press.current || latest.current.disabled) return; press.current.held = true; suppressClick.current = true; change(true); },longPressDelay);
        }} onPointerMove={event => {
            triggerProps?.onPointerMove?.(event);
            if (press.current && event.pointerId === press.current.id && Math.hypot(event.clientX-press.current.x,event.clientY-press.current.y) > moveTolerance) finish(true);
        }} onPointerUp={event => { triggerProps?.onPointerUp?.(event); if (event.pointerId === press.current?.id) finish(false); }} onPointerCancel={event => { triggerProps?.onPointerCancel?.(event); if (event.pointerId === press.current?.id) finish(true); }} onPointerLeave={event => { triggerProps?.onPointerLeave?.(event); if (event.pointerId === press.current?.id) finish(true); }} onContextMenu={event => {
            triggerProps?.onContextMenu?.(event); if (press.current) event.preventDefault();
        }} onClickCapture={event => {
            triggerProps?.onClickCapture?.(event);
            const pointerType = (event.nativeEvent as PointerEvent).pointerType;
            // Keyboard/assistive activation has detail 0; modern mouse/pen clicks
            // also identify their own modality. Only consume this hold's release.
            if (suppressClick.current && event.detail > 0 && (!pointerType || pointerType === 'touch')) { suppressClick.current = false; event.preventDefault(); event.stopPropagation(); }
        }}/>
        <Tooltip.Portal><Tooltip.Positioner {...positionerProps}><Tooltip.Popup {...popupProps}>{content}</Tooltip.Popup></Tooltip.Positioner></Tooltip.Portal>
    </Tooltip.Root>;
}
