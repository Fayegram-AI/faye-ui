'use client';
import { PreviewCard as Base } from '@base-ui/react/preview-card';
import { styledPart } from '@fayegram-ai/provider/parts';
import type { ComponentProps } from 'react';
import { PortalTheme, useEnvironment } from '@fayegram-ai/provider/provider';
import './preview-card.css';
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
export const PreviewCard = {
    Root: Base.Root,
    Trigger: styledPart(Base.Trigger, 'preview-card', 'trigger'),
    Positioner: styledPart(Base.Positioner, 'preview-card', 'positioner', { sideOffset: 6 }),
    Popup: styledPart(Base.Popup, 'preview-card', 'popup'),
    Arrow: styledPart(Base.Arrow, 'preview-card', 'arrow'),
    Portal,
} as const;
