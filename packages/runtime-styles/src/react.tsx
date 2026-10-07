'use client';
import { createContext, useContext, useInsertionEffect, type ReactNode } from 'react';
import type { StyleEntry, StyleRegistry } from './registry.js';
interface RuntimeContext {
    registry?: StyleRegistry;
    collector?: {
        add(entry: StyleEntry): void;
    };
}
const RegistryContext = createContext<RuntimeContext | null>(null);
/** Explicit ownership. A server collector is request-local and only used during server rendering. */
export function RuntimeStyleProvider({ registry, collector, children }: RuntimeContext & {
    children: ReactNode;
}) {
    return <RegistryContext.Provider value={{ registry, collector }}>{children}</RegistryContext.Provider>;
}
export function RuntimeSheet({ entry }: {
    entry: StyleEntry;
}) {
    const context = useContext(RegistryContext);
    if (!context)
        throw new Error('RuntimeSheet requires RuntimeStyleProvider');
    if (typeof window === 'undefined' && context.collector)
        context.collector.add(entry);
    useInsertionEffect(() => context.registry?.retain(entry), [context.registry, entry.id, entry.css, entry.order]);
    return null;
}
/** Trusted authored CSS only. Portable user data must go through the sheet/token validators. */
export function GlobalStyles({ id, css, order = 0 }: {
    id: string;
    css: string;
    order?: number;
}) { return <RuntimeSheet entry={{ id, css, order }}/>; }
