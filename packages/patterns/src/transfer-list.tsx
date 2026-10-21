"use client";
import { ArrowLeft, ArrowRight } from '@lucide/icons';
import { Icon } from '@fayegram-ai/core/icon';
import { useId, useRef, useState } from 'react';
import { useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/provider';
import { Checkbox } from '@fayegram-ai/controls/checkbox';
import { ControlLabel } from '@fayegram-ai/controls/field-layout';
import { Button } from '@fayegram-ai/controls/button';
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
    showSelectAll?: boolean;
    getSelectAllLabel?: (list: string) => string;
    emptyMessage?: string;
    addLabel?: string;
    removeLabel?: string;
    getMoveLabel?: (destination: string) => string;
    formatAnnouncement?: (count: number, destination: string) => string;
}
/** Move items between two groups. Pass items in display order and update value to accept a move. */
export function TransferList(input: TransferListProps) {
    const { message } = useEnvironment();
    const { items, value, onValueChange, availableLabel = message('available'), chosenLabel = message('chosen'), disabled = false, showSelectAll = false, getSelectAllLabel = (list: string) => `${message('selectAll')}: ${list}`, emptyMessage = message('noItems'), addLabel = message('add'), removeLabel = message('remove'), getMoveLabel = (destination: string) => message('moveSelected', { destination }), formatAnnouncement = (count: number, destination: string) => message('moved', { count, destination }) } = useConfiguredProps('transfer-list', 'root', input);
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
        setAnnouncement(formatAnnouncement(moving.length, toChosen ? chosenLabel : availableLabel));
        (toChosen ? rightRef : leftRef).current?.focus();
    };
    const list = (entries: readonly TransferItem[], label: string, side: 'available' | 'chosen') => {
        const enabled = entries.filter(item => !item.disabled), selectedCount = enabled.filter(item => checked.has(item.id)).length;
        const labelId = `${id}-${side}-select-all`;
        return <fieldset disabled={disabled}><legend>{label} <span>({entries.length})</span></legend>
            {showSelectAll && <ControlLabel className="faye-ui-transfer-select-all" controlId={labelId} disabled={disabled || !enabled.length} label={<span className="faye-ui-transfer-selection-summary"><span>{getSelectAllLabel(label)}</span><span className="faye-ui-transfer-count" aria-hidden="true">{selectedCount}/{enabled.length}</span></span>}>{attrs => <Checkbox.Root {...attrs} checked={enabled.length > 0 && selectedCount === enabled.length} indeterminate={selectedCount > 0 && selectedCount < enabled.length} onCheckedChange={active => setChecked(previous => {
                const next = new Set(previous); for (const item of enabled) active ? next.add(item.id) : next.delete(item.id); return next;
            })}><Checkbox.Indicator/></Checkbox.Root>}</ControlLabel>}
            <div className="faye-ui-transfer-items">{entries.length ? entries.map(item => <ControlLabel key={item.id} label={item.label} disabled={disabled || item.disabled}>{attrs => <Checkbox.Root {...attrs} checked={checked.has(item.id)} onCheckedChange={active => setChecked(previous => { const next = new Set(previous); active ? next.add(item.id) : next.delete(item.id); return next; })}><Checkbox.Indicator/></Checkbox.Root>}</ControlLabel>) : <p className="faye-ui-transfer-empty">{emptyMessage}</p>}</div>
        </fieldset>;
    };
    return <div className="faye-ui-transfer-list"><div ref={leftRef} role="group" tabIndex={-1} aria-label={availableLabel}>{list(available, availableLabel, 'available')}</div><div className="faye-ui-transfer-actions"><Button disabled={disabled || !movable(available).length} onClick={() => move(true)} aria-label={getMoveLabel(chosenLabel)}>{addLabel}<Icon icon={ArrowRight} size="sm" className="faye-ui-transfer-arrow"/></Button><Button disabled={disabled || !movable(chosen).length} onClick={() => move(false)} aria-label={getMoveLabel(availableLabel)}><Icon icon={ArrowLeft} size="sm" className="faye-ui-transfer-arrow"/>{removeLabel}</Button></div><div ref={rightRef} role="group" tabIndex={-1} aria-label={chosenLabel}>{list(chosen, chosenLabel, 'chosen')}</div><span className="faye-ui-transfer-announcement" id={`${id}-status`} role="status">{announcement}</span></div>;
}
