"use client";
import { useEffect, useRef, type RefObject } from 'react';
export interface OutsidePressOptions {
    enabled?: boolean;
    branches: readonly RefObject<Element | null>[];
    onOutsidePress: (event: PointerEvent) => void;
    ownerDocument?: Document;
}
/** Handle pointer presses outside a custom surface. Menus and dialogs already manage dismissal. */
export function useOutsidePress({ enabled = true, branches, onOutsidePress, ownerDocument }: OutsidePressOptions) {
    const callback = useRef(onOutsidePress);
    const latestBranches = useRef(branches);
    useEffect(() => { callback.current = onOutsidePress; latestBranches.current = branches; }, [branches, onOutsidePress]);
    useEffect(() => {
        if (!enabled)
            return;
        const doc = ownerDocument ?? latestBranches.current.find(ref => ref.current)?.current?.ownerDocument ?? document;
        const handle = (event: PointerEvent) => {
            if (event.button !== 0 || event.defaultPrevented)
                return;
            const path = event.composedPath();
            const inside = latestBranches.current.some(ref => ref.current && (path.includes(ref.current) || ref.current.contains(event.target as Node)));
            if (!inside)
                callback.current(event);
        };
        doc.addEventListener('pointerdown', handle);
        return () => doc.removeEventListener('pointerdown', handle);
    }, [enabled, ownerDocument]);
}
