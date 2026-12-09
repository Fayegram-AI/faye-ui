'use client';
import type { ComponentProps } from 'react';
import { Dialog } from './dialog.js';
import { stateClass } from '@fayegram-ai/core/utils';
import { Dialog as Base } from '@base-ui/react/dialog';
import { styledPart } from '@fayegram-ai/provider/parts';
import './drawer.css';
export interface DrawerPopupProps extends ComponentProps<typeof Dialog.Popup> {
    edge?: 'start' | 'end' | 'top' | 'bottom';
}
function Popup({ edge = 'end', className, ...props }: DrawerPopupProps) { return <Dialog.Popup {...props} className={stateClass('faye-ui-drawer-popup', className)} data-edge={edge}/>; }
/** A modal sheet that opens from the specified screen edge. Use SwipeDrawer for swipe gestures. */
export const Drawer = { ...Dialog, Popup, Viewport: styledPart(Base.Viewport, 'drawer', 'viewport') } as const;
