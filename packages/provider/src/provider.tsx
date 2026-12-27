'use client';
import './_focus.css';
import { createContext, useContext, useMemo, useState, useEffect, useRef, useSyncExternalStore, type ReactNode, type CSSProperties, type HTMLAttributes } from 'react';
import { createMessageFormatter, type MessageCatalog } from './messages.js';
import { CSPProvider } from '@base-ui/react/csp-provider';
import { DirectionProvider } from '@base-ui/react/direction-provider';
import { axisAttributes, type AxisSelection } from '@fayegram-ai/contracts/scope';
import type { ColorPreference, Scheme, Density, Direction, ComponentProfile } from '@fayegram-ai/contracts';
import { mergeComponentSettings, type ComponentSettings } from './configuration.js';
import { mergeComponentProfiles } from './profiles.js';
import { SettingsContext, ConfigurationContext } from './_component-context.js';
import { InteractionContext, VisualContext, EnvironmentContext, emptyAxes, emptyVariables, useEnvironment, useVisualScope, usePortalContainer, type PortalContainer, type VisualScope, type TokenVariables } from './_environment-context.js';
export { useEnvironment, useVisualScope, useAccessibilityPreferences, useInputModality, useInteractionVisuals } from './_environment-context.js';
export type { Environment, VisualScope, TokenVariables, InputModality, PortalContainer } from './_environment-context.js';
export { ComponentStyleScope, useComponentStyle, useConfiguredProps } from './_component-context.js';
export type { ComponentConfiguration } from './_component-context.js';
import { createPreferenceStore, type PreferenceStore } from './preferences.js';
import { createDocumentTheme, type DocumentThemeLease } from './document-theme.js';
import { mergeInteractionOptions, type InteractionOptions } from '@fayegram-ai/contracts/interaction';
import { resolveAccessibility, accessibilityAttributes, type AccessibilityOptions, type AccessibilityPreferences } from '@fayegram-ai/contracts/accessibility';
import { useHostedFocus } from './_focus-host.js';
import { connectFocusPolicy, refreshFocusPolicy } from './_focus-policy.js';
import { useSystemContrast } from './_system-contrast.js';
function useFocusPolicy(ownerDocument: Document | undefined, focus: AccessibilityPreferences['focus']) {
    useEffect(() => connectFocusPolicy(ownerDocument ?? document), [ownerDocument]);
    useEffect(() => { refreshFocusPolicy(ownerDocument ?? document); }, [ownerDocument, focus]);
}
const emptyCatalogs: readonly MessageCatalog[] = Object.freeze([]);
const emptySettings: readonly ComponentSettings[] = Object.freeze([]);
const emptyProfiles: readonly ComponentProfile[] = Object.freeze([]);
const OverlayDepthContext = createContext(0);
const PreferenceContext = createContext<PreferenceStore | null>(null);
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
/** Resolve a portal destination and carry the current theme to its children.
 * An omitted container inherits the provider's destination. A null container
 * waits for a host, including when a parent ref is still being attached. */
export function useThemedPortalProps<Props extends {
    container?: PortalContainer;
    children?: ReactNode;
}>({ container, children, ...props }: Props) {
    return { ...props, container: usePortalContainer(container), children: <PortalTheme>{children}</PortalTheme> };
}

/** Preserve the active theme and accessibility preferences in a portal. */
export function PortalTheme({ children }: {
    children: ReactNode;
}) {
    const scope = useVisualScope();
    const environment = useEnvironment();
    useFocusPolicy(environment.ownerDocument, scope.accessibility?.focus ?? 'auto');
    const depth = useContext(OverlayDepthContext) + 1;
    return <OverlayDepthContext.Provider value={depth}><div {...axisAttributes(scope.axes)} {...accessibilityAttributes(scope.accessibility)} data-faye-ui-system-contrast={scope.systemContrast} data-faye-ui-motion={scope.motion === 'reduced' ? 'reduced' : undefined} className="faye-ui-root faye-ui-portal-theme" data-faye-ui-theme={scope.themeId} data-faye-ui-scheme={scope.scheme} data-faye-ui-density={scope.density} data-faye-ui-isolate="true" dir={scope.direction} style={{ display: 'contents', ...scope.variables, '--faye-ui-layer-offset': `calc(${depth} * var(--faye-ui-z-layer-step))` } as CSSProperties}>{children}</div></OverlayDepthContext.Provider>;
}
