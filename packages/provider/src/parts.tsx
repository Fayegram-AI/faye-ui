'use client';
import { createElement, type ElementType, type ComponentPropsWithRef, type ReactElement } from 'react';
import type { VisualVariants } from '@fayegram-ai/contracts/visual-variants';
import { useComponentStyle, useConfiguredProps, ComponentStyleScope } from './_component-context.js';
import './_parts.css';
export { useComponentStyle, useConfiguredProps } from './_component-context.js';
const emptyVariants = Object.freeze({});
/** Style a component part with its configured defaults and variants. Refs pass through to the wrapped component. */
export function styledPart<C extends ElementType, N extends string>(Component: C, name: N, part: string, defaults?: Partial<ComponentPropsWithRef<C>> & { 'data-faye-ui-focus-part'?: string }) {
    type Props = ComponentPropsWithRef<C> & {
        variants?: VisualVariants<N>;
    };
    function Part(input: Props): ReactElement {
        const configured = useConfiguredProps(name, part, input, defaults);
        const { variants, ...props } = configured as Props;
        const style = useComponentStyle(name, part, variants as Readonly<Record<string, string | undefined>> | undefined);
        const incoming = (props as Record<string, unknown>).className;
        const base = [`faye-ui-${name}-${part}`, style.className].filter(Boolean).join(' ');
        const className = typeof incoming === 'function' ? (state: unknown) => [base, (incoming as (state: unknown) => string | undefined)(state)].filter(Boolean).join(' ') : [base, typeof incoming === 'string' ? incoming : undefined].filter(Boolean).join(' ');
        const element = createElement(Component, { ...style.attributes, ...props, 'data-faye-ui-component': name, 'data-faye-ui-part': part, className });
        return <ComponentStyleScope name={name} variants={variants ?? emptyVariants}>{element}</ComponentStyleScope>;
    }
    Part.displayName = `FayeUI.${name}.${part}`;
    return Part;
}
