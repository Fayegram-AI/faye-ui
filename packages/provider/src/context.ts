'use client';
/** Context-only component APIs. Provider ownership and CSS remain in provider. */
export { ComponentStyleScope, useComponentStyle, useConfiguredProps } from './_component-context.js';
export type { ComponentConfiguration } from './_component-context.js';
export { useEnvironment, useVisualScope, useAccessibilityPreferences, useInputModality, useInteractionVisuals } from './_environment-context.js';
export type { Environment, VisualScope, TokenVariables, InputModality } from './_environment-context.js';
