'use client';
import { createElement, type ElementType, type ComponentPropsWithRef, type ReactElement } from 'react';
import { useComponentStyle, useConfiguredProps } from './provider.js';
/** Style a component part with its configured defaults and variants. Refs pass through to the wrapped component. */
export function styledPart<C extends ElementType>(Component: C, name: string, part: string, defaults?: Partial<ComponentPropsWithRef<C>>) {
    type Props = ComponentPropsWithRef<C>;
    function Part(input: Props): ReactElement {
        const props = useConfiguredProps(name, part, input);
        const style = useComponentStyle(name, part);
        const incoming = (props as Record<string, unknown>).className;
        const base = [`faye-${name}-${part}`, style.className].filter(Boolean).join(' ');
        const className = typeof incoming === 'function' ? (state: unknown) => [base, (incoming as (state: unknown) => string | undefined)(state)].filter(Boolean).join(' ') : [base, typeof incoming === 'string' ? incoming : undefined].filter(Boolean).join(' ');
        return createElement(Component, { ...defaults, ...style.attributes, ...props, 'data-faye-component': name, 'data-faye-part': part, className });
    }
    Part.displayName = `Faye.${name}.${part}`;
    return Part;
}
