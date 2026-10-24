'use client';
import { useLayoutEffect, useState, type RefObject } from 'react';

/** Native form controls resolve fieldset inheritance, including the first legend.
 * Gesture surfaces need the same state even though their own element is a div. */
export function useFieldsetDisabled(probe: RefObject<HTMLInputElement | null>) {
    const [disabled, setDisabled] = useState(false);
    useLayoutEffect(() => {
        const input = probe.current;
        if (!input) return;
        const update = () => setDisabled(input.matches(':disabled'));
        update();
        const Observer = input.ownerDocument.defaultView?.MutationObserver;
        if (!Observer) return;
        const observer = new Observer(update);
        for (let ancestor = input.parentElement; ancestor; ancestor = ancestor.parentElement)
            if (ancestor.tagName === 'FIELDSET') observer.observe(ancestor, { attributes: true, attributeFilter: ['disabled'], childList: true });
        return () => observer.disconnect();
    });
    return disabled;
}
