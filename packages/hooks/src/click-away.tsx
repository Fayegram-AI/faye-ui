'use client';
import { useConfiguredProps } from '@fayegram-ai/provider/context';
import { useRef, type HTMLAttributes, type RefObject } from 'react';
import { useOutsidePress } from './outside-press.js';
export interface ClickAwayListenerProps extends HTMLAttributes<HTMLDivElement> {
    onClickAway: (event: PointerEvent) => void;
    enabled?: boolean;
    /** Include portalled branches explicitly; DOM ancestry alone does not identify them. */
    branches?: readonly RefObject<Element | null>[];
    ownerDocument?: Document;
}
/** Detect outside presses for a custom surface. Menus and dialogs already handle dismissal. */
export function ClickAwayListener(input: ClickAwayListenerProps) {
    const { onClickAway, enabled = true, branches = [], ownerDocument, children, ...props } = useConfiguredProps('click-away-listener', 'root', input);
    const ref = useRef<HTMLDivElement>(null);
    useOutsidePress({ onOutsidePress: onClickAway, enabled, branches: [ref, ...branches], ownerDocument });
    return <div {...props} ref={ref}>{children}</div>;
}
