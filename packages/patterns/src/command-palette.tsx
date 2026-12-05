'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/context';
import { Dialog } from '@fayegram-ai/overlays/dialog';
import { X } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';
import { IconButton } from '@fayegram-ai/controls/button';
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
    /** Optional dismissal artwork; the built-in close icon is used by default. */
    closeIcon?: ReactNode;
}
/** Search the commands supplied by your application. Use onSelect to run a command. */
export function CommandPalette(input: CommandPaletteProps) {
    const { locale, message } = useEnvironment();
    const { open, onOpenChange, commands, onSelect, title = message('commands'), placeholder = message('searchCommands'), emptyMessage = message('noCommands'), closeLabel = message('close'), closeIcon } = useConfiguredProps('command-palette', 'root', input);
    const [query, setQuery] = useState('');
    const search = useRef<HTMLInputElement>(null);
    // Controlled parents can close the palette without invoking onOpenChange.
    useEffect(() => { if (!open) setQuery(''); }, [open]);
    const normalized = query.trim().toLocaleLowerCase(locale);
    const filtered = commands.filter(c => [c.label, ...c.keywords ?? []].join(' ').toLocaleLowerCase(locale).includes(normalized));
    return <Dialog.Root open={open} onOpenChange={(next) => {
            onOpenChange(next);
            if (!next)
                setQuery('');
        }}><Dialog.Portal><Dialog.Backdrop /><Dialog.Popup className="faye-ui-command-palette" initialFocus={search}><Dialog.Header><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="faye-ui-command-close" aria-label={closeLabel} render={<IconButton size="sm" variant="ghost" aria-label={closeLabel}>{closeIcon === undefined ? <Icon icon={X} size="sm"/> : closeIcon}</IconButton>}>{closeIcon}</Dialog.Close></Dialog.Header><div className="faye-ui-command-search"><Combobox.Root<Command> inline open filter={null} items={filtered} value={null} inputValue={query} onInputValueChange={setQuery} onValueChange={value => {
            if (value) {
                onSelect(value);
                onOpenChange(false);
                setQuery('');
            }
        }} itemToStringLabel={item => item.label}><Combobox.Input ref={search} aria-label={title} placeholder={placeholder} className="faye-ui-command-input"/><Combobox.List className="faye-ui-command-list">{(command: Command) => <Combobox.Item key={command.id} value={command} disabled={command.disabled}><div>{command.label}{command.description && <small className="faye-ui-command-description">{command.description}</small>}</div></Combobox.Item>}</Combobox.List><Combobox.Empty>{emptyMessage}</Combobox.Empty></Combobox.Root></div></Dialog.Popup></Dialog.Portal></Dialog.Root>;
}
