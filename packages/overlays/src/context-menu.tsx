'use client';
import './context-menu.css';
import { ContextMenu as Base } from '@base-ui/react/context-menu';
import { useContext, useState, type ComponentProps } from 'react';
import { styledPart } from '@fayegram-ai/provider/parts';
import { useThemedPortalProps } from '@fayegram-ai/provider/provider';
import { Menu } from './menu.js';
import { useModalScrollLock } from './_scroll-lock.js';
import { ContextMenuOpen } from './_menu-context.js';
const Root: typeof Base.Root = ({open, defaultOpen = false, onOpenChange, ...props}) => {
    const [uncontrolled,setUncontrolled] = useState(defaultOpen);
    return <ContextMenuOpen value={open ?? uncontrolled}><Base.Root highlightItemOnHover={false} {...props} open={open} defaultOpen={defaultOpen} onOpenChange={(next,details)=>{
        onOpenChange?.(next,details);
        if (!details.isCanceled) setUncontrolled(next);
    }}/></ContextMenuOpen>;
};
function Portal(props: ComponentProps<typeof Base.Portal>) {
    const open = useContext(ContextMenuOpen);
    const portal = useThemedPortalProps(props);
    useModalScrollLock(open === true && portal.container !== null, portal.container?.ownerDocument, true);
    return <Base.Portal {...portal}/>;
}
/** Context menu that supports keyboard, pointer and long-press activation. */
const Trigger = styledPart(Base.Trigger, 'context-menu', 'trigger');
export const ContextMenu: Omit<typeof Menu, 'Root' | 'Trigger'> & { readonly Root: typeof Base.Root; readonly Trigger: typeof Trigger } = { ...Menu, Root, Trigger, Portal };
