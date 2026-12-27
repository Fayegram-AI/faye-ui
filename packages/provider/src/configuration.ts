import { assertIdentifier } from '@fayegram-ai/contracts';
import type { ComponentPropsWithRef, ElementType } from 'react';
import { assertSettingsDefaults, type ComponentDefaults, type ComponentSettings } from './configuration-utils.js';
export { mergeConfiguredProps, mergeComponentSettings, type ComponentDefaults, type ComponentSettings } from './configuration-utils.js';
/** Typed code-bound defaults; never serialize executable settings through an RSC boundary. */
export function componentSettings<C extends ElementType>(component: string, part: string, _type: C, defaults: ComponentDefaults<ComponentPropsWithRef<C>>): ComponentSettings {
    assertIdentifier(component, 'settings.component');
    assertIdentifier(part, 'settings.part');
    assertSettingsDefaults(defaults as Readonly<Record<string, unknown>>);
    return { component, parts: { [part]: defaults as Readonly<Record<string, unknown>> } };
}
