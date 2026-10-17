'use client';
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type Dispatch, type SetStateAction } from 'react';
/** A stable server snapshot is mandatory for viewport-dependent markup. Prefer CSS for layout. */
export function useMediaQuery(query: string, serverMatches = false, ownerWindow?: Window) {
    const source = useMemo(() => { let media: MediaQueryList | undefined; const get = () => media ??= ownerWindow ? ownerWindow.matchMedia(query) : typeof window === 'undefined' ? undefined : window.matchMedia(query); return { subscribe: (listener: () => void) => { const m = get(); m?.addEventListener('change', listener); return () => m?.removeEventListener('change', listener); }, snapshot: () => get()?.matches ?? serverMatches, server: () => serverMatches }; }, [query, serverMatches, ownerWindow]);
    return useSyncExternalStore(source.subscribe, source.snapshot, source.server);
}
export function useReducedMotion(ownerWindow?: Window) { return useMediaQuery('(prefers-reduced-motion: reduce)', false, ownerWindow); }
export interface ControllableOptions<T> {
    value?: T;
    defaultValue: T;
    onChange?: (value: T) => void;
}
/** Do not switch a control between controlled and uncontrolled during its lifetime. */
export function useControllableState<T>({ value, defaultValue, onChange }: ControllableOptions<T>): readonly [
    T,
    Dispatch<SetStateAction<T>>
] {
    const [internal, setInternal] = useState(defaultValue);
    const controlled = value !== undefined;
    const initialControlled = useRef(controlled);
    if (initialControlled.current !== controlled)
        throw new Error('A Faye UI control changed controlledness');
    const current = controlled ? value : internal;
    const latest = useRef(current);
    useEffect(() => { latest.current = current; }, [current]);
    const set = useCallback<Dispatch<SetStateAction<T>>>((next) => {
        const updated = typeof next === 'function' ? (next as (previous: T) => T)(latest.current) : next;
        if (Object.is(updated, latest.current))
            return;
        if (!controlled) {
            latest.current = updated;
            setInternal(updated);
        }
        onChange?.(updated);
    }, [controlled, onChange]);
    return [current, set] as const;
}
export function useDebouncedValue<T>(value: T, delay = 150): T {
    if (!Number.isFinite(delay) || delay < 0)
        throw new RangeError('Delay must be nonnegative');
    const [debounced, setDebounced] = useState(value);
    useEffect(() => { const timer = setTimeout(() => setDebounced(value), delay); return () => clearTimeout(timer); }, [value, delay]);
    return debounced;
}
export function useDisclosure(initial = false) { const [open, setOpen] = useState(initial); return { open, setOpen, show: useCallback(() => setOpen(true), []), hide: useCallback(() => setOpen(false), []), toggle: useCallback(() => setOpen(v => !v), []) }; }
export * from './client-only.js';
export * from './outside-press.js';
export * from './click-away.js';
export * from './scroll-trigger.js';
