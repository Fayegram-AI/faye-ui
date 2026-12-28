'use client';
import { Check, ChevronRight } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';
import { Menu as Base } from '@base-ui/react/menu';
import { configuredPart, scopeMenuRoot, scopePositioner, styledBackdrop, styledPart } from '@fayegram-ai/provider/parts';
import { useContext, type ComponentProps } from 'react';
import { ContextMenuOpen } from './_menu-context.js';
import { useThemedPortalProps } from '@fayegram-ai/provider/provider';
import { usePopupScrollRef } from './_popup-scroll.js';
import './menu.css';
// Keep render-function payloads generic across the scope adapter.
const Root = /* @__PURE__ */ scopeMenuRoot(Base.Root, 'menu') as typeof Base.Root;
const Anchored = /* @__PURE__ */ scopePositioner(Base.Positioner);

function Positioner(props: ComponentProps<typeof Base.Positioner>) {
    const contextMenu = useContext(ContextMenuOpen) !== null;
    return <Anchored {...props} positionMethod={contextMenu ? 'fixed' : props.positionMethod}/>;
}

function Popup(props: ComponentProps<typeof Base.Popup>) { return <Base.Popup {...props} ref={usePopupScrollRef(props.ref)}/>; }
function Portal(props: ComponentProps<typeof Base.Portal>) {
    return <Base.Portal {...useThemedPortalProps(props)}/>;
}
function SubmenuTrigger({ children, ...props }: ComponentProps<typeof Base.SubmenuTrigger>) { return <Base.SubmenuTrigger {...props}>{children}<Icon icon={ChevronRight} size="sm" mirrorInRtl className="faye-ui-menu-submenu-chevron"/></Base.SubmenuTrigger>; }
export const Menu = {
    Root: configuredPart(Root, 'menu', 'root', { highlightItemOnHover: false }),
    SubmenuRoot: configuredPart(Base.SubmenuRoot, 'menu', 'submenu-root', { highlightItemOnHover: false }),
    RadioGroup: styledPart(Base.RadioGroup, 'menu', 'radio-group'),
    Trigger: styledPart(Base.Trigger, 'menu', 'trigger'),
    Positioner: styledPart(Positioner, 'menu', 'positioner', { positionMethod: 'fixed', sideOffset: 6 }),
    Popup: styledPart(Popup, 'menu', 'popup'),
    Item: styledPart(Base.Item, 'menu', 'item'),
    LinkItem: configuredPart(styledPart(Base.LinkItem, 'menu', 'item'), 'menu', 'link-item'),
    CheckboxItemIndicator: styledPart(Base.CheckboxItemIndicator, 'menu', 'checkbox-item-indicator', { children: <Icon icon={Check} size="sm"/> }, 'item-indicator'),
    RadioItemIndicator: styledPart(Base.RadioItemIndicator, 'menu', 'radio-item-indicator', { children: <Icon icon={Check} size="sm"/> }, 'item-indicator'),
    Backdrop: styledBackdrop(Base.Backdrop, 'menu'),
    Arrow: styledPart(Base.Arrow, 'menu', 'arrow'),
    Viewport: styledPart(Base.Viewport, 'menu', 'viewport'),
    createHandle: Base.createHandle,
    CheckboxItem: styledPart(Base.CheckboxItem, 'menu', 'checkbox-item'),
    RadioItem: styledPart(Base.RadioItem, 'menu', 'radio-item'),
    Group: styledPart(Base.Group, 'menu', 'group'),
    GroupLabel: styledPart(Base.GroupLabel, 'menu', 'group-label'),
    Separator: styledPart(Base.Separator, 'menu', 'separator'),
    SubmenuTrigger: styledPart(SubmenuTrigger, 'menu', 'submenu-trigger'),
    Portal: configuredPart(Portal, 'menu', 'portal'),
} as const;
