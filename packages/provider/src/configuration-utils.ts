import { assertIdentifier } from '@fayegram-ai/contracts';
import { mergeInteractionOptions, type InteractionOptions } from '@fayegram-ai/contracts/interaction';
import { mergeVariantValues } from './profiles.js';

export interface ComponentSettings {
    readonly component: string;
    readonly parts: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
}
const instanceKeys = ['id', 'controlId', 'actionsRef'] as const;
const instanceKeySet: ReadonlySet<string> = new Set(instanceKeys);
// A callback can register each node and return its own cleanup. Sharing one
// mutable ref object would replace the previous control's current target.
type CallbackRefKey = 'ref' | 'inputRef';
type SharedRef<Value> = Extract<Value, ((...args: never[]) => unknown) | null | undefined>;

// The nearest layer chooses how a piece of state is owned. A default from a
// closer scope must be able to opt out of a controlled value inherited above it.
const statePairs = [
    ['value', 'defaultValue'], ['inputValue', 'defaultInputValue'],
    ['checked', 'defaultChecked'], ['open', 'defaultOpen'], ['pressed', 'defaultPressed'],
    ['snapPoint', 'defaultSnapPoint'], ['triggerId', 'defaultTriggerId'],
] as const;

/** Share props, including initial or controlled state and fallback content.
 * Keep each control's identity and imperative handles local. */
export type ComponentDefaults<Props> = {
    [Key in keyof Props]?: Key extends typeof instanceKeys[number] ? undefined
        : Key extends CallbackRefKey ? SharedRef<Props[Key]> : Props[Key];
};

export function assertSettingsDefaults(defaults: Readonly<Record<string, unknown>>): void {
    for (const key of Object.keys(defaults)) {
        if (key === 'ref' || key === 'inputRef') {
            const ref = defaults[key];
            if (ref == null || typeof ref === 'function') continue;
        } else if (!instanceKeySet.has(key) || defaults[key] === undefined) {
            continue;
        }
        throw new Error(`${key} is instance-owned and cannot be a global default`);
    }
}
/** Undefined instance props inherit; null is an explicit override. Consumer events run first. */
export function mergeConfiguredProps<T extends object>(defaults: Readonly<Record<string, unknown>> | undefined, instance: T): T {
    if (!defaults)
        return instance;
    const result: Record<string, unknown> = { ...defaults };
    const incoming = instance as Record<string, unknown>;
    for (const [controlled, initial] of statePairs) {
        if (incoming[controlled] !== undefined) delete result[initial];
        if (incoming[initial] !== undefined) delete result[controlled];
    }
    for (const [key, value] of Object.entries(instance)) {
        if (value === undefined)
            continue;
        const previous = result[key];
        // Nested part props follow the same precedence as their standalone parts.
        // Keep application data such as selected objects and item arrays atomic.
        if (key === 'variants' || key === 'labels')
            result[key] = value && previous
                ? mergeVariantValues(previous as Record<string, string>, value as Record<string, string>)
                : value;
        else if (key.endsWith('Props') && previous && value && typeof value === 'object' && !Array.isArray(value))
            result[key] = mergeConfiguredProps(previous as Record<string, unknown>, value);
        else if (key === 'interaction')
            result[key] = mergeInteractionOptions(previous as InteractionOptions | undefined, value as InteractionOptions);
        else if (/^on[A-Z]/.test(key) && typeof previous === 'function' && typeof value === 'function')
            result[key] = (...args: unknown[]) => {
                value(...args);
                // Base UI change callbacks carry (value, eventDetails); the value
                // itself may be any object, including one with a defaultPrevented key.
                const details = args[1] as {
                    isCanceled?: boolean;
                } | undefined;
                const canceled = details && typeof details === 'object' && 'isCanceled' in details
                    ? details.isCanceled
                    : (args[0] as {
                        defaultPrevented?: boolean;
                    } | undefined)?.defaultPrevented;
                if (!canceled)
                    previous(...args);
            };
        else if (key === 'style' && previous && value) {
            const resolve = (entry: unknown, state: unknown) => typeof entry === 'function' ? entry(state) as object | undefined : entry as object | undefined;
            result[key] = typeof previous === 'function' || typeof value === 'function'
                ? (state: unknown) => ({ ...resolve(previous, state), ...resolve(value, state) })
                : { ...(previous as object), ...(value as object) };
        }
        else if (key === 'className' && previous && value) {
            result[key] = typeof previous === 'function' || typeof value === 'function' ? (state: unknown) => [typeof previous === 'function' ? previous(state) : previous, typeof value === 'function' ? value(state) : value].filter(Boolean).join(' ') : `${previous} ${value}`;
        }
        else
            result[key] = value;
    }
    return result as T;
}
/** Combine parts explicitly; a second settings entry must not erase a previous part. */
export function mergeComponentSettings(base: Readonly<Record<string, ComponentSettings>>, entries: readonly ComponentSettings[]): Readonly<Record<string, ComponentSettings>> {
    const output: Record<string, ComponentSettings> = { ...base };
    for (const entry of entries) {
        assertIdentifier(entry.component, 'settings.component');
        const parts = { ...output[entry.component]?.parts };
        for (const [part, defaults] of Object.entries(entry.parts)) {
            assertIdentifier(part, 'settings.part');
            assertSettingsDefaults(defaults);
            parts[part] = mergeConfiguredProps(parts[part], defaults);
        }
        output[entry.component] = { component: entry.component, parts };
    }
    return output;
}
