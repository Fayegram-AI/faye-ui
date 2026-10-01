'use client';
import { useState } from 'react';
import { Dialog } from '@faye-ui/overlays/dialog';
import { Combobox } from '@faye-ui/controls/combobox';
import './command-palette.css';
export interface Command {
    readonly id: string;
    readonly label: string;
    readonly description?: string;
    readonly keywords?: readonly string[];
    readonly disabled?: boolean;
}
export interface CommandPaletteProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    commands: readonly Command[];
    onSelect: (command: Command) => void;
    title?: string;
    placeholder?: string;
    emptyMessage?: string;
}
/** Search the commands supplied by your application. Use onSelect to run a command. */
export function CommandPalette({ open, onOpenChange, commands, onSelect, title = 'Commands', placeholder = 'Search commands…', emptyMessage = 'No matching commands' }: CommandPaletteProps) {
    const [query, setQuery] = useState('');
    const normalized = query.trim().toLocaleLowerCase();
    const filtered = commands.filter(c => [c.label, ...c.keywords ?? []].join(' ').toLocaleLowerCase().includes(normalized));
    return <Dialog.Root open={open} onOpenChange={(next) => {
            onOpenChange(next);
            if (!next)
                setQuery('');
        }}><Dialog.Portal><Dialog.Backdrop /><Dialog.Popup className="faye-command-palette"><Dialog.Title>{title}</Dialog.Title><Combobox.Root<Command> inline open filter={null} items={filtered} value={null} inputValue={query} onInputValueChange={setQuery} onValueChange={value => {
            if (value) {
                onSelect(value);
                onOpenChange(false);
                setQuery('');
            }
        }} itemToStringLabel={item => item.label}><Combobox.Input aria-label={title} placeholder={placeholder} className="faye-command-input"/><Combobox.List className="faye-command-list">{(command: Command) => <Combobox.Item key={command.id} value={command} disabled={command.disabled}><div>{command.label}{command.description && <small>{command.description}</small>}</div></Combobox.Item>}</Combobox.List><Combobox.Empty>{emptyMessage}</Combobox.Empty></Combobox.Root><Dialog.Close className="faye-command-close">Close</Dialog.Close></Dialog.Popup></Dialog.Portal></Dialog.Root>;
}
