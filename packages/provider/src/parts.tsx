'use client';
import { createContext, createElement, useContext, useLayoutEffect, useState, type ComponentType, type ElementType, type ComponentPropsWithRef, type ReactElement } from 'react';
import type { VisualVariants } from '@fayegram-ai/contracts/visual-variants';
import { useComponentStyle, useConfiguredProps, ComponentStyleScope } from './_component-context.js';
import { mergeConfiguredProps } from './configuration-utils.js';
import './_parts.css';
export { useComponentStyle, useConfiguredProps } from './_component-context.js';
const emptyVariants = Object.freeze({});
const MenubarContext = /* @__PURE__ */ createContext(false);

/** Connect a menu root to the modality of its enclosing menu bar. Standalone
 * menus stay nonmodal by default. The bar owns interaction for all its menus. */
export function scopeMenuRoot<Props extends { modal?: boolean | undefined }>(Component: ComponentType<Props>, role: 'menu' | 'menubar') {
    return function Root(props: Props) {
        const nested = useContext(MenubarContext);
        if (role === 'menubar') return <MenubarContext value={true}>{createElement(Component, props)}</MenubarContext>;
        return createElement(Component, { ...props, modal: nested ? undefined : props.modal ?? false });
    };
}

// An item aligned over its trigger uses fixed coordinates, independent of the
// requested anchor strategy. Preserve the primitive's own styles in that mode.
const absoluteLayout = {
    style: ({ side }: { side: string }) => side === 'none' ? undefined : { position: 'absolute' },
};

/** Keep an anchored positioner's measurements in its chosen coordinate system.
 * Pass through render props, refs and caller styles, including state callbacks. */
export function scopePositioner<Props extends { positionMethod?: 'absolute' | 'fixed' | undefined }>(Component: ComponentType<Props>) {
    return function Positioner(props: Props): ReactElement {
        const absolute = props.positionMethod === 'absolute';
        const [mounted, setMounted] = useState(false);
        // Keep the initial fixed layout through descendant autofocus. Before
        // anchor measurement, switch to the real offset parent. Interpreting a
        // viewport measurement inside a transformed body would scale it twice.
        useLayoutEffect(() => {
            if (absolute) setMounted(true);
        }, [absolute]);
        return createElement(Component, absolute && mounted ? mergeConfiguredProps(absoluteLayout, props) : props);
    };
}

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

export interface DropdownBackdropProps {
    /** Cover the viewport by default. Use custom to supply your own size and position. */
    coverage?: 'viewport' | 'custom';
}

/** Style an optional visual layer beneath a dropdown. The root owns dismissal
 * and outside interaction. Custom coverage leaves the geometry to the caller. */
export function styledBackdrop<C extends ElementType, N extends string>(Component: C, name: N) {
    function Backdrop({ coverage = 'viewport', ...props }: ComponentPropsWithRef<C> & DropdownBackdropProps) {
        return createElement(Component, { ...props, 'data-faye-ui-backdrop-coverage': coverage });
    }
    return styledPart(Backdrop, name, 'backdrop');
}
