"use client";
import type { ReactNode } from 'react';
import { Button, type ButtonProps } from '@fayegram-ai/controls/button';
import { Menu } from '@fayegram-ai/overlays/menu';
import { Portal } from '@fayegram-ai/overlays/portal';
import './floating-actions.css';
export function FloatingAction({ edge = 'end', className, ...props }: ButtonProps & {
    edge?: 'start' | 'end';
}) { return <Portal><div className="faye-floating-action" data-edge={edge}><Button {...props} className={className}/></div></Portal>; }
export interface FloatingActionItem {
    id: string;
    label: ReactNode;
    disabled?: boolean;
    onSelect: () => void;
}
/** Open a menu of actions from a floating button. */
export function FloatingActions({ label, items, edge = 'end' }: {
    label: string;
    items: readonly FloatingActionItem[];
    edge?: 'start' | 'end';
}) { return <Menu.Root><Portal><div className="faye-floating-action" data-edge={edge}><Menu.Trigger render={<Button variant="solid" tone="accent" size="lg"/>}>{label}</Menu.Trigger></div></Portal><Menu.Portal><Menu.Positioner side="top" align="end"><Menu.Popup>{items.map(item => <Menu.Item key={item.id} disabled={item.disabled} onClick={item.onSelect}>{item.label}</Menu.Item>)}</Menu.Popup></Menu.Positioner></Menu.Portal></Menu.Root>; }
