'use client';
import { createElement, isValidElement, type ComponentPropsWithRef, type ElementType } from 'react';
import { X } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';
import { styledPart } from '@fayegram-ai/provider/parts';
import { useEnvironment } from '@fayegram-ai/provider/provider';
import './_dismiss.css';

/** Defaults are applied after provider settings; explicit children/render content stay caller-owned. */
export function dismissPart<C extends ElementType, N extends string>(Component: C, name: N) {
    function Dismiss(props: ComponentPropsWithRef<C>) {
        const { message } = useEnvironment();
        const rendered = isValidElement<{ children?: unknown; 'aria-label'?: string }>(props.render) ? props.render : undefined;
        const renderContent = rendered?.props.children !== undefined;
        const iconOnly = props.children === undefined && !renderContent;
        return createElement(Component, {
            ...props,
            'data-icon-dismiss': iconOnly || undefined,
            'aria-label': props['aria-label'] ?? rendered?.props['aria-label'] ?? (iconOnly ? message('closeDialog') : undefined),
            ...(iconOnly ? { children: <Icon icon={X} size="sm"/> } : {}),
        });
    }
    return styledPart(Dismiss, name, 'close');
}
