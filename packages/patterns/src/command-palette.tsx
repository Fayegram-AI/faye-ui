'use client';
import { useEffect, useState } from 'react';
import { useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/provider';
import { Dialog } from '@fayegram-ai/overlays/dialog';
import { Combobox } from '@fayegram-ai/controls/combobox';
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
    closeLabel?: string;
}
/** Search the commands supplied by your application. Use onSelect to run a command. */
export function CommandPalette(input: CommandPaletteProps) {
    const { locale, message } = useEnvironment();
    const { open, onOpenChange, commands, onSelect, title = message('commands'), placeholder = message('searchCommands'), emptyMessage = message('noCommands'), closeLabel = message('close') } = useConfiguredProps('command-palette', 'root', input);
    const [query, setQuery] = useState('');
    // Controlled parents can close the palette without invoking onOpenChange.
    useEffect(() => { if (!open) setQuery(''); }, [open]);
    const normalized = query.trim().toLocaleLowerCase(locale);
    const filtered = commands.filter(c => [c.label, ...c.keywords ?? []].join(' ').toLocaleLowerCase(locale).includes(normalized));
    return <Dialog.Root open={open} onOpenChange={(next) => {
            onOpenChange(next);
            if (!next)
                setQuery('');
        }}><Dialog.Portal><Dialog.Backdrop /><Dialog.Popup className="faye-ui-command-palette"><Dialog.Title>{title}</Dialog.Title><Combobox.Root<Command> inline open filter={null} items={filtered} value={null} inputValue={query} onInputValueChange={setQuery} onValueChange={value => {
            if (value) {
                onSelect(value);
                onOpenChange(false);
                setQuery('');
            }
        }} itemToStringLabel={item => item.label}><Combobox.Input aria-label={title} placeholder={placeholder} className="faye-ui-command-input"/><Combobox.List className="faye-ui-command-list">{(command: Command) => <Combobox.Item key={command.id} value={command} disabled={command.disabled}><div>{command.label}{command.description && <small>{command.description}</small>}</div></Combobox.Item>}</Combobox.List><Combobox.Empty>{emptyMessage}</Combobox.Empty></Combobox.Root><Dialog.Close className="faye-ui-command-close">{closeLabel}</Dialog.Close></Dialog.Popup></Dialog.Portal></Dialog.Root>;
}
