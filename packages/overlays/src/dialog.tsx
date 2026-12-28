'use client';
import { Dialog as Base } from '@base-ui/react/dialog';
import { configuredPart, styledPart } from '@fayegram-ai/provider/parts';
import { Root, Portal } from './_dialog.js';
import './dialog.css';
import { dismissPart } from './_dismiss.js';
export const Dialog = {
    Root: configuredPart(Root, 'dialog'),
    createHandle: Base.createHandle,
    Trigger: styledPart(Base.Trigger, 'dialog', 'trigger'),
    Backdrop: styledPart(Base.Backdrop, 'dialog', 'backdrop'),
    Popup: styledPart(Base.Popup, 'dialog', 'popup'),
    Title: styledPart(Base.Title, 'dialog', 'title'),
    Description: styledPart(Base.Description, 'dialog', 'description'),
    Close: dismissPart(Base.Close, 'dialog'),
    Viewport: styledPart(Base.Viewport, 'dialog', 'viewport'),
    Header: styledPart('div', 'dialog', 'header'),
    Body: styledPart('div', 'dialog', 'body'),
    Actions: styledPart('div', 'dialog', 'actions'),
    Portal: configuredPart(Portal, 'dialog', 'portal'),
} as const;
