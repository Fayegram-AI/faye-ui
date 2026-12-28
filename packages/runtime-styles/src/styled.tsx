'use client';
import { createElement, type ElementType, type ComponentPropsWithRef } from 'react';
import type { CompiledSheet } from '@fayegram-ai/contracts';
import { RuntimeSheet } from './react.js';
import { styleEntryForSheet } from './registry.js';
export interface StyledOptions {
    sheet: CompiledSheet;
    part?: string;
    order?: number;
    shouldForwardProp?: (prop: string) => boolean;
}
export type StyledProps<E extends ElementType> = ComponentPropsWithRef<E> & {
    $variants?: Readonly<Record<string, string | number | boolean | undefined>>;
    className?: string;
};
/** Compile sheets once, outside render. Native props/ref are forwarded; $variants is consumed. */
export function styled<E extends ElementType>(element: E, { sheet, part = 'root', order = 0, shouldForwardProp }: StyledOptions) {
    const className = sheet.profile.classes[part];
    if (!className)
        throw new Error(`Unknown styled part: ${part}`);
    const entry = styleEntryForSheet(sheet, order);
    function StyledComponent(input: StyledProps<E>) {
        const { $variants, className: localClass, ...rest } = input;
        const overrides = Object.fromEntries(Object.entries($variants ?? {}).filter(([, value]) => value !== undefined));
        const attributes = Object.fromEntries(Object.entries({ ...sheet.profile.defaults, ...overrides }).map(([key, value]) => {
            if (!/^[a-z][a-z0-9-]*$/.test(key))
                throw new Error('Styled variant names must be lowercase attribute-safe keys');
            return [`data-${key}`, String(value)];
        }));
        const forwarded = Object.fromEntries(Object.entries(rest).filter(([key]) => shouldForwardProp?.(key) ?? true));
        return <><RuntimeSheet entry={entry}/>{createElement(element, { ...attributes, ...forwarded, className: [className, localClass].filter(Boolean).join(' '), 'data-faye-ui-component': sheet.profile.component, 'data-faye-ui-part': part })}</>;
    }
    StyledComponent.displayName = `FayeUIStyled(${typeof element === 'string' ? element : sheet.profile.component})`;
    return StyledComponent;
}
