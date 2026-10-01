"use client";
import { useId, useRef, useState } from 'react';
import { Checkbox } from '@faye-ui/controls/checkbox';
import { Button } from '@faye-ui/controls/button';
import './transfer-list.css';
export interface TransferItem {
    id: string;
    label: string;
    disabled?: boolean;
}
export interface TransferListProps {
    items: readonly TransferItem[];
    value: readonly string[];
    onValueChange: (value: string[]) => void;
    availableLabel?: string;
    chosenLabel?: string;
    disabled?: boolean;
}
/** Move items between two groups. Pass items in display order and update value to accept a move. */
export function TransferList({ items, value, onValueChange, availableLabel = 'Available', chosenLabel = 'Chosen', disabled = false }: TransferListProps) {
    const id = useId();
    const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());
    const [announcement, setAnnouncement] = useState('');
    const leftRef = useRef<HTMLDivElement>(null);
    const rightRef = useRef<HTMLDivElement>(null);
    const unique = new Set(items.map(item => item.id));
    if (unique.size !== items.length || new Set(value).size !== value.length || value.some(key => !unique.has(key)))
        throw new Error('TransferList requires unique item IDs and a valid controlled value');
    const selected = new Set(value);
    const available = items.filter(item => !selected.has(item.id));
    const chosen = items.filter(item => selected.has(item.id));
    const movable = (list: readonly TransferItem[]) => list.filter(item => checked.has(item.id) && !item.disabled);
    const move = (toChosen: boolean) => {
        const moving = movable(toChosen ? available : chosen);
        if (!moving.length || disabled)
            return;
        const next = new Set(value);
        for (const item of moving)
            toChosen ? next.add(item.id) : next.delete(item.id);
        onValueChange(items.filter(item => next.has(item.id)).map(item => item.id));
        setChecked(new Set());
        setAnnouncement(`${moving.length} moved to ${toChosen ? chosenLabel : availableLabel}`);
        (toChosen ? rightRef : leftRef).current?.focus();
    };
    const list = (entries: readonly TransferItem[], label: string, side: string) => <fieldset disabled={disabled}><legend>{label} <span>({entries.length})</span></legend><div className="faye-transfer-items">{entries.length ? entries.map(item => <label key={item.id}><Checkbox.Root checked={checked.has(item.id)} disabled={item.disabled} onCheckedChange={active => setChecked(previous => { const next = new Set(previous); active ? next.add(item.id) : next.delete(item.id); return next; })}><Checkbox.Indicator>✓</Checkbox.Indicator></Checkbox.Root><span>{item.label}</span></label>) : <p className="faye-transfer-empty">No items</p>}</div></fieldset>;
    return <div className="faye-transfer-list"><div ref={leftRef} tabIndex={-1} aria-label={availableLabel}>{list(available, availableLabel, 'available')}</div><div className="faye-transfer-actions"><Button disabled={disabled || !movable(available).length} onClick={() => move(true)} aria-label={`Move selected to ${chosenLabel}`}>Add →</Button><Button disabled={disabled || !movable(chosen).length} onClick={() => move(false)} aria-label={`Move selected to ${availableLabel}`}>← Remove</Button></div><div ref={rightRef} tabIndex={-1} aria-label={chosenLabel}>{list(chosen, chosenLabel, 'chosen')}</div><span className="faye-transfer-announcement" id={`${id}-status`} role="status">{announcement}</span></div>;
}
