'use client';
import { Autocomplete as Base } from '@base-ui/react/autocomplete';
import { configuredPart, styledBackdrop, styledPart } from '@fayegram-ai/provider/parts';
import { useThemedPortalProps } from '@fayegram-ai/provider/provider';
import { useConfiguredProps } from '@fayegram-ai/provider/context';
import { useState, type ComponentProps } from 'react';
import './autocomplete.css';
import { DropdownIndicator, ClearIndicator } from './_indicators.js';
import { PickerClear, PickerContext, PickerInput, PickerPopup, usePickerBehavior, type PickerOptions } from './_picker-behavior.js';
import { useFormResetRef } from './_form-reset.js';
import { pickerPositioning } from './_picker-positioning.js';
import { PickerItem } from './_picker-item.js';
const positioning = pickerPositioning(Base.Positioner, Base.Arrow, 'autocomplete');

interface Options extends PickerOptions {
    /** Defaults to preserve-text. Choose clear-when-closed to clear the input on Escape when suggestions are already closed. */
    escapeBehavior?: 'preserve-text' | 'clear-when-closed';
}
type RootProps<Item> = Omit<Base.Root.Props<Item>, 'items'> & Options;

// Grouped suggestions infer the leaf type, just as a flat list infers its elements.
function Root<Groups extends readonly { items: readonly unknown[] }[]>(
    input: RootProps<Groups[number]['items'][number]> & { items: Groups },
): React.JSX.Element;
function Root<Item>(input: RootProps<Item> & { items?: readonly Item[] }): React.JSX.Element;
function Root<Item>(input: Base.Root.Props<Item> & Options): React.JSX.Element;
function Root<Item>(input: RootProps<Item> & { items?: readonly Item[] }) {
    const { escapeBehavior = 'preserve-text', openOnHydratedEdit, value, defaultValue, onValueChange, ...props } =
        useConfiguredProps('autocomplete', 'root', input);
    const [internal, setInternal] = useState(() => String(defaultValue ?? ''));
    const text = value ?? internal;
    const inputRef = useFormResetRef(props.inputRef, () => {
        if (value === undefined) setInternal(String(defaultValue ?? ''));
    });
    function edit(next: string, details: Base.Root.ChangeEventDetails) {
        onValueChange?.(next, details);
        if (!details.isCanceled && value === undefined) setInternal(next);
    }
    const picker = usePickerBehavior({ ...props, openOnHydratedEdit });
    const context = picker.context(details => {
        if (escapeBehavior !== 'clear-when-closed' || text === '') return false;
        edit('', details);
        return true;
    });
    // An inline preview belongs to the open list. Release it on accepted
    // dismissal so an immediate form submission contains the actual query.
    let mode = props.mode;
    if (picker.dismissal && mode === 'both') mode = 'list';
    if (picker.dismissal && mode === 'inline') mode = 'none';
    return <PickerContext value={context}>
        <Base.Root<Item> highlightItemOnHover={false} {...props} mode={mode} inputRef={inputRef} value={text} onValueChange={edit} {...picker.root}/>
    </PickerContext>;
}

function Portal(props: ComponentProps<typeof Base.Portal>) {
    return <Base.Portal {...useThemedPortalProps(props)}/>;
}
/**
 * Offer suggestions while allowing free-form text.
 * @property Popup.initialFocus Choose an opening target with a ref or a function of the interaction type. Use true for the first tabbable element in the popup. With no tabbable action, keyboard focus normally goes to the input. False keeps the default trigger behavior.
 * @property Popup.finalFocus Choose a return target with a ref or a function of the interaction type. Use true for the default return target or false to skip restoration. By default, dismissing a focused popup action returns focus to the field.
 * @property Root.items Provide a flat list or groups with an items array. With a group, filtering and labeling callbacks receive individual suggestions.
 */
export const Autocomplete = {
    Root,
    List: styledPart(Base.List, 'autocomplete', 'list'),
    Collection: configuredPart(Base.Collection, 'autocomplete', 'collection'),
    Value: configuredPart(Base.Value, 'autocomplete', 'value'),
    useFilter: Base.useFilter,
    useFilteredItems: Base.useFilteredItems,
    Portal: configuredPart(Portal, 'autocomplete', 'portal'),
    Input: styledPart(PickerInput, 'autocomplete', 'input'),
    InputGroup: styledPart(Base.InputGroup, 'autocomplete', 'input-group', { 'data-faye-ui-focus-part': '' }),
    Trigger: styledPart(Base.Trigger, 'autocomplete', 'trigger', { children: <DropdownIndicator/> }),
    Icon: styledPart(Base.Icon, 'autocomplete', 'icon', { children: <DropdownIndicator/> }),
    Clear: styledPart(PickerClear, 'autocomplete', 'clear', { children: <ClearIndicator/> }),
    Backdrop: styledBackdrop(Base.Backdrop, 'autocomplete'),
    Positioner: styledPart(positioning.Positioner, 'autocomplete', 'positioner', { positionMethod: 'fixed' }),
    Popup: styledPart(PickerPopup, 'autocomplete', 'popup'),
    Arrow: styledPart(positioning.Arrow, 'autocomplete', 'arrow'),
    Status: styledPart(Base.Status, 'autocomplete', 'status'),
    Empty: styledPart(Base.Empty, 'autocomplete', 'empty'),
    Row: styledPart(Base.Row, 'autocomplete', 'row'),
    Item: styledPart(PickerItem, 'autocomplete', 'item'),
    Group: styledPart(Base.Group, 'autocomplete', 'group'),
    GroupLabel: styledPart(Base.GroupLabel, 'autocomplete', 'group-label'),
    Separator: styledPart(Base.Separator, 'autocomplete', 'separator'),
} as const;
