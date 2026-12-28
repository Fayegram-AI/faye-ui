'use client';
// Dialog and AlertDialog share modal behavior while resolving their own settings.
import { Dialog as Base } from '@base-ui/react/dialog';
import { createContext, useContext, useState, type ComponentProps } from 'react';
import { useModalScrollLock } from './_scroll-lock.js';
import { useThemedPortalProps } from '@fayegram-ai/provider/provider';

const ModalContext = createContext(false);
export const Root: typeof Base.Root = ({ modal = true, open, defaultOpen = false, onOpenChange, ...props }) => {
    const [uncontrolled, setUncontrolled] = useState(defaultOpen);
    const active = open ?? uncontrolled;
    return <ModalContext.Provider value={modal === true && active}><Base.Root {...props} open={open} defaultOpen={defaultOpen} modal={modal === true ? 'trap-focus' : modal} onOpenChange={(next, details) => {
        onOpenChange?.(next, details);
        if (!details.isCanceled) setUncontrolled(next);
    }}/></ModalContext.Provider>;
};
export function Portal(props: ComponentProps<typeof Base.Portal>) {
    const modal = useContext(ModalContext);
    const portal = useThemedPortalProps({
        ...props,
        children: <>{modal && <div className="faye-ui-dialog-shield" aria-hidden="true"/>}{props.children}</>,
    });
    useModalScrollLock(modal && portal.container !== null, portal.container?.ownerDocument);
    return <Base.Portal {...portal}/>;
}
