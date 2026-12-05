'use client';
import { Autocomplete as Base } from '@base-ui/react/autocomplete';
import { styledPart } from '@fayegram-ai/provider/parts';
import { PortalTheme } from '@fayegram-ai/provider/provider';
import { useEnvironment } from '@fayegram-ai/provider/context';
import { useContext, type ComponentProps } from 'react';
import './autocomplete.css';
import { DropdownIndicator, ClearIndicator } from './_indicators.js';
import { useHydrationInputRef } from './_hydration-input.js';
import { PickerReadOnlyContext } from './_picker-readonly.js';
import { pickerPositioning } from './_picker-positioning.js';
import { PickerItem } from './_picker-item.js';
const positioning = pickerPositioning(Base.Positioner, Base.Arrow, 'autocomplete');
// Retain Base's flat/grouped public overloads while forwarding items unchanged.
const Root: typeof Base.Root = <ItemValue,>(props: Omit<Base.Root.Props<ItemValue>, 'items'> & { items?: readonly ItemValue[] }) => <PickerReadOnlyContext.Provider value={props.readOnly ?? false}><Base.Root highlightItemOnHover={false} {...props}/></PickerReadOnlyContext.Provider>;
function Clear(props: ComponentProps<typeof Base.Clear>) { const readOnly = useContext(PickerReadOnlyContext); return <Base.Clear {...props} disabled={readOnly || props.disabled}/>; }
function Input(props: ComponentProps<typeof Base.Input>) { return <Base.Input {...props} ref={useHydrationInputRef(props.ref)}/>; }
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
export const Autocomplete = { Root, List: Base.List, Collection: Base.Collection, Value: Base.Value, useFilter: Base.useFilter, useFilteredItems: Base.useFilteredItems, Portal,
    Input: styledPart(Input, 'autocomplete', 'input'),
    InputGroup: styledPart(Base.InputGroup, 'autocomplete', 'input-group', { 'data-faye-ui-focus-part': '' }),
    Trigger: styledPart(Base.Trigger, 'autocomplete', 'trigger', { children: <DropdownIndicator/> }),
    Icon: styledPart(Base.Icon, 'autocomplete', 'icon', { children: <DropdownIndicator/> }),
    Clear: styledPart(Clear, 'autocomplete', 'clear', { children: <ClearIndicator/> }),
    Backdrop: styledPart(Base.Backdrop, 'autocomplete', 'backdrop'),
    Positioner: styledPart(positioning.Positioner, 'autocomplete', 'positioner', { positionMethod: 'fixed' }),
    Popup: styledPart(Base.Popup, 'autocomplete', 'popup'),
    Arrow: styledPart(positioning.Arrow, 'autocomplete', 'arrow'),
    Status: styledPart(Base.Status, 'autocomplete', 'status'),
    Empty: styledPart(Base.Empty, 'autocomplete', 'empty'),
    Row: styledPart(Base.Row, 'autocomplete', 'row'),
    Item: styledPart(PickerItem, 'autocomplete', 'item'),
    Group: styledPart(Base.Group, 'autocomplete', 'group'),
    GroupLabel: styledPart(Base.GroupLabel, 'autocomplete', 'group-label'),
    Separator: styledPart(Base.Separator, 'autocomplete', 'separator'),
} as const;
