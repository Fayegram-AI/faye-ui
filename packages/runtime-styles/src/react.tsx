'use client';
import { createContext, useContext, useInsertionEffect, type ReactNode } from 'react';
import type { StyleEntry, StyleRegistry } from './registry.js';
const RegistryContext = createContext<StyleRegistry | null>(null);
/** The caller owns registry lifetime; sharing an explicit registry prevents duplicated sheets. */
export function RuntimeStyleProvider({ registry, children }: {
    registry: StyleRegistry;
    children: ReactNode;
}) { return <RegistryContext.Provider value={registry}>{children}</RegistryContext.Provider>; }
export function RuntimeSheet({ entry }: {
    entry: StyleEntry;
}) {
    const registry = useContext(RegistryContext);
    if (!registry)
        throw new Error('RuntimeSheet requires RuntimeStyleProvider');
    useInsertionEffect(() => registry.retain(entry), [registry, entry.id, entry.css, entry.order]);
    return null;
}
