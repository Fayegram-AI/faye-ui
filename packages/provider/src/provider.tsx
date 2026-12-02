'use client';
import './_focus.css';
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
import { mergeInteractionOptions, resolveInteractionOptions, type InteractionOptions } from '@fayegram-ai/contracts/interaction';
import { resolveAccessibility, accessibilityAttributes, defaultAccessibility, type AccessibilityOptions, type AccessibilityPreferences } from '@fayegram-ai/contracts/accessibility';
import { useHostedFocus } from './_focus-host.js';
import { connectFocusPolicy, refreshFocusPolicy } from './_focus-policy.js';
import { useDocumentInputModality, type InputModality } from './_input-modality.js';
export type { InputModality } from './_input-modality.js';
import { useSystemContrast, type SystemContrast } from './_system-contrast.js';
const InteractionContext = createContext<InteractionOptions>({});
export type TokenVariables = Readonly<Record<`--faye-ui-${string}`, string>>;
export interface VisualScope {
    scheme: Scheme;
    density: Density;
    direction: Direction;
    themeId: string;
    axes: AxisSelection;
    motion: 'system' | 'reduced';
    accessibility?: AccessibilityPreferences;
    systemContrast?: SystemContrast;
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
function useFocusPolicy(ownerDocument: Document | undefined, focus: AccessibilityPreferences['focus']) {
    useEffect(() => connectFocusPolicy(ownerDocument ?? document), [ownerDocument]);
    useEffect(() => { refreshFocusPolicy(ownerDocument ?? document); }, [ownerDocument, focus]);
}
const emptyCatalogs: readonly MessageCatalog[] = Object.freeze([]);
const emptyAxes: AxisSelection = Object.freeze({});
const emptySettings: readonly ComponentSettings[] = Object.freeze([]);
const SettingsContext = createContext<Readonly<Record<string, ComponentSettings>>>({});
const emptyProfiles: readonly ComponentProfile[] = Object.freeze([]);
const OverlayDepthContext = createContext(0);
const emptyVariables: TokenVariables = Object.freeze({});
const defaultScope: VisualScope = { scheme: 'light', density: 'comfortable', direction: 'ltr', themeId: 'faye-ui', axes: emptyAxes, motion: 'system', accessibility: defaultAccessibility, variables: emptyVariables, isolate: false };
const VisualContext = createContext<VisualScope>(defaultScope);
const EnvironmentContext = /* @__PURE__ */ createContext<Environment & { message: MessageFormatter }>({ locale: 'en', message: /* @__PURE__ */ createMessageFormatter() });
const ConfigurationContext = createContext<ComponentConfiguration>({ profiles: {} });
const PreferenceContext = createContext<PreferenceStore | null>(null);
const localVariantsContext = createContext<Readonly<Record<string, Readonly<Record<string, string>>>>>({});
export interface FayeUIProviderProps {
    accessibility?: AccessibilityOptions;
    interaction?: InteractionOptions;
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
export function FayeUIProvider({ accessibility, interaction, children, initialPreference = 'system', serverScheme = 'light', storageKey, store: externalStore, density = 'comfortable', direction = 'ltr', locale = 'en', catalogs = emptyCatalogs, themeId = 'faye-ui', axes = emptyAxes, motion = 'system', variables = emptyVariables, profiles = emptyProfiles, settings = emptySettings, ownerDocument, portalContainer, nonce, applyToDocument = true }: FayeUIProviderProps) {
    if (ownerDocument && portalContainer && portalContainer.ownerDocument !== ownerDocument)
        throw new Error('FayeUIProvider: portalContainer belongs to a different owner document');
    const parentEnvironment = useEnvironment();
    const parentProvider = useContext(PreferenceContext);
    ownerDocument = ownerDocument ?? portalContainer?.ownerDocument ?? parentEnvironment.ownerDocument;
    const parent = useContext(VisualContext);
    const sameDocument = (ownerDocument ?? globalThis.document) === (parentEnvironment.ownerDocument ?? globalThis.document);
    const nested = parentProvider !== null && sameDocument;
    const ownsDocument = applyToDocument && !nested;
    const hostedFocus = useHostedFocus(nested ? undefined : ownerDocument ?? globalThis.document, !applyToDocument);
    const rootFocus = hostedFocus ?? (nested ? parent.accessibility?.focus : accessibility?.focus) ?? 'auto';
    const accessibilityValue = useMemo(() => resolveAccessibility(parent.accessibility, accessibility,
        { focus: rootFocus }), [parent.accessibility, accessibility, rootFocus]);
    axisAttributes(axes);
    const systemContrast = useSystemContrast(ownerDocument);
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
        if (!ownsDocument)
            return;
        const lease = createDocumentTheme((ownerDocument ?? document).documentElement);
        documentTheme.current = lease;
        return () => {
            documentTheme.current = null;
            lease.dispose();
        };
    }, [ownsDocument, ownerDocument, store]);
    useEffect(() => {
        // connect() may have resolved browser preference since the hydration snapshot.
        documentTheme.current?.update({ themeId, scheme: store.getSnapshot().scheme,
            density, direction, axes, motion, accessibility: accessibilityValue, systemContrast, variables });
    }, [ownsDocument, ownerDocument, store, snapshot.scheme, density, direction, themeId, variables, axes, motion, accessibilityValue, systemContrast]);
    useFocusPolicy(ownerDocument, accessibilityValue.focus);
    const visual = useMemo(() => ({ scheme: snapshot.scheme, density, direction, themeId, axes, motion, accessibility: accessibilityValue, systemContrast, variables, isolate: false }), [snapshot.scheme, density, direction, themeId, axes, motion, accessibilityValue, systemContrast, variables]);
    const environment = useMemo(() => ({ ownerDocument, portalContainer, nonce, locale, message: createMessageFormatter(locale, catalogs) }), [ownerDocument, portalContainer, nonce, locale, catalogs]);
    const interactionValue = useMemo(() => mergeInteractionOptions(interaction), [interaction]);
    const settingsValue = useMemo(() => mergeComponentSettings({}, settings), [settings]);
    const configuration = useMemo(() => ({ profiles: mergeComponentProfiles({}, profiles) }), [profiles]);
    return <InteractionContext.Provider value={interactionValue}><SettingsContext.Provider value={settingsValue}><PreferenceContext.Provider value={store}><EnvironmentContext.Provider value={environment}><ConfigurationContext.Provider value={configuration}><VisualContext.Provider value={visual}><CSPProvider nonce={nonce}><DirectionProvider direction={direction}>{children}</DirectionProvider></CSPProvider></VisualContext.Provider></ConfigurationContext.Provider></EnvironmentContext.Provider></PreferenceContext.Provider></SettingsContext.Provider></InteractionContext.Provider>;
}
export function useColorScheme() {
    const store = useContext(PreferenceContext);
    if (!store)
        throw new Error('useColorScheme requires FayeUIProvider');
    const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
    return { ...snapshot, setPreference: store.setPreference };
}
export function useEnvironment() { return useContext(EnvironmentContext); }
export function useVisualScope(): VisualScope {
    const scope = useContext(VisualContext);
    const document = useEnvironment().ownerDocument ?? globalThis.document;
    const focus = useHostedFocus(scope === defaultScope ? document : undefined, true);
    return useMemo(() => focus && focus !== scope.accessibility?.focus
        ? { ...scope, accessibility: resolveAccessibility(scope.accessibility, { focus }) } : scope, [scope, focus]);
}
/** Read-only effective preferences; applications own updates and persistence. */
export function useAccessibilityPreferences(): AccessibilityPreferences { return useVisualScope().accessibility ?? defaultAccessibility; }
/** Reports navigation input shared with explicitly hosted same-origin documents. */
export function useInputModality(ownerDocument?: Document): InputModality {
    const environment = useEnvironment();
    return useDocumentInputModality(ownerDocument ?? environment.ownerDocument ?? (typeof document === 'undefined' ? undefined : document));
}
export interface ThemeScopeProps extends HTMLAttributes<HTMLDivElement> {
    accessibility?: AccessibilityOptions;
    interaction?: InteractionOptions;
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
export function ThemeScope({ accessibility, interaction, scheme, density, direction, themeId, axes, motion, variables, mode = 'extend', profiles, settings, children, style, className, ...props }: ThemeScopeProps) {
    const parentInteraction = useContext(InteractionContext);
    const interactionValue = useMemo(() => mergeInteractionOptions(mode === 'isolate' ? undefined : parentInteraction, interaction), [mode, parentInteraction, interaction]);
    const parent = useVisualScope();
    const environment = useEnvironment();
    useFocusPolicy(environment.ownerDocument, parent.accessibility?.focus ?? 'auto');
    const systemContrast = useSystemContrast(environment.ownerDocument);
    const parentConfiguration = useContext(ConfigurationContext);
    const parentSettings = useContext(SettingsContext);
    const visual = useMemo<VisualScope>(() => ({ scheme: scheme ?? parent.scheme, density: density ?? parent.density, direction: direction ?? parent.direction, themeId: themeId ?? parent.themeId, axes: mode === 'isolate' ? (axes ?? emptyAxes) : { ...parent.axes, ...axes }, motion: motion ?? parent.motion, accessibility: resolveAccessibility(parent.accessibility, accessibility, { focus: parent.accessibility?.focus ?? 'auto' }), systemContrast, variables: mode === 'isolate' ? (variables ?? emptyVariables) : { ...parent.variables, ...variables }, isolate: mode === 'isolate' }), [scheme, density, direction, themeId, axes, motion, accessibility, systemContrast, variables, mode, parent]);
    const configuration = useMemo(() => ({ profiles: mergeComponentProfiles(mode === 'isolate' ? {} : parentConfiguration.profiles, profiles ?? emptyProfiles) }), [profiles, parentConfiguration, mode]);
    const localSettings = useMemo(() => mergeComponentSettings(mode === 'isolate' ? {} : parentSettings, settings ?? emptySettings), [mode, parentSettings, settings]);
    return <InteractionContext.Provider value={interactionValue}><SettingsContext.Provider value={localSettings}><ConfigurationContext.Provider value={configuration}><VisualContext.Provider value={visual}><DirectionProvider direction={visual.direction}><div {...props} {...axisAttributes(visual.axes)} {...accessibilityAttributes(visual.accessibility)} data-faye-ui-system-contrast={visual.systemContrast} data-faye-ui-motion={visual.motion === 'reduced' ? 'reduced' : undefined} className={['faye-ui-root', className].filter(Boolean).join(' ')} data-faye-ui-theme={visual.themeId} data-faye-ui-scheme={visual.scheme} data-faye-ui-density={visual.density} data-faye-ui-isolate={visual.isolate || undefined} dir={visual.direction} style={{ ...visual.variables, ...style } as CSSProperties}>{children}</div></DirectionProvider></VisualContext.Provider></ConfigurationContext.Provider></SettingsContext.Provider></InteractionContext.Provider>;
}
/** Preserve the active theme in a portal. */
export function PortalTheme({ children }: {
    children: ReactNode;
}) {
    const scope = useVisualScope();
    const environment = useEnvironment();
    useFocusPolicy(environment.ownerDocument, scope.accessibility?.focus ?? 'auto');
    const depth = useContext(OverlayDepthContext) + 1;
    return <OverlayDepthContext.Provider value={depth}><div {...axisAttributes(scope.axes)} {...accessibilityAttributes(scope.accessibility)} data-faye-ui-system-contrast={scope.systemContrast} data-faye-ui-motion={scope.motion === 'reduced' ? 'reduced' : undefined} className="faye-ui-root faye-ui-portal-theme" data-faye-ui-theme={scope.themeId} data-faye-ui-scheme={scope.scheme} data-faye-ui-density={scope.density} data-faye-ui-isolate="true" dir={scope.direction} style={{ display: 'contents', ...scope.variables, '--faye-ui-layer-offset': `calc(${depth} * var(--faye-ui-z-layer-step))` } as CSSProperties}>{children}</div></OverlayDepthContext.Provider>;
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

/** Read the data attributes and styles for a control's track effects. */
export function useInteractionVisuals(options?: InteractionOptions) {
    const inherited = useContext(InteractionContext);
    const resolved = resolveInteractionOptions(mergeInteractionOptions(inherited, options));
    const presetScale = { standard: 'var(--faye-ui-interaction-track-scale-standard)', enhanced: 'var(--faye-ui-interaction-track-scale-enhanced)' }[resolved.level];
    return {
        attributes: {
            'data-faye-ui-interaction-variant': resolved.variant,
            'data-faye-ui-interaction-level': resolved.level,
            'data-faye-ui-track-effect': resolved.track,
            'data-faye-ui-track-highlight': resolved.highlight || undefined,
        },
        style: {
            '--_interaction-max-scale': resolved.track === 'expand' ? `clamp(1,${resolved.scale ?? presetScale},2)` : '1',
            '--_interaction-duration': resolved.duration === undefined ? 'var(--faye-ui-motion-fast)' : `${resolved.duration}ms`,
        } as CSSProperties,
    };
}
