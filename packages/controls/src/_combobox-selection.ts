'use client';
import { useLayoutEffect, useState } from 'react';
import { useFormResetRef } from './_form-reset.js';
import type { Combobox } from '@base-ui/react/combobox';

type Change = Combobox.Root.ChangeEventDetails;
type Options<Value, Multiple extends boolean | undefined, Item> = Combobox.Root.Props<Value, Multiple, Item>;

/** The displayed label and the submitted string are independent, including
 * when options are objects or an item collection projects them to IDs. */
function selectedLabel<Value, Multiple extends boolean | undefined, Item>(
    selected: Value | null, props: Options<Value, Multiple, Item>,
): string {
    if (selected == null) return '';
    const { itemToStringLabel, items, filteredItems, isItemEqualToValue = Object.is } = props;
    const fallback = (value: Value) => {
        if (itemToStringLabel) return itemToStringLabel(value) ?? '';
        if (typeof value === 'object' && value !== null) {
            if ('label' in value && value.label != null) return String(value.label);
            if ('value' in value) return String(value.value);
            try { return JSON.stringify(value); } catch { return String(value); }
        }
        return String(value);
    };
    if (items && 'label' in items && typeof items.label === 'function') {
        return items.label(selected, isItemEqualToValue, (value: Value) => {
            if (filteredItems && 'value' in items && typeof items.value === 'function' &&
                'itemLabel' in items && typeof items.itemLabel === 'function') {
                for (const row of filteredItems) {
                    const leaves = row && typeof row === 'object' && 'items' in row && Array.isArray(row.items) ? row.items : [row];
                    for (const item of leaves) if (isItemEqualToValue(items.value(item), value)) return items.itemLabel(item);
                }
            }
            return fallback(value);
        });
    }
    return fallback(selected);
}

/** Keep the draft separate from the committed value. In particular, a canceled
 * clear must not publish an empty input before asking to change the selection. */
export function useComboboxSelection<Value, Multiple extends boolean | undefined, Item>(
    props: Options<Value, Multiple, Item>, clearWhenClosed: boolean,
    { insidePopup, dismissed, dismissal }: { insidePopup: boolean; dismissed: boolean; dismissal: Change | null },
) {
    type Selected = Parameters<NonNullable<typeof props.onValueChange>>[0];
    const { multiple, value, defaultValue, inputValue, defaultInputValue, onValueChange, onInputValueChange } = props;
    // The multiple flag fixes the shape of the empty value.
    const empty = () => (multiple ? [] : null) as Selected;
    const [internal, setInternal] = useState(() => defaultValue ?? empty());
    const selected = value === undefined ? internal : value;
    const hasSelection = multiple ? Array.isArray(selected) && selected.length > 0 : selected != null;
    const independent = multiple || insidePopup || props.inline;
    const label = independent ? '' : selectedLabel(selected as Value | null, props);
    const initialDraft = () => defaultInputValue === undefined ? undefined : { text: String(defaultInputValue), selected };
    const [draft, setDraft] = useState(initialDraft);
    // A new selection replaces an ordinary search. A separate filter and an
    // explicitly initialized query can be independent of the selected value.
    if (draft && !independent && defaultInputValue === undefined && !Object.is(draft.selected, selected)) {
        // Refetching an equivalent object may change its label without changing
        // the selection. Keep the search until the user accepts or cancels it.
        const equivalent = draft.selected != null && selected != null &&
            props.isItemEqualToValue?.(draft.selected as Value, selected as Value);
        if (!equivalent) setDraft(undefined);
    }
    const query = String(inputValue ?? draft?.text ?? label);
    const [clearing, setClearing] = useState(false);
    if (clearing) {
        setClearing(false);
        // When only one half is controlled, wait for the application to accept
        // that part of the change before clearing the other half.
        if (value === undefined && query === '') setInternal(empty);
        if (inputValue === undefined && !hasSelection) setDraft(undefined);
    }
    const inputRef = useFormResetRef(props.inputRef, () => {
        if (value === undefined) setInternal(() => defaultValue ?? empty());
        if (inputValue === undefined) setDraft(initialDraft());
    });

    // A Clear press and a closed Escape have the same two-part transaction.
    // Typing the last character away already requested the empty query.
    function clear(details: Change, queryRequested = false) {
        if (hasSelection) {
            onValueChange?.(empty(), details);
            if (details.isCanceled) return;
        }
        if (query !== '' && !queryRequested) onInputValueChange?.('', details);
        if (details.isCanceled) return;
        if (hasSelection && (value === undefined) !== (inputValue === undefined)) {
            setClearing(true);
        } else {
            if (hasSelection && value === undefined) setInternal(empty);
            if (inputValue === undefined) setDraft(undefined);
        }
    }
    function select(next: Selected, details: Change) {
        if (details.reason === 'clear-press') return clear(details);
        if (!independent && details.reason === 'input-clear') return clear(details, true);
        onValueChange?.(next, details);
        if (!details.isCanceled && value === undefined) setInternal(() => next);
    }
    function edit(next: string, details: Change) {
        // Selection changes can also generate input notifications. Let select()
        // own the clear, preserving the original input-change for typed edits.
        if (details.reason === 'clear-press' ||
            (!independent && details.reason === 'input-clear' && details.event.target)) return;
        // A completed exit may request the same cleanup, even if the app
        // declined the original request. Never repeat it after an Escape.
        if (dismissed && !details.event.target && (details.reason === 'none' || details.reason === 'input-clear')) return;
        const emptyEdit = !independent && next === '' && details.reason === 'input-change';
        const compositionEnd = details.event.type === 'compositionend';
        // Canceling an IME replacement can leave an empty DOM input without
        // an input-clear action. Keep the accepted text and selection together.
        // Ordinary deletion still goes through select() and can clear both.
        if (emptyEdit && compositionEnd && hasSelection) {
            details.cancel();
            return;
        }
        onInputValueChange?.(next, details);
        if (details.isCanceled || inputValue !== undefined) return;
        if (emptyEdit && !compositionEnd) return;
        setDraft(next === label ? undefined : { text: next, selected });
    }
    function escapeClosed(details: Change) {
        if (clearWhenClosed) {
            if (!hasSelection && query === '') return false;
            clear(details);
        } else {
            if (query === label) return false;
            edit(label, details);
        }
        return true;
    }

    // Restore once when the owner accepts dismissal, even if the popup stays
    // mounted for an animation or the application controls its unmount.
    useLayoutEffect(() => {
        if (dismissal && query !== label) edit(label, dismissal);
    }, [dismissal]);

    return {
        root: { inputRef, value: selected, onValueChange: select, inputValue: query, onInputValueChange: edit },
        escapeClosed,
    };
}
