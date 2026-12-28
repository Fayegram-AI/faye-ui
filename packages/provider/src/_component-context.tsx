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
}) {
    const parent = useContext(localVariantsContext);
    const value = useMemo(() => ({
        ...parent, [name]: mergeVariantValues(parent[name], variants as Readonly<Record<string, string | undefined>>),
    }), [parent, name, variants]);
    return <localVariantsContext.Provider value={value}>{children}</localVariantsContext.Provider>;
}

export function useComponentStyle(name: string, part = 'root', instance: Readonly<Record<string, string | undefined>> = {}, sharedPart?: string) {
    const profile = useContext(ConfigurationContext).profiles[name];
    const locals = useContext(localVariantsContext)[name];
    const defaults = Object.fromEntries(Object.entries(profile?.defaults ?? {}).map(([key, value]) => [key, String(value)]));
    const variants = mergeVariantValues(defaults, locals, instance);
    const classes = profile?.classes;
    const className = sharedPart ? [classes?.[sharedPart], classes?.[part]].filter(Boolean).join(' ') || undefined : classes?.[part];
    return { className, variants, attributes: Object.fromEntries(Object.entries(variants).map(([key, value]) => [`data-${key}`, value])) };
}

/** Shared part defaults precede part-specific settings. Explicit props always apply last. */
export function useConfiguredProps<T extends object>(name: string, part: string, props: T, libraryDefaults?: Partial<T>, sharedPart?: string): T {
    const parts = useContext(SettingsContext)[name]?.parts;
    let defaults = libraryDefaults as Readonly<Record<string, unknown>> | undefined;
    if (sharedPart && parts?.[sharedPart]) defaults = mergeConfiguredProps(defaults, parts[sharedPart]);
    if (parts?.[part]) defaults = mergeConfiguredProps(defaults, parts[part]);
    return mergeConfiguredProps(defaults, props);
}
