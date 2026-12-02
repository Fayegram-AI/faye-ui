'use client';
import './context-menu.css';
import { ContextMenu as Base } from '@base-ui/react/context-menu';
import { createContext, useCallback, useContext, useState, type ComponentProps } from 'react';
import { styledPart } from '@fayegram-ai/provider/parts';
import { useEnvironment } from '@fayegram-ai/provider/provider';
import { Menu } from './menu.js';
import { useModalScrollLock } from './_scroll-lock.js';
const OpenContext = createContext(false);
const Root: typeof Base.Root = ({open, defaultOpen = false, onOpenChange, ...props}) => {
    const [uncontrolled,setUncontrolled] = useState(defaultOpen);
    return <OpenContext.Provider value={open ?? uncontrolled}><Base.Root highlightItemOnHover={false} {...props} open={open} defaultOpen={defaultOpen} onOpenChange={(next,details)=>{
        onOpenChange?.(next,details);
        if (!details.isCanceled) setUncontrolled(next);
    }}/></OpenContext.Provider>;
};
function Portal({container,...props}: ComponentProps<typeof Menu.Portal>) {
    const environment=useEnvironment(),open=useContext(OpenContext);
    const target=container ?? environment.portalContainer ?? environment.ownerDocument?.body;
    const owner=useCallback(()=>{const node=target && 'current' in target ? target.current : target;return node?.ownerDocument ?? environment.ownerDocument;},[target,environment.ownerDocument]);
    useModalScrollLock(open,owner,true);
    return <Menu.Portal {...props} container={target}/>;
}
/** Context menu that supports keyboard, pointer and long-press activation. */
const Trigger = styledPart(Base.Trigger, 'context-menu', 'trigger');
export const ContextMenu: Omit<typeof Menu, 'Root' | 'Trigger'> & { readonly Root: typeof Base.Root; readonly Trigger: typeof Trigger } = { ...Menu, Root, Trigger, Portal };
