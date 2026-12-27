'use client';
import { Dialog as Base } from '@base-ui/react/dialog';
import { styledPart } from '@fayegram-ai/provider/parts';
import { createContext, useContext, useState, type ComponentProps } from 'react';
import { useModalScrollLock } from './_scroll-lock.js';
import { useThemedPortalProps } from '@fayegram-ai/provider/provider';
import './dialog.css';
import { dismissPart } from './_dismiss.js';
const ModalContext = createContext(false);
const Root: typeof Base.Root = ({ modal = true, open, defaultOpen = false, onOpenChange, ...props }) => {
    const [uncontrolled, setUncontrolled] = useState(defaultOpen);
    const active = open ?? uncontrolled;
    return <ModalContext.Provider value={modal === true && active}><Base.Root {...props} open={open} defaultOpen={defaultOpen} modal={modal === true ? 'trap-focus' : modal} onOpenChange={(next, details) => {
        onOpenChange?.(next, details);
        if (!details.isCanceled) setUncontrolled(next);
    }}/></ModalContext.Provider>;
};
function Portal(props: ComponentProps<typeof Base.Portal>) {
    const modal = useContext(ModalContext);
    const portal = useThemedPortalProps({
        ...props,
        children: <>{modal && <div className="faye-ui-dialog-shield" aria-hidden="true"/>}{props.children}</>,
    });
    useModalScrollLock(modal && portal.container !== null, portal.container?.ownerDocument);
    return <Base.Portal {...portal}/>;
}
export const Dialog = {
    Root,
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
    Portal,
} as const;
