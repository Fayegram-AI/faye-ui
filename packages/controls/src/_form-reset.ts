'use client';
import { useCallback, useLayoutEffect, useRef, type Ref } from 'react';
import { useNodeRef } from './_node-ref.js';

/** The live form owner can change without a React render. Check it both during
 * capture and after the form's own reset handler has had a chance to cancel. */
export function useFormResetRef<T extends HTMLInputElement | HTMLSelectElement | HTMLButtonElement>(
    ref: Ref<T> | undefined, reset: (node: T) => void,
) {
    const latest = useRef(reset);
    useLayoutEffect(() => { latest.current = reset; }, [reset]);
    const binding = useRef<{ node: T; dispose: () => void }>(undefined);
    const register = useCallback((node: T | null) => {
        binding.current?.dispose();
        binding.current = undefined;
        const view = node?.ownerDocument.defaultView;
        if (!node || !view) return;
        const root = node.getRootNode();
        const handle = (event: Event) => {
            if (event.target !== node.form) return;
            // A reset handler can re-render its parent and reattach a callback
            // ref to the same input. Only a change of node or form invalidates it.
            view.setTimeout(() => {
                if (!event.defaultPrevented && binding.current?.node === node &&
                    node.isConnected && event.target === node.form) latest.current(node);
            }, 0);
        };
        root.addEventListener('reset', handle, true);
        binding.current = { node, dispose: () => root.removeEventListener('reset', handle, true) };
    }, []);
    return useNodeRef(ref, register);
}
