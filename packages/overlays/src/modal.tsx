'use client';
import type { ReactNode } from 'react';
import { Dialog } from './dialog.js';
import './modal.css';
export interface ModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: ReactNode;
    description?: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
    size?: 'sm' | 'md' | 'lg';
}
export function Modal({ open, onOpenChange, title, description, children, footer, size = 'md' }: ModalProps) { return <Dialog.Root open={open} onOpenChange={onOpenChange}><Dialog.Portal><Dialog.Backdrop /><Dialog.Popup data-size={size}><header className="faye-modal-header"><div><Dialog.Title>{title}</Dialog.Title>{description && <Dialog.Description>{description}</Dialog.Description>}</div><Dialog.Close className="faye-modal-close" aria-label="Close dialog">×</Dialog.Close></header><div className="faye-modal-body">{children}</div>{footer && <footer className="faye-modal-footer">{footer}</footer>}</Dialog.Popup></Dialog.Portal></Dialog.Root>; }
