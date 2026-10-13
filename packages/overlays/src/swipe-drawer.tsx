'use client';
import { Drawer as Base } from '@base-ui/react/drawer';
import type { ComponentProps } from 'react';
import { styledPart } from '@fayegram-ai/provider/parts';
import { PortalTheme, useEnvironment } from '@fayegram-ai/provider/provider';
import './swipe-drawer.css';
import { dismissPart } from './_dismiss.js';
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
/** A drawer with swipe dismissal and snap points. Its position follows the swipe direction. */
export const SwipeDrawer = {
    Root: Base.Root, Provider: Base.Provider, VirtualKeyboardProvider: Base.VirtualKeyboardProvider, createHandle: Base.createHandle, Portal,
    Trigger: styledPart(Base.Trigger, 'swipe-drawer', 'trigger'),
    SwipeArea: styledPart(Base.SwipeArea, 'swipe-drawer', 'swipe-area'),
    Backdrop: styledPart(Base.Backdrop, 'swipe-drawer', 'backdrop'),
    Viewport: styledPart(Base.Viewport, 'swipe-drawer', 'viewport'),
    Popup: styledPart(Base.Popup, 'swipe-drawer', 'popup'),
    Content: styledPart(Base.Content, 'swipe-drawer', 'content'),
    Header: styledPart('div', 'swipe-drawer', 'header'),
    Title: styledPart(Base.Title, 'swipe-drawer', 'title'),
    Description: styledPart(Base.Description, 'swipe-drawer', 'description'),
    Close: dismissPart(Base.Close, 'swipe-drawer'),
    Indent: styledPart(Base.Indent, 'swipe-drawer', 'indent'),
    IndentBackground: styledPart(Base.IndentBackground, 'swipe-drawer', 'indent-background'),
} as const;
