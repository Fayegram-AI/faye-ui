'use client';
import { createContext, useContext, useMemo, useState, useEffect, useRef, useSyncExternalStore, type ReactNode, type CSSProperties, type HTMLAttributes } from 'react';
import { createMessageFormatter, type MessageCatalog, type MessageFormatter } from './messages.js';
import { CSPProvider } from '@base-ui/react/csp-provider';
import { DirectionProvider } from '@base-ui/react/direction-provider';
import type { VisualVariants } from '@fayegram-ai/contracts/visual-variants';
import { axisAttributes, type AxisSelection } from '@fayegram-ai/contracts/scope';
import type { ColorPreference, Scheme, Density, Direction, ComponentProfile } from '@fayegram-ai/contracts';
import { mergeConfiguredProps, mergeComponentSettings, type ComponentSettings } from './configuration.js';
import { mergeComponentProfiles, mergeVariantValues } from './profiles.js';
import { createPreferenceStore, type PreferenceStore } from './preferences.js';
import { createDocumentTheme, type DocumentThemeLease } from './document-theme.js';
export type TokenVariables = Readonly<Record<`--faye-ui-${string}`, string>>;
export interface VisualScope {
    scheme: Scheme;
    density: Density;
    direction: Direction;
    themeId: string;
    axes: AxisSelection;
    motion: 'system' | 'reduced';
    variables: TokenVariables;
    isolate: boolean;
}
export interface Environment {
    ownerDocument?: Document;
    portalContainer?: HTMLElement | ShadowRoot;
    nonce?: string;
    locale: string;
    message?: MessageFormatter;
}
export interface ComponentConfiguration {
    profiles: Readonly<Record<string, ComponentProfile>>;
}
const emptyCatalogs: readonly MessageCatalog[] = Object.freeze([]);
const emptyAxes: AxisSelection = Object.freeze({});
const emptySettings: readonly ComponentSettings[] = Object.freeze([]);
const SettingsContext = createContext<Readonly<Record<string, ComponentSettings>>>({});
const emptyProfiles: readonly ComponentProfile[] = Object.freeze([]);
const OverlayDepthContext = createContext(0);
const emptyVariables: TokenVariables = Object.freeze({});
const defaultScope: VisualScope = { scheme: 'light', density: 'comfortable', direction: 'ltr', themeId: 'faye-ui', axes: emptyAxes, motion: 'system', variables: emptyVariables, isolate: false };
const VisualContext = createContext<VisualScope>(defaultScope);
const EnvironmentContext = /* @__PURE__ */ createContext<Environment & { message: MessageFormatter }>({ locale: 'en', message: /* @__PURE__ */ createMessageFormatter() });
const ConfigurationContext = createContext<ComponentConfiguration>({ profiles: {} });
const PreferenceContext = createContext<PreferenceStore | null>(null);
const localVariantsContext = createContext<Readonly<Record<string, Readonly<Record<string, string>>>>>({});
export interface FayeUIProviderProps {
    children: ReactNode;
    initialPreference?: ColorPreference;
    serverScheme?: Scheme;
    storageKey?: string;
    store?: PreferenceStore;
    density?: Density;
    direction?: Direction;
    locale?: string;
    catalogs?: readonly MessageCatalog[];
    themeId?: string;
    axes?: AxisSelection;
    motion?: 'system' | 'reduced';
    variables?: TokenVariables;
    profiles?: readonly ComponentProfile[];
    settings?: readonly ComponentSettings[];
    ownerDocument?: Document;
    portalContainer?: HTMLElement | ShadowRoot;
    nonce?: string;
    /** Set false when another root already owns the document theme. */
    applyToDocument?: boolean;
}
export function FayeUIProvider({ children, initialPreference = 'system', serverScheme = 'light', storageKey, store: externalStore, density = 'comfortable', direction = 'ltr', locale = 'en', catalogs = emptyCatalogs, themeId = 'faye-ui', axes = emptyAxes, motion = 'system', variables = emptyVariables, profiles = emptyProfiles, settings = emptySettings, ownerDocument, portalContainer, nonce, applyToDocument = true }: FayeUIProviderProps) {
    if (ownerDocument && portalContainer && portalContainer.ownerDocument !== ownerDocument)
        throw new Error('FayeUIProvider: portalContainer belongs to a different owner document');
    ownerDocument = ownerDocument ?? portalContainer?.ownerDocument;
    axisAttributes(axes);
    const [ownedStore] = useState(() => createPreferenceStore(initialPreference, serverScheme, storageKey));
    const store = externalStore ?? ownedStore;
    const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
    useEffect(() => {
        const view = ownerDocument ? ownerDocument.defaultView : window;
        if (!view)
            throw new Error('FayeUIProvider requires a live owner document');
        return store.connect(view);
    }, [store, ownerDocument]);
    const documentTheme = useRef<DocumentThemeLease | null>(null);
    useEffect(() => {
        if (!applyToDocument)
            return;
        const lease = createDocumentTheme((ownerDocument ?? document).documentElement);
        documentTheme.current = lease;
        return () => {
            documentTheme.current = null;
            lease.dispose();
        };
    }, [applyToDocument, ownerDocument, store]);
    useEffect(() => {
        // connect() may have resolved browser preference since the hydration snapshot.
        documentTheme.current?.update({ themeId, scheme: store.getSnapshot().scheme,
            density, direction, axes, motion, variables });
    }, [applyToDocument, ownerDocument, store, snapshot.scheme, density, direction, themeId, variables, axes, motion]);
    const visual = useMemo(() => ({ scheme: snapshot.scheme, density, direction, themeId, axes, motion, variables, isolate: false }), [snapshot.scheme, density, direction, themeId, axes, motion, variables]);
    const environment = useMemo(() => ({ ownerDocument, portalContainer, nonce, locale, message: createMessageFormatter(locale, catalogs) }), [ownerDocument, portalContainer, nonce, locale, catalogs]);
    const settingsValue = useMemo(() => mergeComponentSettings({}, settings), [settings]);
    const configuration = useMemo(() => ({ profiles: mergeComponentProfiles({}, profiles) }), [profiles]);
    return <SettingsContext.Provider value={settingsValue}><PreferenceContext.Provider value={store}><EnvironmentContext.Provider value={environment}><ConfigurationContext.Provider value={configuration}><VisualContext.Provider value={visual}><CSPProvider nonce={nonce}><DirectionProvider direction={direction}>{children}</DirectionProvider></CSPProvider></VisualContext.Provider></ConfigurationContext.Provider></EnvironmentContext.Provider></PreferenceContext.Provider></SettingsContext.Provider>;
}
export function useColorScheme() {
    const store = useContext(PreferenceContext);
    if (!store)
        throw new Error('useColorScheme requires FayeUIProvider');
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
    axes?: AxisSelection;
    motion?: 'system' | 'reduced';
    variables?: TokenVariables;
    mode?: 'extend' | 'isolate';
    profiles?: readonly ComponentProfile[];
    settings?: readonly ComponentSettings[];
}
export function ThemeScope({ scheme, density, direction, themeId, axes, motion, variables, mode = 'extend', profiles, settings, children, style, className, ...props }: ThemeScopeProps) {
    const parent = useVisualScope();
    const parentConfiguration = useContext(ConfigurationContext);
    const parentSettings = useContext(SettingsContext);
    const visual = useMemo<VisualScope>(() => ({ scheme: scheme ?? parent.scheme, density: density ?? parent.density, direction: direction ?? parent.direction, themeId: themeId ?? parent.themeId, axes: mode === 'isolate' ? (axes ?? emptyAxes) : { ...parent.axes, ...axes }, motion: motion ?? parent.motion, variables: mode === 'isolate' ? (variables ?? emptyVariables) : { ...parent.variables, ...variables }, isolate: mode === 'isolate' }), [scheme, density, direction, themeId, axes, motion, variables, mode, parent]);
    const configuration = useMemo(() => ({ profiles: mergeComponentProfiles(mode === 'isolate' ? {} : parentConfiguration.profiles, profiles ?? emptyProfiles) }), [profiles, parentConfiguration, mode]);
    const localSettings = useMemo(() => mergeComponentSettings(mode === 'isolate' ? {} : parentSettings, settings ?? emptySettings), [mode, parentSettings, settings]);
    return <SettingsContext.Provider value={localSettings}><ConfigurationContext.Provider value={configuration}><VisualContext.Provider value={visual}><DirectionProvider direction={visual.direction}><div {...props} {...axisAttributes(visual.axes)} data-faye-ui-motion={visual.motion === 'reduced' ? 'reduced' : undefined} className={['faye-ui-root', className].filter(Boolean).join(' ')} data-faye-ui-theme={visual.themeId} data-faye-ui-scheme={visual.scheme} data-faye-ui-density={visual.density} data-faye-ui-isolate={visual.isolate || undefined} dir={visual.direction} style={{ ...visual.variables, ...style } as CSSProperties}>{children}</div></DirectionProvider></VisualContext.Provider></ConfigurationContext.Provider></SettingsContext.Provider>;
}
/** Preserve the active theme in a portal. */
export function PortalTheme({ children }: {
    children: ReactNode;
}) {
    const scope = useVisualScope();
    const depth = useContext(OverlayDepthContext) + 1;
    return <OverlayDepthContext.Provider value={depth}><div {...axisAttributes(scope.axes)} data-faye-ui-motion={scope.motion === 'reduced' ? 'reduced' : undefined} className="faye-ui-root faye-ui-portal-theme" data-faye-ui-theme={scope.themeId} data-faye-ui-scheme={scope.scheme} data-faye-ui-density={scope.density} data-faye-ui-isolate="true" dir={scope.direction} style={{ display: 'contents', ...scope.variables, '--faye-ui-layer-offset': `calc(${depth} * var(--faye-ui-z-layer-step))` } as CSSProperties}>{children}</div></OverlayDepthContext.Provider>;
}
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
