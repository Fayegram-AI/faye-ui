'use client';
import { AlertDialog as Base } from '@base-ui/react/alert-dialog';
import { styledPart } from '@fayegram-ai/provider/parts';
import { Dialog } from './dialog.js';
import './alert-dialog.css';
import { dismissPart } from './_dismiss.js';
export const AlertDialog = {
    Root: ((props) => <Dialog.Root {...props} modal disablePointerDismissal/>) as typeof Base.Root,
    createHandle: Base.createHandle,
    Trigger: styledPart(Base.Trigger, 'alert-dialog', 'trigger'),
    Backdrop: styledPart(Base.Backdrop, 'alert-dialog', 'backdrop'),
    Popup: styledPart(Base.Popup, 'alert-dialog', 'popup', { role: 'alertdialog' }),
    Title: styledPart(Base.Title, 'alert-dialog', 'title'),
    Description: styledPart(Base.Description, 'alert-dialog', 'description'),
    Close: dismissPart(Base.Close, 'alert-dialog'),
    Viewport: styledPart(Base.Viewport, 'alert-dialog', 'viewport'),
    Header: styledPart('div', 'alert-dialog', 'header'),
    Body: styledPart('div', 'alert-dialog', 'body'),
    Actions: styledPart('div', 'alert-dialog', 'actions'),
    Portal: Dialog.Portal,
} as const;
