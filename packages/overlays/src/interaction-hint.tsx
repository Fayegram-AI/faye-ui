'use client';
import { useCallback, useEffect, useId, useState, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import { useConfiguredProps, useAccessibilityPreferences, useEnvironment, useInputModality } from '@fayegram-ai/provider/context';
import { Tooltip } from './tooltip.js';
import './interaction-hint.css';

export interface InteractionHintProps {
    /** One ref-forwarding control or composite control; no extra focus stop is added. */
    children: ReactElement;
    /** Optional, noninteractive instructions. Essential labels/help belong on the control. */
    content: ReactNode;
    disabled?: boolean;
    id?: string;
    side?: ComponentProps<typeof Tooltip.Positioner>['side'];
    align?: ComponentProps<typeof Tooltip.Positioner>['align'];
}
const containsTarget = (element: HTMLElement, target: EventTarget | null) => !!target && typeof (target as Node).nodeType === 'number' && element.contains(target as Node);

/** Compact guidance on keyboard focus, or any focus when hints="always". */
export function InteractionHint(input: InteractionHintProps) {
    const { children, content, disabled = false, id, side = 'top', align = 'center' } = useConfiguredProps('interaction-hint', 'root', input);
    const preferences = useAccessibilityPreferences(), environment = useEnvironment();
    const generatedId = useId(), hintId = id ?? generatedId;
    const triggerId = (children.props as { id?: string }).id ?? `${generatedId}-trigger`;
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const [focusedElement, setFocusedElement] = useState<Element | null>(null);
    const [focused, setFocused] = useState(false), [dismissed, setDismissed] = useState(false), [unavailable, setUnavailable] = useState(false);
    const document = anchor?.ownerDocument ?? environment.ownerDocument ?? (typeof globalThis.document === 'undefined' ? undefined : globalThis.document);
    const keyboard = useInputModality(document) === 'keyboard';
    const anchorRef = useCallback((element: HTMLElement | null) => { setAnchor(element); }, []);
    useEffect(() => {
        if (!anchor) return;
        const check = () => setUnavailable(!!anchor.closest(':disabled,[aria-disabled=true],[data-disabled],[inert],[aria-hidden=true]'));
        check();
        const Observer = anchor.ownerDocument.defaultView?.MutationObserver;
        const observer = Observer ? new Observer(check) : undefined;
        // Observe only this control's ancestry, including a dialog becoming inert.
        for (let node: HTMLElement | null = anchor; node; node = node.parentElement) observer?.observe(node, { attributes: true, attributeFilter: ['disabled', 'aria-disabled', 'data-disabled', 'inert', 'aria-hidden'] });
        return () => observer?.disconnect();
    }, [anchor]);
    const open = focused && !dismissed && !disabled && !unavailable && content != null && content !== false && (preferences.hints === 'always' || keyboard);
    useEffect(() => {
        const active = focusedElement ?? anchor?.ownerDocument.activeElement;
        if (!open || !anchor || !active || active === anchor || !anchor.contains(active)) return;
        const previous = active.getAttribute('aria-describedby'), previousTokens = previous?.split(/\s+/).filter(Boolean) ?? [];
        const applied = [...new Set([...previousTokens, hintId])].join(' ');
        active.setAttribute('aria-describedby', applied);
        return () => {
            if (previousTokens.includes(hintId)) return;
            const remaining = (active.getAttribute('aria-describedby')?.split(/\s+/).filter(Boolean) ?? []).filter(value => value !== hintId);
            if (remaining.length) active.setAttribute('aria-describedby', remaining.join(' ')); else active.removeAttribute('aria-describedby');
        };
    }, [anchor, focusedElement, open, hintId]);
    return <Tooltip.Root open={open} triggerId={triggerId} disabled={disabled || unavailable} disableHoverablePopup onOpenChange={(next, details) => {
        if (!next && ['escape-key', 'outside-press', 'imperative-action'].includes(details.reason)) setDismissed(true);
    }}>
        <Tooltip.Trigger id={triggerId} ref={anchorRef} render={children} delay={0} closeDelay={0} closeOnClick={false} onFocus={event => { if (!event.defaultPrevented) { setFocused(true); setFocusedElement(event.target); if (!containsTarget(event.currentTarget, event.relatedTarget)) setDismissed(false); } }} onBlur={event => { if (!containsTarget(event.currentTarget, event.relatedTarget)) { setFocused(false); setFocusedElement(null); setDismissed(false); } }}/>
        <Tooltip.Portal><Tooltip.Positioner side={side} align={align}><Tooltip.Popup id={hintId} className="faye-ui-interaction-hint">{content}</Tooltip.Popup></Tooltip.Positioner></Tooltip.Portal>
    </Tooltip.Root>;
}
