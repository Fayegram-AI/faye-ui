'use client';
import { Combobox as Base } from '@base-ui/react/combobox';
import { configuredPart, styledBackdrop, styledPart } from '@fayegram-ai/provider/parts';
import type { ComponentProps } from 'react';
import { useThemedPortalProps } from '@fayegram-ai/provider/provider';
import { useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/context';
import './combobox.css';
import { DropdownIndicator, ClearIndicator, CheckIndicator } from './_indicators.js';
import { PickerClear, PickerContext, PickerInput, PickerPopup, usePickerBehavior, type PickerOptions } from './_picker-behavior.js';
import { useComboboxSelection } from './_combobox-selection.js';
import { pickerPositioning } from './_picker-positioning.js';
import { PickerItem } from './_picker-item.js';
const positioning = pickerPositioning(Base.Positioner, Base.Arrow, 'combobox');

interface Options extends PickerOptions {
    /** Defaults to restore-selection. Choose clear-when-closed to clear the query and every selection on Escape when already closed. */
    escapeBehavior?: 'restore-selection' | 'clear-when-closed';
}

function Root<Value, Multiple extends boolean | undefined = false, Item = Value>(
    input: Base.Root.Props<Value, Multiple, Item> & Options,
) {
    const { escapeBehavior = 'restore-selection', openOnHydratedEdit, ...props } = useConfiguredProps('combobox', 'root', input);
    const picker = usePickerBehavior({ ...props, openOnHydratedEdit });
    const selection = useComboboxSelection<Value, Multiple, Item>(props, escapeBehavior === 'clear-when-closed', picker);
    return <PickerContext value={picker.context(selection.escapeClosed)}>
        <Base.Root<Value, Multiple, Item> highlightItemOnHover={false} {...props} {...selection.root} {...picker.root}/>
    </PickerContext>;
}

function Portal(props: ComponentProps<typeof Base.Portal>) {
    return <Base.Portal {...useThemedPortalProps(props)}/>;
}
function ChipRemove({ children, ...props }: ComponentProps<typeof Base.ChipRemove>) { const { message } = useEnvironment(); return <Base.ChipRemove aria-label={children === undefined ? message('removeItem') : undefined} {...props}>{children === undefined ? <ClearIndicator/> : children}</Base.ChipRemove>; }
/**
 * Filter a list and select one or more values.
 * @property Popup.initialFocus Choose an opening target with a ref or a function of the interaction type. Use true for the first tabbable element in the popup. With no tabbable action, keyboard focus normally goes to the input. False keeps the default trigger behavior.
 * @property Popup.finalFocus Choose a return target with a ref or a function of the interaction type. Use true for the default return target or false to skip restoration. By default, dismissing a focused popup action returns focus to the field.
 * @property Root.filter Match each item against the input query. Pass `null` when your application supplies already filtered items.
 * @property Root.filteredItems Override the list with filtered results. Keep the same flat or grouped structure as `items` and omit nullish entries. Use `Combobox.useFilter()` for locale-aware filtering.
 * @property Root.items Provide a flat list or groups containing items. Omit nullish entries.
 * @property Root.isItemEqualToValue Compare an item with the selected value. The default uses `Object.is`. Supply this function when equivalent objects can have different references.
 * @property Root.itemToStringLabel Convert an object value to the label shown in the input. Objects with `value` and `label` use `label` by default.
 * @property Root.itemToStringValue Convert an object value to the string submitted with the form. Objects with `value` and `label` use `value` by default.
 */
export const Combobox = {
    Root,
    List: styledPart(Base.List, 'combobox', 'list'),
    Collection: configuredPart(Base.Collection, 'combobox', 'collection'),
    Value: configuredPart(Base.Value, 'combobox', 'value'),
    useFilter: Base.useFilter,
    Label: styledPart(Base.Label, 'combobox', 'label'),
    Input: styledPart(PickerInput, 'combobox', 'input'),
    InputGroup: styledPart(Base.InputGroup, 'combobox', 'input-group', { 'data-faye-ui-focus-part': '' }),
    Trigger: styledPart(Base.Trigger, 'combobox', 'trigger', { children: <DropdownIndicator/> }),
    Clear: styledPart(PickerClear, 'combobox', 'clear', { children: <ClearIndicator/> }),
    Icon: styledPart(Base.Icon, 'combobox', 'icon', { children: <DropdownIndicator/> }),
    Backdrop: styledBackdrop(Base.Backdrop, 'combobox'),
    Positioner: styledPart(positioning.Positioner, 'combobox', 'positioner', { positionMethod: 'fixed' }),
    Arrow: styledPart(positioning.Arrow, 'combobox', 'arrow'),
    Popup: styledPart(PickerPopup, 'combobox', 'popup'),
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
    Portal: configuredPart(Portal, 'combobox', 'portal'),
} as const;
