'use client';
import { AlertDialog as Base } from '@base-ui/react/alert-dialog';
import { styledPart } from '@fayegram-ai/provider/parts';
import type { ComponentProps } from 'react';
import { PortalTheme, useEnvironment } from '@fayegram-ai/provider/provider';
import './alert-dialog.css';
import { dismissPart } from './_dismiss.js';
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
export const AlertDialog = {
    Root: Base.Root,
    createHandle: Base.createHandle,
    Trigger: styledPart(Base.Trigger, 'alert-dialog', 'trigger'),
    Backdrop: styledPart(Base.Backdrop, 'alert-dialog', 'backdrop'),
    Popup: styledPart(Base.Popup, 'alert-dialog', 'popup'),
    Title: styledPart(Base.Title, 'alert-dialog', 'title'),
    Description: styledPart(Base.Description, 'alert-dialog', 'description'),
    Close: dismissPart(Base.Close, 'alert-dialog'),
    Viewport: styledPart(Base.Viewport, 'alert-dialog', 'viewport'),
    Header: styledPart('div', 'alert-dialog', 'header'),
    Body: styledPart('div', 'alert-dialog', 'body'),
    Actions: styledPart('div', 'alert-dialog', 'actions'),
    Portal,
} as const;
