export type ClassValue = string | false | null | undefined;
export function cx(...classes: readonly ClassValue[]): string { return classes.filter(Boolean).join(' '); }
export function composeEventHandlers<E extends {
    defaultPrevented: boolean;
}>(consumer: ((event: E) => void) | undefined, internal: (event: E) => void) {
    return (event: E): void => {
        consumer?.(event);
        if (!event.defaultPrevented)
            internal(event);
    };
}
/** Merge a base class with a class string or a callback that returns a class for the current state. */
export function stateClass<S>(base: string, custom?: string | ((state: S) => string | undefined)): string | ((state: S) => string) {
    return typeof custom === 'function' ? state => cx(base, custom(state)) : cx(base, custom);
}
