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
    /** Close on Escape by default. Choose clear-query-first to dismiss a nonempty search before closing. */
    escapeBehavior?: 'close' | 'clear-query-first';
    /** Optional dismissal artwork; the built-in close icon is used by default. */
    closeIcon?: ReactNode;
}
/** Search the commands supplied by your application. Use onSelect to run a command. */
export function CommandPalette(input: CommandPaletteProps) {
    const { locale, message } = useEnvironment();
    const {
        open, onOpenChange, commands, onSelect, closeIcon, escapeBehavior = 'close',
        title = message('commands'), placeholder = message('searchCommands'),
        emptyMessage = message('noCommands'), closeLabel,
    } = useConfiguredProps('command-palette', 'root', input);
    const [query, setQuery] = useState('');
    const search = useRef<HTMLInputElement>(null);
    // The parent can close externally or decline a dismissal request.
    useEffect(() => { if (!open) setQuery(''); }, [open]);
    const normalized = query.trim().toLocaleLowerCase(locale);
    const filtered = commands.filter(command => [command.label, ...command.keywords ?? []]
        .some(term => term.toLocaleLowerCase(locale).includes(normalized)));

    return <Dialog.Root open={open} onOpenChange={(next, details) => {
        if (!next && details.reason === 'escape-key') {
            if (details.event.repeat || details.event.isComposing) {
                details.cancel();
                return;
            }
            if (escapeBehavior === 'clear-query-first' && query !== '') {
                details.cancel();
                setQuery('');
                return;
            }
        }
        onOpenChange(next);
    }}>
        <Dialog.Portal>
            <Dialog.Backdrop/>
            <Dialog.Popup className="faye-ui-command-palette" initialFocus={search}>
                <Dialog.Header>
                    <Dialog.Title>{title}</Dialog.Title>
                    <Dialog.Close className="faye-ui-command-close" aria-label={closeLabel} render={props =>
                        <IconButton {...props} size="sm" variant="ghost" aria-label={props['aria-label'] ?? message('close')}>
                            {props.children}
                        </IconButton>
                    }>{closeIcon === undefined ? <Icon icon={X} size="sm"/> : closeIcon}</Dialog.Close>
                </Dialog.Header>
                <div className="faye-ui-command-search">
                    <Combobox.Root<Command> inline open filter={null} items={filtered} value={null} inputValue={query}
                        onInputValueChange={setQuery} itemToStringLabel={command => command.label} onValueChange={command => {
                            if (!command) return;
                            onSelect(command);
                            onOpenChange(false);
                        }}>
                        <Combobox.Input ref={search} aria-label={title} placeholder={placeholder} className="faye-ui-command-input"/>
                        <Combobox.List className="faye-ui-command-list">
                            {(command: Command) => <Combobox.Item key={command.id} value={command} disabled={command.disabled}>
                                <div>{command.label}{command.description && <small className="faye-ui-command-description">{command.description}</small>}</div>
                            </Combobox.Item>}
                        </Combobox.List>
                        <Combobox.Empty>{emptyMessage}</Combobox.Empty>
                    </Combobox.Root>
                </div>
            </Dialog.Popup>
        </Dialog.Portal>
    </Dialog.Root>;
}
