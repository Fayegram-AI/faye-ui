'use client';
import { Drawer as Base } from '@base-ui/react/drawer';
import { createContext, useContext, useState, type ComponentProps } from 'react';
import { configuredPart, styledPart } from '@fayegram-ai/provider/parts';
import { useThemedPortalProps } from '@fayegram-ai/provider/provider';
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
function Portal(props: ComponentProps<typeof Base.Portal>) {
    const modal = useContext(ModalContext);
    const portal = useThemedPortalProps({
        ...props,
        children: <>{modal && <div className="faye-ui-swipe-drawer-shield" aria-hidden="true"/>}{props.children}</>,
    });
    useModalScrollLock(modal && portal.container !== null, portal.container?.ownerDocument);
    return <Base.Portal {...portal}/>;
}
/** A drawer with swipe dismissal and snap points. Its position follows the swipe direction. */
export const SwipeDrawer = {
    Root: configuredPart(Root, 'swipe-drawer'),
    Provider: configuredPart(Base.Provider, 'swipe-drawer', 'provider'),
    VirtualKeyboardProvider: configuredPart(Base.VirtualKeyboardProvider, 'swipe-drawer', 'virtual-keyboard-provider'),
    createHandle: Base.createHandle,
    Portal: configuredPart(Portal, 'swipe-drawer', 'portal'),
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
