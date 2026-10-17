'use client';
import type { ComponentProps } from 'react';
import { Dialog } from './dialog.js';
import { stateClass } from '@fayegram-ai/core/utils';
import './drawer.css';
export interface DrawerPopupProps extends ComponentProps<typeof Dialog.Popup> {
    edge?: 'start' | 'end' | 'top' | 'bottom';
}
function Popup({ edge = 'end', className, ...props }: DrawerPopupProps) { return <Dialog.Popup {...props} className={stateClass('faye-ui-drawer-popup', className)} data-edge={edge}/>; }
/** A modal sheet that opens from the specified screen edge. */
export const Drawer: Omit<typeof Dialog, 'Popup'> & { readonly Popup: typeof Popup } = { ...Dialog, Popup };
