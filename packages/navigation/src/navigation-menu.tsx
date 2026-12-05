'use client';
import { NavigationMenu as Base } from '@base-ui/react/navigation-menu';
import { styledPart } from '@fayegram-ai/provider/parts';
import type { ComponentProps } from 'react';
import { PortalTheme } from '@fayegram-ai/provider/provider';
import { useEnvironment } from '@fayegram-ai/provider/context';
import './navigation-menu.css';
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
export const NavigationMenu = {
    Root: styledPart(Base.Root, 'navigation-menu', 'root'),
    List: styledPart(Base.List, 'navigation-menu', 'list'),
    Item: styledPart(Base.Item, 'navigation-menu', 'item'),
    Trigger: styledPart(Base.Trigger, 'navigation-menu', 'trigger'),
    Content: styledPart(Base.Content, 'navigation-menu', 'content'),
    Link: styledPart(Base.Link, 'navigation-menu', 'link'),
    Positioner: styledPart(Base.Positioner, 'navigation-menu', 'positioner', { positionMethod: 'fixed', sideOffset: 6 }),
    Popup: styledPart(Base.Popup, 'navigation-menu', 'popup'),
    Viewport: styledPart(Base.Viewport, 'navigation-menu', 'viewport'),
    Arrow: styledPart(Base.Arrow, 'navigation-menu', 'arrow'),
    Portal,
} as const;
