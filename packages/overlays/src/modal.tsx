'use client';
import { X } from '@lucide/icons';
import { Icon } from '@fayegram-ai/core/icon';
import type { ReactNode } from 'react';
import { Dialog } from './dialog.js';
import { useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/provider';
import './modal.css';
export interface ModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: ReactNode;
    description?: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
    /** Accessible label for the close control; localizable through modal/root settings. */
    closeLabel?: string;
    size?: 'sm' | 'md' | 'lg';
}
export function Modal(input: ModalProps) { const { message } = useEnvironment(); const { open, onOpenChange, title, description, children, footer, size = 'md', closeLabel = message('closeDialog') } = useConfiguredProps('modal', 'root', input); return <Dialog.Root open={open} onOpenChange={onOpenChange}><Dialog.Portal><Dialog.Backdrop /><Dialog.Popup data-size={size}><header className="faye-modal-header"><div><Dialog.Title>{title}</Dialog.Title>{description != null && typeof description !== 'boolean' && <Dialog.Description>{description}</Dialog.Description>}</div><Dialog.Close className="faye-modal-close" aria-label={closeLabel}><Icon icon={X} size="sm"/></Dialog.Close></header><div className="faye-modal-body">{children}</div>{footer != null && typeof footer !== 'boolean' && <footer className="faye-modal-footer">{footer}</footer>}</Dialog.Popup></Dialog.Portal></Dialog.Root>; }
