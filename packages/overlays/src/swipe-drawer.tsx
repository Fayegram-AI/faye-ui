'use client';
import { Drawer as Base } from '@base-ui/react/drawer';
import { createContext, useCallback, useContext, useState, type ComponentProps } from 'react';
import { styledPart } from '@fayegram-ai/provider/parts';
import { PortalTheme } from '@fayegram-ai/provider/provider';
import { useEnvironment } from '@fayegram-ai/provider/context';
import './swipe-drawer.css';
import { dismissPart } from './_dismiss.js';
import { useModalScrollLock } from './_scroll-lock.js';
const ModalContext = createContext(false);
const Root: typeof Base.Root = ({ modal = true, open, defaultOpen = false, onOpenChange, ...props }) => {
    const [uncontrolled, setUncontrolled] = useState(defaultOpen);
    return <ModalContext.Provider value={modal === true && (open ?? uncontrolled)}><Base.Root {...props} open={open} defaultOpen={defaultOpen} modal={modal === true ? 'trap-focus' : modal} onOpenChange={(next, details) => {
        onOpenChange?.(next, details);
        if (!details.isCanceled) setUncontrolled(next);
    }}/></ModalContext.Provider>;
};
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) {
    const environment = useEnvironment(), modal = useContext(ModalContext);
    const target = container ?? environment.portalContainer ?? environment.ownerDocument?.body;
    const owner = useCallback(() => {
        const node = target && 'current' in target ? target.current : target;
        return node?.ownerDocument ?? environment.ownerDocument;
    }, [target, environment.ownerDocument]);
    useModalScrollLock(modal, owner);
    return <Base.Portal {...props} container={target}><PortalTheme>{modal && <div className="faye-ui-swipe-drawer-shield" aria-hidden="true"/>}{children}</PortalTheme></Base.Portal>;
}
/** A drawer with swipe dismissal and snap points. Its position follows the swipe direction. */
export const SwipeDrawer = {
    Root, Provider: Base.Provider, VirtualKeyboardProvider: Base.VirtualKeyboardProvider, createHandle: Base.createHandle, Portal,
    Trigger: styledPart(Base.Trigger, 'swipe-drawer', 'trigger'),
    SwipeArea: styledPart(Base.SwipeArea, 'swipe-drawer', 'swipe-area'),
    Backdrop: styledPart(Base.Backdrop, 'swipe-drawer', 'backdrop'),
    Viewport: styledPart(Base.Viewport, 'swipe-drawer', 'viewport'),
    Popup: styledPart(Base.Popup, 'swipe-drawer', 'popup'),
    Content: styledPart(Base.Content, 'swipe-drawer', 'content'),
    Header: styledPart('div', 'swipe-drawer', 'header'),
    Title: styledPart(Base.Title, 'swipe-drawer', 'title'),
    Description: styledPart(Base.Description, 'swipe-drawer', 'description'),
    Close: dismissPart(Base.Close, 'swipe-drawer'),
    Indent: styledPart(Base.Indent, 'swipe-drawer', 'indent'),
    IndentBackground: styledPart(Base.IndentBackground, 'swipe-drawer', 'indent-background'),
} as const;
