'use client';
import { Combobox as Base } from '@base-ui/react/combobox';
import { styledPart } from '@fayegram-ai/provider/parts';
import type { ComponentProps } from 'react';
import { PortalTheme, useEnvironment } from '@fayegram-ai/provider/provider';
import './combobox.css';
import { DropdownIndicator, ClearIndicator, CheckIndicator } from './_indicators.js';
import { useHydrationInputRef } from './_hydration-input.js';
function Input(props: ComponentProps<typeof Base.Input>) { return <Base.Input {...props} ref={useHydrationInputRef(props.ref)}/>; }
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
export const Combobox = {
    Root: Base.Root,
    List: Base.List,
    Collection: Base.Collection,
    Value: Base.Value,
    useFilter: Base.useFilter,
    Label: styledPart(Base.Label, 'combobox', 'label'),
    Input: styledPart(Input, 'combobox', 'input'),
    InputGroup: styledPart(Base.InputGroup, 'combobox', 'input-group'),
    Trigger: styledPart(Base.Trigger, 'combobox', 'trigger', { children: <DropdownIndicator/> }),
    Clear: styledPart(Base.Clear, 'combobox', 'clear', { children: <ClearIndicator/> }),
    Icon: styledPart(Base.Icon, 'combobox', 'icon', { children: <DropdownIndicator/> }),
    Positioner: styledPart(Base.Positioner, 'combobox', 'positioner', { sideOffset: 6 }),
    Popup: styledPart(Base.Popup, 'combobox', 'popup'),
    Item: styledPart(Base.Item, 'combobox', 'item'),
    ItemIndicator: styledPart(Base.ItemIndicator, 'combobox', 'item-indicator', { children: <CheckIndicator/> }),
    Group: styledPart(Base.Group, 'combobox', 'group'),
    GroupLabel: styledPart(Base.GroupLabel, 'combobox', 'group-label'),
    Chips: styledPart(Base.Chips, 'combobox', 'chips'),
    Chip: styledPart(Base.Chip, 'combobox', 'chip'),
    ChipRemove: styledPart(Base.ChipRemove, 'combobox', 'chip-remove'),
    Empty: styledPart(Base.Empty, 'combobox', 'empty'),
    Status: styledPart(Base.Status, 'combobox', 'status'),
    Row: styledPart(Base.Row, 'combobox', 'row'),
    Portal,
} as const;
