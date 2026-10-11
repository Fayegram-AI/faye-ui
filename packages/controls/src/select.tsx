'use client';
import { Select as Base } from '@base-ui/react/select';
import { styledPart } from '@fayegram-ai/provider/parts';
import type { ComponentProps } from 'react';
import { PortalTheme, useEnvironment } from '@fayegram-ai/provider/provider';
import './select.css';
import { DropdownIndicator, CheckIndicator } from './_indicators.js';
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
export const Select = {
    Root: Base.Root,
    List: Base.List,
    Trigger: styledPart(Base.Trigger, 'select', 'trigger'),
    Value: styledPart(Base.Value, 'select', 'value'),
    Icon: styledPart(Base.Icon, 'select', 'icon', { children: <DropdownIndicator/> }),
    Positioner: styledPart(Base.Positioner, 'select', 'positioner', { sideOffset: 6 }),
    Popup: styledPart(Base.Popup, 'select', 'popup'),
    Item: styledPart(Base.Item, 'select', 'item'),
    ItemText: styledPart(Base.ItemText, 'select', 'item-text'),
    ItemIndicator: styledPart(Base.ItemIndicator, 'select', 'item-indicator', { children: <CheckIndicator/> }),
    Group: styledPart(Base.Group, 'select', 'group'),
    GroupLabel: styledPart(Base.GroupLabel, 'select', 'group-label'),
    ScrollUpArrow: styledPart(Base.ScrollUpArrow, 'select', 'scroll-up-arrow'),
    ScrollDownArrow: styledPart(Base.ScrollDownArrow, 'select', 'scroll-down-arrow'),
    Portal,
} as const;
