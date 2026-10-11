'use client';
import { Dialog as Base } from '@base-ui/react/dialog';
import { styledPart } from '@fayegram-ai/provider/parts';
import type { ComponentProps } from 'react';
import { PortalTheme, useEnvironment } from '@fayegram-ai/provider/provider';
import './dialog.css';
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
export const Dialog = {
    Root: Base.Root,
    createHandle: Base.createHandle,
    Trigger: styledPart(Base.Trigger, 'dialog', 'trigger'),
    Backdrop: styledPart(Base.Backdrop, 'dialog', 'backdrop'),
    Popup: styledPart(Base.Popup, 'dialog', 'popup'),
    Title: styledPart(Base.Title, 'dialog', 'title'),
    Description: styledPart(Base.Description, 'dialog', 'description'),
    Close: styledPart(Base.Close, 'dialog', 'close'),
    Viewport: styledPart(Base.Viewport, 'dialog', 'viewport'),
    Portal,
} as const;
