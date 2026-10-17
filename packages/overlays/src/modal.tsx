'use client';
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { Dialog } from './dialog.js';
import { useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/provider';
import './modal.css';
import { stateClass } from '@fayegram-ai/core/utils';
export interface ModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: ReactNode;
    /** Associate an opening control with the dialog for dismissal and focus restoration. */
    trigger?: ReactElement;
    description?: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
    /** Accessible label for the close control; localizable through modal/root settings. */
    closeLabel?: string;
    /** Override the default icon, events, styling or render element. */
    closeProps?: ComponentProps<typeof Dialog.Close>;
    size?: 'sm' | 'md' | 'lg';
}
export function Modal(input: ModalProps) { const { message } = useEnvironment(); const { open, onOpenChange, title, trigger, description, children, footer, size = 'md', closeLabel = message('closeDialog'), closeProps } = useConfiguredProps('modal', 'root', input); return <Dialog.Root open={open} onOpenChange={onOpenChange}>{trigger && <Dialog.Trigger render={trigger}/>}<Dialog.Portal><Dialog.Backdrop /><Dialog.Popup data-size={size}><Dialog.Header className="faye-ui-modal-header"><Dialog.Title>{title}</Dialog.Title><Dialog.Close aria-label={closeLabel} {...closeProps} className={stateClass('faye-ui-modal-close',closeProps?.className)}/>{description != null && typeof description !== 'boolean' && <Dialog.Description>{description}</Dialog.Description>}</Dialog.Header><Dialog.Body className="faye-ui-modal-body">{children}</Dialog.Body>{footer != null && typeof footer !== 'boolean' && <Dialog.Actions className="faye-ui-modal-footer">{footer}</Dialog.Actions>}</Dialog.Popup></Dialog.Portal></Dialog.Root>; }
