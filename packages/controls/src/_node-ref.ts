'use client';
import { useCallback, type Ref } from 'react';

/** Preserve both object refs and React 19 callback-ref cleanup. */
export function useNodeRef<T extends HTMLElement>(ref: Ref<T> | undefined, register: (node: T | null) => void) {
    return useCallback((node: T | null) => {
        register(node);
        const cleanup = typeof ref === 'function' ? ref(node) : undefined;
        if (ref && typeof ref !== 'function') ref.current = node;
        return () => {
            register(null);
            if (typeof cleanup === 'function') cleanup();
            else if (typeof ref === 'function') ref(null);
            else if (ref) ref.current = null;
        };
    }, [ref, register]);
}
