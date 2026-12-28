'use client';
import { AlertDialog as Base } from '@base-ui/react/alert-dialog';
import { configuredPart, styledPart } from '@fayegram-ai/provider/parts';
import { Root, Portal } from './_dialog.js';
import './alert-dialog.css';
import { dismissPart } from './_dismiss.js';
const AlertRoot: typeof Base.Root = props => <Root {...props} modal disablePointerDismissal/>;
export const AlertDialog = {
    Root: configuredPart(AlertRoot, 'alert-dialog'),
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
    Portal: configuredPart(Portal, 'alert-dialog', 'portal'),
} as const;
