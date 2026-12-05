'use client';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import type { VisualVariants } from '@fayegram-ai/contracts/visual-variants';
import { mergeConfiguredProps, type ComponentSettings } from './configuration.js';
import { mergeVariantValues } from './profiles.js';

export interface ComponentConfiguration {
    profiles: Readonly<Record<string, ComponentProfile>>;
}
// Component adapters share provider state without importing provider-owned CSS.
export const SettingsContext = createContext<Readonly<Record<string, ComponentSettings>>>({});
export const ConfigurationContext = createContext<ComponentConfiguration>({ profiles: {} });
const localVariantsContext = createContext<Readonly<Record<string, Readonly<Record<string, string>>>>>({});

export function ComponentStyleScope<N extends string>({ name, variants, children }: {
    name: N;
    variants: VisualVariants<N>;
    children: ReactNode;
}) { const parent = useContext(localVariantsContext); const value = useMemo(() => ({ ...parent, [name]: mergeVariantValues(parent[name], variants as Readonly<Record<string, string | undefined>>) }), [parent, name, variants]); return <localVariantsContext.Provider value={value}>{children}</localVariantsContext.Provider>; }
export function useComponentStyle(name: string, part = 'root', instance: Readonly<Record<string, string | undefined>> = {}) {
    const profile = useContext(ConfigurationContext).profiles[name];
    const locals = useContext(localVariantsContext)[name];
    const defaults = Object.fromEntries(Object.entries(profile?.defaults ?? {}).map(([key, value]) => [key, String(value)]));
    const variants = mergeVariantValues(defaults, locals, instance);
    return { className: profile?.classes[part], variants, attributes: Object.fromEntries(Object.entries(variants).map(([key, value]) => [`data-${key}`, value])) };
}
export function useConfiguredProps<T extends object>(name: string, part: string, props: T, libraryDefaults?: Partial<T>): T {
    const settings = useContext(SettingsContext)[name]?.parts[part];
    return mergeConfiguredProps(mergeConfiguredProps(libraryDefaults as Readonly<Record<string, unknown>> | undefined, settings ?? {}), props);
}
