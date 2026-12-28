"use client";
import { useConfiguredProps } from '@fayegram-ai/provider/context';
import type { ComponentProps, ReactNode } from 'react';
import { Plus } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';
import { Button, IconButton, type ButtonProps } from '@fayegram-ai/controls/button';
import { Menu } from '@fayegram-ai/overlays/menu';
import { Portal } from '@fayegram-ai/overlays/portal';
import './floating-actions.css';
export function FloatingAction(input: ButtonProps & {
    edge?: 'start' | 'end';
}) {
    const { edge = 'end', className, ...props } = useConfiguredProps('floating-action', 'root', input);
    return <Portal><div className="faye-ui-floating-action" data-edge={edge}><Button {...props} className={className}/></div></Portal>;
}
export interface FloatingActionItem {
    id: string;
    label: ReactNode;
    icon?: ReactNode;
    disabled?: boolean;
    onSelect: () => void;
}
export interface FloatingActionsProps extends Omit<ComponentProps<typeof Menu.Root>, 'children' | 'orientation'> {
    label: string;
    items: readonly FloatingActionItem[];
    edge?: 'start' | 'end';
    direction?: 'up' | 'down' | 'start' | 'end';
    openOnHover?: boolean;
    triggerProps?: ComponentProps<typeof Menu.Trigger>;
    positionerProps?: ComponentProps<typeof Menu.Positioner>;
    popupProps?: ComponentProps<typeof Menu.Popup>;
}
/** Open a menu of actions from a floating button. Use `direction` to choose where it opens. */
export function FloatingActions(input: FloatingActionsProps) {
    const { label, items, edge = 'end', direction = 'up', openOnHover = false, triggerProps, positionerProps, popupProps, ...rootProps } = useConfiguredProps('floating-actions', 'root', input);
    const horizontal = direction === 'start' || direction === 'end';
    const side = direction === 'up' ? 'top' : direction === 'down' ? 'bottom' : direction === 'start' ? 'inline-start' : 'inline-end';
    const popupClassName = popupProps?.className;
    const triggerChildren = triggerProps?.children === undefined ? <Icon icon={Plus} className="faye-ui-floating-actions-indicator"/> : triggerProps.children;
    return <Menu.Root {...rootProps} orientation={horizontal ? 'horizontal' : 'vertical'}><Portal><div className="faye-ui-floating-action" data-edge={edge}><Menu.Trigger openOnHover={openOnHover} render={<IconButton aria-label={label} variant="solid" tone="accent" size="lg">{triggerChildren}</IconButton>} {...triggerProps}/></div></Portal><Menu.Portal><Menu.Positioner side={side} align="end" {...positionerProps}><Menu.Popup {...popupProps} className={typeof popupClassName === 'function' ? state => `faye-ui-floating-actions-popup ${popupClassName(state)}` : ['faye-ui-floating-actions-popup',popupClassName].filter(Boolean).join(' ')} data-direction={direction}>{items.map(item => <Menu.Item key={item.id} disabled={item.disabled} onClick={item.onSelect}>{item.icon && <span aria-hidden="true" className="faye-ui-floating-actions-icon">{item.icon}</span>}<span>{item.label}</span></Menu.Item>)}</Menu.Popup></Menu.Positioner></Menu.Portal></Menu.Root>;
}
