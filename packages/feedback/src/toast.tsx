'use client';
import { Toast as Base } from '@base-ui/react/toast';
import { styledPart } from '@fayegram-ai/provider/parts';
import type { ComponentProps } from 'react';
import { PortalTheme, useEnvironment } from '@fayegram-ai/provider/provider';
import './toast.css';
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
export const Toast = {
    Provider: Base.Provider,
    useToastManager: Base.useToastManager,
    createToastManager: Base.createToastManager,
    Viewport: styledPart(Base.Viewport, 'toast', 'viewport'),
    Root: styledPart(Base.Root, 'toast', 'root'),
    Positioner: styledPart(Base.Positioner, 'toast', 'positioner'),
    Arrow: styledPart(Base.Arrow, 'toast', 'arrow'),
    Content: styledPart(Base.Content, 'toast', 'content'),
    Title: styledPart(Base.Title, 'toast', 'title'),
    Description: styledPart(Base.Description, 'toast', 'description'),
    Close: styledPart(Base.Close, 'toast', 'close'),
    Action: styledPart(Base.Action, 'toast', 'action'),
    Portal,
} as const;
