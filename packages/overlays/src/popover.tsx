'use client';
import { Popover as Base } from '@base-ui/react/popover';
import { styledPart } from '@fayegram-ai/provider/parts';
import type { ComponentProps } from 'react';
import { PortalTheme } from '@fayegram-ai/provider/provider';
import { useEnvironment } from '@fayegram-ai/provider/context';
import { usePopupScrollRef } from './_popup-scroll.js';
import './popover.css';
import { dismissPart } from './_dismiss.js';
function Popup(props: ComponentProps<typeof Base.Popup>) { return <Base.Popup {...props} ref={usePopupScrollRef(props.ref)}/>; }
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
export const Popover = {
    Root: Base.Root,
    Trigger: styledPart(Base.Trigger, 'popover', 'trigger'),
    Positioner: styledPart(Base.Positioner, 'popover', 'positioner', { positionMethod: 'fixed', sideOffset: 6 }),
    Popup: styledPart(Popup, 'popover', 'popup'),
    Title: styledPart(Base.Title, 'popover', 'title'),
    Description: styledPart(Base.Description, 'popover', 'description'),
    Close: dismissPart(Base.Close, 'popover'),
    Arrow: styledPart(Base.Arrow, 'popover', 'arrow'),
    Portal,
} as const;
