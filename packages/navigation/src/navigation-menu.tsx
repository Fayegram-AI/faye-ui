'use client';
import { NavigationMenu as Base } from '@base-ui/react/navigation-menu';
import { configuredPart, scopePositioner, styledPart } from '@fayegram-ai/provider/parts';
import type { ComponentProps } from 'react';
import { useThemedPortalProps } from '@fayegram-ai/provider/provider';
import './navigation-menu.css';
function Portal(props: ComponentProps<typeof Base.Portal>) {
    return <Base.Portal {...useThemedPortalProps(props)}/>;
}
export const NavigationMenu = {
    Root: styledPart(Base.Root, 'navigation-menu', 'root'),
    List: styledPart(Base.List, 'navigation-menu', 'list'),
    Item: styledPart(Base.Item, 'navigation-menu', 'item'),
    Trigger: styledPart(Base.Trigger, 'navigation-menu', 'trigger'),
    Content: styledPart(Base.Content, 'navigation-menu', 'content'),
    Link: styledPart(Base.Link, 'navigation-menu', 'link'),
    Positioner: styledPart(scopePositioner(Base.Positioner), 'navigation-menu', 'positioner', { positionMethod: 'fixed', sideOffset: 6 }),
    Popup: styledPart(Base.Popup, 'navigation-menu', 'popup'),
    Viewport: styledPart(Base.Viewport, 'navigation-menu', 'viewport'),
    Arrow: styledPart(Base.Arrow, 'navigation-menu', 'arrow'),
    Portal: configuredPart(Portal, 'navigation-menu', 'portal'),
} as const;
