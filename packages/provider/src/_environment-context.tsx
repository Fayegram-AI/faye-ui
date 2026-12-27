'use client';
import { createContext, useContext, useEffect, useMemo, useState, type CSSProperties, type RefObject } from 'react';
import { createMessageFormatter, type MessageFormatter } from './messages.js';
import type { AxisSelection } from '@fayegram-ai/contracts/scope';
import type { Scheme, Density, Direction } from '@fayegram-ai/contracts';
import { mergeInteractionOptions, resolveInteractionOptions, type InteractionOptions } from '@fayegram-ai/contracts/interaction';
import { resolveAccessibility, defaultAccessibility, type AccessibilityPreferences } from '@fayegram-ai/contracts/accessibility';
import { useHostedFocus } from './_focus-host.js';
import { useDocumentInputModality, type InputModality } from './_input-modality.js';
import type { SystemContrast } from './_system-contrast.js';
export type { InputModality } from './_input-modality.js';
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
// Context identity is shared with providers; readers do not import provider CSS
// or install document-level theme/focus ownership.
export const InteractionContext = createContext<InteractionOptions>({});
export const emptyAxes: AxisSelection = Object.freeze({});
export const emptyVariables: TokenVariables = Object.freeze({});
const defaultScope: VisualScope = { scheme: 'light', density: 'comfortable', direction: 'ltr', themeId: 'faye-ui', axes: emptyAxes, motion: 'system', accessibility: defaultAccessibility, variables: emptyVariables, isolate: false };
export const VisualContext = createContext<VisualScope>(defaultScope);
export const EnvironmentContext = /* @__PURE__ */ createContext<Environment & {
    message: MessageFormatter;
}>({ locale: 'en', message: /* @__PURE__ */ createMessageFormatter() });
export function useEnvironment() { return useContext(EnvironmentContext); }

type PortalTarget = HTMLElement | ShadowRoot;
type PortalRef = RefObject<PortalTarget | null>;
/** A portal host, a ref to its host, or null while the host is unavailable. */
export type PortalContainer = PortalTarget | PortalRef | null;

/** Resolve the portal host after React attaches ancestor refs. Passing null
 * waits for a host, while an omitted container uses the current environment. */
export function usePortalContainer(container?: PortalContainer) {
    const environment = useEnvironment();
    const ref = container && 'current' in container ? container : null;
    const [resolved, setResolved] = useState<{ ref: PortalRef; node: PortalTarget | null }>();
    useEffect(() => {
        // A parent may replace the element while retaining the same ref.
        if (ref && (ref !== resolved?.ref || ref.current !== resolved.node)) setResolved({ ref, node: ref.current });
    });
    if (container === undefined) return environment.portalContainer ?? environment.ownerDocument?.body;
    if (!container || !('current' in container)) return container;
    return resolved?.ref === container ? resolved.node : null;
}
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
