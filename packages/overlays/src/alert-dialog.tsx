'use client';
import { AlertDialog as Base } from '@base-ui/react/alert-dialog';
import { styledPart } from '@fayegram-ai/provider/parts';
import type { ComponentProps } from 'react';
import { PortalTheme, useEnvironment } from '@fayegram-ai/provider/provider';
import './alert-dialog.css';
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
export const AlertDialog = {
    Root: Base.Root,
    createHandle: Base.createHandle,
    Trigger: styledPart(Base.Trigger, 'alert-dialog', 'trigger'),
    Backdrop: styledPart(Base.Backdrop, 'alert-dialog', 'backdrop'),
    Popup: styledPart(Base.Popup, 'alert-dialog', 'popup'),
    Title: styledPart(Base.Title, 'alert-dialog', 'title'),
    Description: styledPart(Base.Description, 'alert-dialog', 'description'),
    Close: styledPart(Base.Close, 'alert-dialog', 'close'),
    Viewport: styledPart(Base.Viewport, 'alert-dialog', 'viewport'),
    Portal,
} as const;
