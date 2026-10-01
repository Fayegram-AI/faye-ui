'use client';
import { Tooltip as Base } from '@base-ui/react/tooltip';
import { styledPart } from '@faye-ui/provider/parts';
import type { ComponentProps } from 'react';
import { PortalTheme, useEnvironment } from '@faye-ui/provider/provider';
import './tooltip.css';
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
export const Tooltip = {
    Provider: Base.Provider,
    Root: Base.Root,
    Trigger: styledPart(Base.Trigger, 'tooltip', 'trigger'),
    Positioner: styledPart(Base.Positioner, 'tooltip', 'positioner', { sideOffset: 6 }),
    Popup: styledPart(Base.Popup, 'tooltip', 'popup'),
    Arrow: styledPart(Base.Arrow, 'tooltip', 'arrow'),
    Portal,
} as const;
