'use client';
import { Combobox as Base } from '@base-ui/react/combobox';
import { styledPart } from '@fayegram-ai/provider/parts';
import { useContext, type ComponentProps } from 'react';
import { PortalTheme, useEnvironment } from '@fayegram-ai/provider/provider';
import './combobox.css';
import { DropdownIndicator, ClearIndicator, CheckIndicator } from './_indicators.js';
import { useHydrationInputRef } from './_hydration-input.js';
import { PickerReadOnlyContext } from './_picker-readonly.js';
const Root: typeof Base.Root = props => <PickerReadOnlyContext.Provider value={props.readOnly ?? false}><Base.Root highlightItemOnHover={false} {...props}/></PickerReadOnlyContext.Provider>;
function Clear(props: ComponentProps<typeof Base.Clear>) { const readOnly = useContext(PickerReadOnlyContext); return <Base.Clear {...props} disabled={readOnly || props.disabled}/>; }
function Input(props: ComponentProps<typeof Base.Input>) { return <Base.Input {...props} ref={useHydrationInputRef(props.ref)}/>; }
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
function ChipRemove({ children, ...props }: ComponentProps<typeof Base.ChipRemove>) { const { message } = useEnvironment(); return <Base.ChipRemove aria-label={children === undefined ? message('removeItem') : undefined} {...props}>{children === undefined ? <ClearIndicator/> : children}</Base.ChipRemove>; }
export const Combobox = {
    Root,
    List: Base.List,
    Collection: Base.Collection,
    Value: Base.Value,
    useFilter: Base.useFilter,
    Label: styledPart(Base.Label, 'combobox', 'label'),
    Input: styledPart(Input, 'combobox', 'input'),
    InputGroup: styledPart(Base.InputGroup, 'combobox', 'input-group', { 'data-faye-ui-focus-part': '' }),
    Trigger: styledPart(Base.Trigger, 'combobox', 'trigger', { children: <DropdownIndicator/> }),
    Clear: styledPart(Clear, 'combobox', 'clear', { children: <ClearIndicator/> }),
    Icon: styledPart(Base.Icon, 'combobox', 'icon', { children: <DropdownIndicator/> }),
    Positioner: styledPart(Base.Positioner, 'combobox', 'positioner', { positionMethod: 'fixed', sideOffset: 6 }),
    Popup: styledPart(Base.Popup, 'combobox', 'popup'),
    Item: styledPart(Base.Item, 'combobox', 'item'),
    ItemIndicator: styledPart(Base.ItemIndicator, 'combobox', 'item-indicator', { children: <CheckIndicator/> }),
    Group: styledPart(Base.Group, 'combobox', 'group'),
    GroupLabel: styledPart(Base.GroupLabel, 'combobox', 'group-label'),
    Chips: styledPart(Base.Chips, 'combobox', 'chips'),
    Chip: styledPart(Base.Chip, 'combobox', 'chip'),
    ChipRemove: styledPart(ChipRemove, 'combobox', 'chip-remove'),
    Empty: styledPart(Base.Empty, 'combobox', 'empty'),
    Status: styledPart(Base.Status, 'combobox', 'status'),
    Row: styledPart(Base.Row, 'combobox', 'row'),
    Portal,
} as const;
