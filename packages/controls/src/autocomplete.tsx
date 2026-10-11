'use client';
import { Autocomplete as Base } from '@base-ui/react/autocomplete';
import { styledPart } from '@fayegram-ai/provider/parts';
import { PortalTheme, useEnvironment } from '@fayegram-ai/provider/provider';
import type { ComponentProps } from 'react';
import './autocomplete.css';
import { DropdownIndicator, ClearIndicator } from './_indicators.js';
import { useHydrationInputRef } from './_hydration-input.js';
function Input(props: ComponentProps<typeof Base.Input>) { return <Base.Input {...props} ref={useHydrationInputRef(props.ref)}/>; }
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
export const Autocomplete = { Root: Base.Root, List: Base.List, Collection: Base.Collection, Value: Base.Value, useFilter: Base.useFilter, useFilteredItems: Base.useFilteredItems, Portal,
    Input: styledPart(Input, 'autocomplete', 'input'),
    InputGroup: styledPart(Base.InputGroup, 'autocomplete', 'input-group'),
    Trigger: styledPart(Base.Trigger, 'autocomplete', 'trigger', { children: <DropdownIndicator/> }),
    Icon: styledPart(Base.Icon, 'autocomplete', 'icon', { children: <DropdownIndicator/> }),
    Clear: styledPart(Base.Clear, 'autocomplete', 'clear', { children: <ClearIndicator/> }),
    Backdrop: styledPart(Base.Backdrop, 'autocomplete', 'backdrop'),
    Positioner: styledPart(Base.Positioner, 'autocomplete', 'positioner', { sideOffset: 6 }),
    Popup: styledPart(Base.Popup, 'autocomplete', 'popup'),
    Arrow: styledPart(Base.Arrow, 'autocomplete', 'arrow'),
    Status: styledPart(Base.Status, 'autocomplete', 'status'),
    Empty: styledPart(Base.Empty, 'autocomplete', 'empty'),
    Row: styledPart(Base.Row, 'autocomplete', 'row'),
    Item: styledPart(Base.Item, 'autocomplete', 'item'),
    Group: styledPart(Base.Group, 'autocomplete', 'group'),
    GroupLabel: styledPart(Base.GroupLabel, 'autocomplete', 'group-label'),
    Separator: styledPart(Base.Separator, 'autocomplete', 'separator'),
} as const;
