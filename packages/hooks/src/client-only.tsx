'use client';
import { useConfiguredProps } from '@fayegram-ai/provider/context';
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';

const subscribe = () => () => {};

/** False on the server and on the matching hydration pass. True after
 * hydration and on a client-only mount. Keep the same element in both states. */
export function useHydrated() {
    return useSyncExternalStore(subscribe, () => true, () => false);
}

/** Show the fallback until the content is ready to render in the browser. */
export function ClientOnly(input: {
    children: ReactNode | (() => ReactNode);
    fallback?: ReactNode;
}) {
    const { children, fallback = null } = useConfiguredProps('client-only', 'root', input);
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    return mounted ? (typeof children === 'function' ? children() : children) : fallback;
}
