'use client';
import { PreviewCard as Base } from '@base-ui/react/preview-card';
import { styledPart } from '@fayegram-ai/provider/parts';
import type { ComponentProps } from 'react';
import { PortalTheme } from '@fayegram-ai/provider/provider';
import { useEnvironment } from '@fayegram-ai/provider/context';
import { usePopupScrollRef } from './_popup-scroll.js';
import './preview-card.css';
function Popup(props: ComponentProps<typeof Base.Popup>) { return <Base.Popup {...props} ref={usePopupScrollRef(props.ref)}/>; }
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
export const PreviewCard = {
    Root: Base.Root,
    Trigger: styledPart(Base.Trigger, 'preview-card', 'trigger'),
    Positioner: styledPart(Base.Positioner, 'preview-card', 'positioner', { positionMethod: 'fixed', sideOffset: 6 }),
    Popup: styledPart(Popup, 'preview-card', 'popup'),
    Arrow: styledPart(Base.Arrow, 'preview-card', 'arrow'),
    Portal,
} as const;
