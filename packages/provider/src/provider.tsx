'use client';
import { createContext, useContext, useMemo, useState, useEffect, useSyncExternalStore, type ReactNode, type CSSProperties, type HTMLAttributes } from 'react';
import { CSPProvider } from '@base-ui/react/csp-provider';
import { DirectionProvider } from '@base-ui/react/direction-provider';
import type { ColorPreference, Scheme, Density, Direction, ComponentProfile } from '@faye-ui/contracts';
import { mergeConfiguredProps, mergeComponentSettings, type ComponentSettings } from './configuration.js';
import { createPreferenceStore, type PreferenceStore } from './preferences.js';
export type TokenVariables = Readonly<Record<`--faye-${string}`, string>>;
export interface VisualScope {
    scheme: Scheme;
    density: Density;
    direction: Direction;
    themeId: string;
    variables: TokenVariables;
    isolate: boolean;
}
export interface Environment {
    ownerDocument?: Document;
    portalContainer?: HTMLElement | ShadowRoot;
    nonce?: string;
    locale: string;
}
export interface ComponentConfiguration {
    profiles: Readonly<Record<string, ComponentProfile>>;
}
const emptySettings: readonly ComponentSettings[] = Object.freeze([]);
const SettingsContext = createContext<Readonly<Record<string, ComponentSettings>>>({});
const emptyProfiles: readonly ComponentProfile[] = Object.freeze([]);
const OverlayDepthContext = createContext(0);
const emptyVariables: TokenVariables = Object.freeze({});
const defaultScope: VisualScope = { scheme: 'light', density: 'comfortable', direction: 'ltr', themeId: 'faye', variables: emptyVariables, isolate: false };
const VisualContext = createContext<VisualScope>(defaultScope);
const EnvironmentContext = createContext<Environment>({ locale: 'en' });
const ConfigurationContext = createContext<ComponentConfiguration>({ profiles: {} });
const PreferenceContext = createContext<PreferenceStore | null>(null);
const localVariantsContext = createContext<Readonly<Record<string, Readonly<Record<string, string>>>>>({});
const owners = new WeakMap<Element, {
    store: PreferenceStore;
    count: number;
}>();
export interface FayeProviderProps {
    children: ReactNode;
    initialPreference?: ColorPreference;
    serverScheme?: Scheme;
    storageKey?: string;
    store?: PreferenceStore;
    density?: Density;
    direction?: Direction;
    locale?: string;
    themeId?: string;
    variables?: TokenVariables;
    profiles?: readonly ComponentProfile[];
    settings?: readonly ComponentSettings[];
    ownerDocument?: Document;
    portalContainer?: HTMLElement | ShadowRoot;
    nonce?: string;
    /** Set false when another root already owns the document theme. */
    applyToDocument?: boolean;
}
export function FayeProvider({ children, initialPreference = 'system', serverScheme = 'light', storageKey, store: externalStore, density = 'comfortable', direction = 'ltr', locale = 'en', themeId = 'faye', variables = emptyVariables, profiles = emptyProfiles, settings = emptySettings, ownerDocument, portalContainer, nonce, applyToDocument = true }: FayeProviderProps) {
    const [ownedStore] = useState(() => createPreferenceStore(initialPreference, serverScheme, storageKey));
    const store = externalStore ?? ownedStore;
    const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
    useEffect(() => store.connect(ownerDocument?.defaultView ?? window), [store, ownerDocument]);
    useEffect(() => {
        if (!applyToDocument)
            return;
        const target = (ownerDocument ?? document).documentElement;
        const previous = owners.get(target);
        if (previous)
            throw new Error('FayeProvider: only one provider may own a document theme. Share the store and set applyToDocument=false on other roots.');
        owners.set(target, { store, count: 1 });
        return () => {
            const owner = owners.get(target);
            if (owner && --owner.count === 0)
                owners.delete(target);
        };
    }, [applyToDocument, ownerDocument, store]);
    useEffect(() => {
        if (!applyToDocument)
            return;
        const target = (ownerDocument ?? document).documentElement;
        const oldAttributes = ['data-faye-theme', 'data-faye-scheme', 'data-faye-density', 'dir'].map(name => [name, target.getAttribute(name)] as const);
        target.dataset.fayeTheme = themeId;
        target.dataset.fayeScheme = snapshot.scheme;
        target.dataset.fayeDensity = density;
        target.dir = direction;
        const old = new Map(Object.keys(variables).map(key => [key, target.style.getPropertyValue(key)]));
        for (const [key, value] of Object.entries(variables))
            target.style.setProperty(key, value);
        return () => {
            for (const [name, value] of oldAttributes)
                value === null ? target.removeAttribute(name) : target.setAttribute(name, value);
            for (const [key, value] of old)
                value ? target.style.setProperty(key, value) : target.style.removeProperty(key);
        };
    }, [applyToDocument, ownerDocument, snapshot.scheme, density, direction, themeId, variables]);
    const visual = useMemo(() => ({ scheme: snapshot.scheme, density, direction, themeId, variables, isolate: false }), [snapshot.scheme, density, direction, themeId, variables]);
    const environment = useMemo(() => ({ ownerDocument, portalContainer, nonce, locale }), [ownerDocument, portalContainer, nonce, locale]);
    const settingsValue = useMemo(() => mergeComponentSettings({}, settings), [settings]);
    const configuration = useMemo(() => ({ profiles: Object.fromEntries(profiles.map(profile => [profile.component, profile])) }), [profiles]);
    return <SettingsContext.Provider value={settingsValue}><PreferenceContext.Provider value={store}><EnvironmentContext.Provider value={environment}><ConfigurationContext.Provider value={configuration}><VisualContext.Provider value={visual}><CSPProvider nonce={nonce}><DirectionProvider direction={direction}>{children}</DirectionProvider></CSPProvider></VisualContext.Provider></ConfigurationContext.Provider></EnvironmentContext.Provider></PreferenceContext.Provider></SettingsContext.Provider>;
}
export function useColorScheme() {
    const store = useContext(PreferenceContext);
    if (!store)
        throw new Error('useColorScheme requires FayeProvider');
    const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
    return { ...snapshot, setPreference: store.setPreference };
}
export function useEnvironment() { return useContext(EnvironmentContext); }
export function useVisualScope() { return useContext(VisualContext); }
export interface ThemeScopeProps extends HTMLAttributes<HTMLDivElement> {
    scheme?: Scheme;
    density?: Density;
    direction?: Direction;
    themeId?: string;
    variables?: TokenVariables;
    mode?: 'extend' | 'isolate';
    profiles?: readonly ComponentProfile[];
    settings?: readonly ComponentSettings[];
}
export function ThemeScope({ scheme, density, direction, themeId, variables, mode = 'extend', profiles, settings, children, style, className, ...props }: ThemeScopeProps) {
    const parent = useVisualScope();
    const parentConfiguration = useContext(ConfigurationContext);
    const parentSettings = useContext(SettingsContext);
    const visual = useMemo<VisualScope>(() => ({ scheme: scheme ?? parent.scheme, density: density ?? parent.density, direction: direction ?? parent.direction, themeId: themeId ?? parent.themeId, variables: mode === 'isolate' ? (variables ?? emptyVariables) : { ...parent.variables, ...variables }, isolate: mode === 'isolate' }), [scheme, density, direction, themeId, variables, mode, parent]);
    const configuration = useMemo(() => profiles ? { profiles: { ...(mode === 'isolate' ? {} : parentConfiguration.profiles), ...Object.fromEntries(profiles.map(p => [p.component, p])) } } : mode === 'isolate' ? { profiles: {} } : parentConfiguration, [profiles, parentConfiguration, mode]);
    const localSettings = useMemo(() => mergeComponentSettings(mode === 'isolate' ? {} : parentSettings, settings ?? emptySettings), [mode, parentSettings, settings]);
    return <SettingsContext.Provider value={localSettings}><ConfigurationContext.Provider value={configuration}><VisualContext.Provider value={visual}><DirectionProvider direction={visual.direction}><div {...props} className={['faye-root', className].filter(Boolean).join(' ')} data-faye-theme={visual.themeId} data-faye-scheme={visual.scheme} data-faye-density={visual.density} data-faye-isolate={visual.isolate || undefined} dir={visual.direction} style={{ ...visual.variables, ...style } as CSSProperties}>{children}</div></DirectionProvider></VisualContext.Provider></ConfigurationContext.Provider></SettingsContext.Provider>;
}
/** Preserve the active theme in a portal. */
export function PortalTheme({ children }: {
    children: ReactNode;
}) {
    const scope = useVisualScope();
    const depth = useContext(OverlayDepthContext) + 1;
    return <OverlayDepthContext.Provider value={depth}><div className="faye-root faye-portal-theme" data-faye-theme={scope.themeId} data-faye-scheme={scope.scheme} data-faye-density={scope.density} data-faye-isolate="true" dir={scope.direction} style={{ display: 'contents', ...scope.variables, '--faye-layer-offset': depth * 100 } as CSSProperties}>{children}</div></OverlayDepthContext.Provider>;
}
export function ComponentStyleScope({ name, variants, children }: {
    name: string;
    variants: Readonly<Record<string, string>>;
    children: ReactNode;
}) { const parent = useContext(localVariantsContext); const value = useMemo(() => ({ ...parent, [name]: { ...parent[name], ...variants } }), [parent, name, variants]); return <localVariantsContext.Provider value={value}>{children}</localVariantsContext.Provider>; }
export function useComponentStyle(name: string, part = 'root', instance: Readonly<Record<string, string | undefined>> = {}) {
    const profile = useContext(ConfigurationContext).profiles[name];
    const locals = useContext(localVariantsContext)[name];
    const variants: Record<string, string> = {};
    for (const [k, v] of Object.entries(profile?.defaults ?? {}))
        if (typeof v === 'string')
            variants[k] = v;
    Object.assign(variants, locals);
    for (const [k, v] of Object.entries(instance))
        if (v !== undefined)
            variants[k] = v;
    return { className: profile?.classes[part], variants, attributes: Object.fromEntries(Object.entries(variants).map(([key, value]) => [`data-${key}`, value])) };
}
export function useConfiguredProps<T extends object>(name: string, part: string, props: T): T { const settings = useContext(SettingsContext)[name]?.parts[part]; return mergeConfiguredProps(settings, props); }
