'use client';
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';

const subscribe = () => () => {};

/** False on the server and on the matching hydration pass. True after
 * hydration and on a client-only mount. Keep the same element in both states. */
export function useHydrated() {
    return useSyncExternalStore(subscribe, () => true, () => false);
}

/** Show the fallback until the content is ready to render in the browser. */
export function ClientOnly({ children, fallback = null }: {
    children: ReactNode | (() => ReactNode);
    fallback?: ReactNode;
}) { const [mounted, setMounted] = useState(false); useEffect(() => setMounted(true), []); return mounted ? (typeof children === 'function' ? children() : children) : fallback; }
