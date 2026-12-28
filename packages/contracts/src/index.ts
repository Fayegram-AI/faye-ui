/** Portable contracts. This package has no React, DOM, styling or component imports. */
export type { InteractionOptions, InteractionVariant, InteractionLevel, TrackInteractionEffect, InteractionVariantOverrides } from './interaction.js';
export type { IconAttribute, IconAttributes, IconNode, IconDefinition } from './icon.js';
export const SCHEMA_VERSION = 1 as const;
export type Scheme = 'light' | 'dark';
export type ColorPreference = Scheme | 'system';
export type Density = 'comfortable' | 'compact';
export type Direction = 'ltr' | 'rtl';
export type TokenType = 'color' | 'length' | 'duration' | 'number' | 'fontFamily' | 'fontWeight' | 'shadow' | 'easing' | 'string';
export type TokenValue = string | number;
export interface TokenReference {
    readonly $ref: string;
}
export interface TokenDefinition {
    readonly $type: TokenType;
    readonly $value: TokenValue | TokenReference;
    readonly description?: string;
}
export type TokenSet = Readonly<Record<string, TokenDefinition>>;
export interface TokenSpec {
    readonly type: TokenType;
    readonly description: string;
    readonly runtime?: boolean;
}
export type TokenContract = Readonly<Record<string, TokenSpec>>;
export interface ThemeAxis {
    readonly default: string;
    readonly values: Readonly<Record<string, TokenSet>>;
}
export type ThemeAxes = Readonly<Record<string, ThemeAxis>>;
export interface ThemeCondition {
    readonly id: string;
    readonly when: {
        readonly scheme?: Scheme;
        readonly density?: Density;
        readonly axes?: Readonly<Record<string, string>>;
    };
    readonly tokens: TokenSet;
}
export interface ThemeDefinition {
    readonly schemaVersion: 1;
    readonly id: string;
    readonly tokens: TokenSet;
    readonly schemes?: Readonly<Partial<Record<Scheme, TokenSet>>>;
    readonly densities?: Readonly<Partial<Record<Density, TokenSet>>>;
    readonly axes?: ThemeAxes;
    readonly conditions?: readonly ThemeCondition[];
}
export interface ResolvedTheme {
    readonly schemaVersion: 1;
    readonly id: string;
    readonly scheme: Scheme;
    readonly density: Density;
    readonly axes: Readonly<Record<string, string>>;
    readonly values: Readonly<Record<string, TokenValue>>;
    readonly types: Readonly<Record<string, TokenType>>;
}
export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | readonly JsonValue[] | {
    readonly [key: string]: JsonValue;
};
export type StyleValue = string | number | {
    readonly token: string;
};
export type Declarations = Readonly<Record<string, StyleValue>>;
export type PseudoState = 'hover' | 'active' | 'focus-visible' | 'disabled' | 'checked' | 'selected' | 'open' | 'invalid';
export interface ComponentDescriptor {
    readonly schemaVersion: 1;
    readonly name: string;
    readonly parts: readonly string[];
    readonly variants?: Readonly<Record<string, readonly string[]>>;
    readonly states?: readonly PseudoState[];
    readonly defaults?: Readonly<Record<string, JsonPrimitive>>;
}
export interface StyleRule {
    readonly id: string;
    readonly part: string;
    readonly when?: Readonly<Record<string, string>>;
    readonly state?: PseudoState;
    /** Named breakpoint. Query structure is compiled, not a runtime CSS variable. */
    readonly breakpoint?: string;
    /** Select print or screen without injecting an arbitrary media query. */
    readonly media?: 'print' | 'screen';
    readonly container?: {
        readonly name?: string;
        readonly minWidth?: string;
        readonly maxWidth?: string;
    };
    readonly declarations: Declarations;
}
export interface ComponentSheet {
    readonly schemaVersion: 1;
    readonly id: string;
    readonly component: string;
    readonly defaults?: Readonly<Record<string, JsonPrimitive>>;
    readonly rules: readonly StyleRule[];
}
export interface SheetPatch {
    readonly defaults?: Readonly<Record<string, JsonPrimitive>>;
    readonly removeDefaults?: readonly string[];
    readonly removeRules?: readonly string[];
    readonly rules?: readonly StyleRule[];
}
export interface ComponentProfile {
    readonly schemaVersion: 1;
    readonly id: string;
    readonly component: string;
    readonly classes: Readonly<Record<string, string>>;
    readonly defaults: Readonly<Record<string, JsonPrimitive>>;
}
export interface CompiledSheet {
    readonly css: string;
    readonly profile: ComponentProfile;
    readonly provenance: Readonly<Record<string, string>>;
}
export interface ExtensionDescriptor {
    readonly schemaVersion: 1;
    readonly name: string;
    readonly version: string;
    readonly contractVersion: 1;
    readonly components: readonly ComponentDescriptor[];
    readonly tokens?: TokenContract;
    readonly styles: readonly string[];
}
export class ContractError extends Error {
    constructor(readonly path: string, message: string) { super(`${path}: ${message}`); this.name = 'ContractError'; }
}
// Variant choices are quoted attribute values. A size such as 2xl is
// valid there, while names used for keys and selectors start with a letter.
function isVariantChoice(value: unknown): value is string {
    return typeof value === 'string' && value.length <= 100 &&
        /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(value) && value !== 'constructor' && value !== 'prototype';
}

export function assertIdentifier(value: unknown, path: string): asserts value is string {
    if (!isVariantChoice(value) || !/^[a-z]/.test(value))
        throw new ContractError(path, 'expected a lowercase, namespaced identifier of at most 100 characters');
}
export function isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === 'object' && !Array.isArray(value) && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}
/** Validate shape before accessing properties of externally supplied JSON. */
export function assertRecord(value: unknown, path: string): asserts value is Record<string, unknown> {
    if (!isRecord(value))
        throw new ContractError(path, 'expected a plain object');
}
/** Token contracts are validated independently of theme implementations and extensions. */
export function validateTokenContract(schema: TokenContract): TokenContract {
    assertPortable(schema);
    assertRecord(schema, 'contract');
    const names = new Set<string>();
    const types = ['color', 'length', 'duration', 'number', 'fontFamily', 'fontWeight', 'shadow', 'easing', 'string'];
    for (const [key, spec] of Object.entries(schema)) {
        assertIdentifier(key, 'contract.token');
        assertRecord(spec, `contract.${key}`);
        if (!types.includes(spec.type) || typeof spec.description !== 'string' ||
            (spec.runtime !== undefined && typeof spec.runtime !== 'boolean') ||
            Object.keys(spec).some(k => !['type', 'description', 'runtime'].includes(k)))
            throw new ContractError(`contract.${key}`, 'invalid token specification');
        const cssName = key.replaceAll('.', '-');
        if (names.has(cssName))
            throw new ContractError('contract', `CSS variable name collision: ${cssName}`);
        names.add(cssName);
    }
    return schema;
}
// Figma's main sandbox has no TextEncoder. Count UTF-8 bytes without requiring
// browser globals; lone surrogates use the encoder's three-byte replacement.
function utf8ByteLength(source: string): number {
    let bytes = 0;
    for (const character of source) {
        const point = character.codePointAt(0)!;
        bytes += point <= 0x7f ? 1 : point <= 0x7ff ? 2 : point <= 0xffff ? 3 : 4;
    }
    return bytes;
}
/** Reject executable data, cyclic objects, prototype keys and excessively large inputs. */
export function assertPortable(value: unknown, maxBytes = 256000): asserts value is JsonValue {
    const seen = new WeakSet<object>();
    let nodes = 0;
    const walk = (item: unknown, path: string, depth: number): void => {
        if (++nodes > 20000 || depth > 32)
            throw new ContractError(path, 'input exceeds complexity limits');
        if (item === null || typeof item === 'boolean' || typeof item === 'string')
            return;
        if (typeof item === 'number' && Number.isFinite(item))
            return;
        if (typeof item !== 'object' || item === null)
            throw new ContractError(path, 'expected portable JSON data');
        if (seen.has(item))
            throw new ContractError(path, 'cyclic object or repeated object reference');
        seen.add(item);
        if (Object.getOwnPropertySymbols(item).length)
            throw new ContractError(path, 'symbol keys are not portable');
        if (Array.isArray(item)) {
            const descriptors = Object.getOwnPropertyDescriptors(item);
            for (const key of Object.keys(descriptors))
                if (key !== 'length' && !/^(0|[1-9]\d*)$/.test(key))
                    throw new ContractError(path, 'array properties are not portable');
            for (let i = 0; i < item.length; i++) {
                const descriptor = descriptors[String(i)];
                if (!descriptor || !('value' in descriptor))
                    throw new ContractError(path, 'sparse arrays and accessors are not portable');
                walk(descriptor.value, `${path}[${i}]`, depth + 1);
            }
        }
        else {
            if (!isRecord(item))
                throw new ContractError(path, 'expected a plain object');
            for (const [key, descriptor] of Object.entries(Object.getOwnPropertyDescriptors(item))) {
                if (['__proto__', 'prototype', 'constructor'].includes(key))
                    throw new ContractError(path, `forbidden key ${key}`);
                if (!descriptor.enumerable)
                    throw new ContractError(path, 'non-enumerable data is not portable');
                if (!('value' in descriptor))
                    throw new ContractError(path, 'accessors are not portable');
                walk(descriptor.value, `${path}.${key}`, depth + 1);
            }
        }
        seen.delete(item);
    };
    walk(value, '$', 0);
    if (utf8ByteLength(JSON.stringify(value)) > maxBytes)
        throw new ContractError('$', 'input exceeds byte limit');
}
export function parsePortable(source: string, maxBytes = 256000): JsonValue {
    if (utf8ByteLength(source) > maxBytes)
        throw new ContractError('$', 'input exceeds byte limit');
    let value: unknown;
    try {
        value = JSON.parse(source);
    }
    catch {
        throw new ContractError('$', 'invalid JSON');
    }
    assertPortable(value, maxBytes);
    return value;
}
export function deepFreeze<T>(value: T): Readonly<T> {
    const seen = new WeakSet<object>();
    const freeze = (item: unknown): void => {
        if (!item || typeof item !== 'object' || seen.has(item))
            return;
        seen.add(item);
        for (const child of Object.values(item))
            freeze(child);
        Object.freeze(item);
    };
    freeze(value);
    return value;
}
export function canonicalJson(value: unknown): string {
    assertPortable(value);
    const sort = (item: JsonValue): JsonValue => Array.isArray(item) ? item.map(sort) : isRecord(item) ? Object.fromEntries(Object.keys(item).sort().map(k => [k, sort(item[k] as JsonValue)])) : item;
    return JSON.stringify(sort(value));
}
export function validateDescriptor(value: ComponentDescriptor): ComponentDescriptor {
    assertPortable(value);
    assertRecord(value, 'component');
    assertIdentifier(value.name, 'component.name');
    if (value.schemaVersion !== 1)
        throw new ContractError('component.schemaVersion', 'unsupported schema');
    if (!Array.isArray(value.parts) || !value.parts.length)
        throw new ContractError('component.parts', 'at least one part is required');
    if (new Set(value.parts).size !== value.parts.length)
        throw new ContractError('component.parts', 'duplicate part');
    value.parts.forEach(p => {
        assertIdentifier(p, 'component.parts');
        if (p.includes('.'))
            throw new ContractError('component.parts', 'parts are flat identifiers');
    });
    if (Object.keys(value).some(k => !['schemaVersion', 'name', 'parts', 'variants', 'states', 'defaults'].includes(k)))
        throw new ContractError('component', 'unknown property');
    if (value.variants !== undefined)
        assertRecord(value.variants, 'component.variants');
    if (value.defaults !== undefined)
        assertRecord(value.defaults, 'component.defaults');
    for (const [key, choices] of Object.entries(value.variants ?? {})) {
        assertIdentifier(key, 'component.variants');
        if (key.includes('.'))
            throw new ContractError('component.variants', 'variant keys are flat identifiers');
        if (!Array.isArray(choices) || !choices.length || new Set(choices).size !== choices.length)
            throw new ContractError(`component.variants.${key}`, 'expected unique choices');
        if (!choices.every(isVariantChoice))
            throw new ContractError(`component.variants.${key}`, 'expected lowercase alphanumeric choices of at most 100 characters');
    }
    for (const [key, entry] of Object.entries(value.defaults ?? {}))
        if (!value.variants || !Object.hasOwn(value.variants, key) || !value.variants[key]?.includes(String(entry)))
            throw new ContractError('component.defaults', 'default must match a declared variant');
    const states = ['hover', 'active', 'focus-visible', 'disabled', 'checked', 'selected', 'open', 'invalid'];
    if (value.states && (!Array.isArray(value.states) || new Set(value.states).size !== value.states.length || value.states.some(state => !states.includes(state))))
        throw new ContractError('component.states', 'invalid or duplicated state');
    return deepFreeze(structuredClone(value));
}

/** Presentation preferences. Semantics and keyboard operation are always available. */
export interface AccessibilityOptions {
    readonly focus?: 'auto' | 'always';
    readonly hints?: 'auto' | 'always';
    readonly contrast?: 'system' | 'more';
}
export type AccessibilityPreferences = Readonly<Required<AccessibilityOptions>>;
export const defaultAccessibility: AccessibilityPreferences = /* @__PURE__ */ Object.freeze({ focus: 'auto', hints: 'auto', contrast: 'system' });

/** Undefined properties inherit; explicit auto/system restores automatic behavior. */
export function resolveAccessibility(...sources: readonly (AccessibilityOptions | undefined)[]): AccessibilityPreferences {
    const value = { ...defaultAccessibility };
    for (const source of sources) {
        if (source === undefined) continue;
        if (!source || typeof source !== 'object' || Array.isArray(source)) throw new TypeError('accessibility must be a configuration object');
        for (const [key, entry] of Object.entries(source)) {
            if (!['focus', 'hints', 'contrast'].includes(key)) throw new TypeError('Unknown accessibility preference: ' + key);
            if (entry === undefined) continue;
            if (!(key === 'contrast' ? ['system', 'more'] : ['auto', 'always']).includes(entry as string)) throw new TypeError('Invalid accessibility.' + key);
            Object.assign(value, { [key]: entry });
        }
    }
    return Object.freeze(value);
}

export function accessibilityAttributes(options?: AccessibilityOptions) {
    const value = resolveAccessibility(options);
    return { 'data-faye-ui-focus': value.focus, 'data-faye-ui-hints': value.hints, 'data-faye-ui-contrast': value.contrast } as const;
}
