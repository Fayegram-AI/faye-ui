'use client';
import { Combobox as Base } from '@base-ui/react/combobox';
import { styledPart } from '@fayegram-ai/provider/parts';
import { useContext, type ComponentProps } from 'react';
import { PortalTheme } from '@fayegram-ai/provider/provider';
import { useEnvironment } from '@fayegram-ai/provider/context';
import './combobox.css';
import { DropdownIndicator, ClearIndicator, CheckIndicator } from './_indicators.js';
import { useHydrationInputRef } from './_hydration-input.js';
import { PickerReadOnlyContext } from './_picker-readonly.js';
import { pickerPositioning } from './_picker-positioning.js';
import { PickerItem } from './_picker-item.js';
const positioning = pickerPositioning(Base.Positioner, Base.Arrow, 'combobox');
const Root: typeof Base.Root = props => <PickerReadOnlyContext.Provider value={props.readOnly ?? false}><Base.Root highlightItemOnHover={false} {...props}/></PickerReadOnlyContext.Provider>;
function Clear(props: ComponentProps<typeof Base.Clear>) { const readOnly = useContext(PickerReadOnlyContext); return <Base.Clear {...props} disabled={readOnly || props.disabled}/>; }
function Input(props: ComponentProps<typeof Base.Input>) { return <Base.Input {...props} ref={useHydrationInputRef(props.ref)}/>; }
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
function ChipRemove({ children, ...props }: ComponentProps<typeof Base.ChipRemove>) { const { message } = useEnvironment(); return <Base.ChipRemove aria-label={children === undefined ? message('removeItem') : undefined} {...props}>{children === undefined ? <ClearIndicator/> : children}</Base.ChipRemove>; }
/**
 * Filter a list and select one or more values.
 * @property Root.filter Match each item against the input query. Pass `null` when your application supplies already filtered items.
 * @property Root.filteredItems Override the list with filtered results. Keep the same flat or grouped structure as `items` and omit nullish entries. Use `Combobox.useFilter()` for locale-aware filtering.
 * @property Root.items Provide a flat list or groups containing items. Omit nullish entries.
 * @property Root.isItemEqualToValue Compare an item with the selected value. The default uses `Object.is`. Supply this function when equivalent objects can have different references.
 * @property Root.itemToStringLabel Convert an object value to the label shown in the input. Objects with `value` and `label` use `label` by default.
 * @property Root.itemToStringValue Convert an object value to the string submitted with the form. Objects with `value` and `label` use `value` by default.
 */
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
    Positioner: styledPart(positioning.Positioner, 'combobox', 'positioner', { positionMethod: 'fixed' }),
    Arrow: styledPart(positioning.Arrow, 'combobox', 'arrow'),
    Popup: styledPart(Base.Popup, 'combobox', 'popup'),
    Item: styledPart(PickerItem, 'combobox', 'item'),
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
