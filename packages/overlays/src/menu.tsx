'use client';
import { Check, ChevronRight } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';
import { Menu as Base } from '@base-ui/react/menu';
import { styledPart } from '@fayegram-ai/provider/parts';
import type { ComponentProps } from 'react';
import { PortalTheme } from '@fayegram-ai/provider/provider';
import { useEnvironment } from '@fayegram-ai/provider/context';
import { usePopupScrollRef } from './_popup-scroll.js';
import './menu.css';
function Popup(props: ComponentProps<typeof Base.Popup>) { return <Base.Popup {...props} ref={usePopupScrollRef(props.ref)}/>; }
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
function SubmenuTrigger({ children, ...props }: ComponentProps<typeof Base.SubmenuTrigger>) { return <Base.SubmenuTrigger {...props}>{children}<Icon icon={ChevronRight} size="sm" mirrorInRtl className="faye-ui-menu-submenu-chevron"/></Base.SubmenuTrigger>; }
export const Menu = {
    Root: ((props) => <Base.Root modal={false} highlightItemOnHover={false} {...props}/>) as typeof Base.Root,
    SubmenuRoot: ((props) => <Base.SubmenuRoot highlightItemOnHover={false} {...props}/>) as typeof Base.SubmenuRoot,
    RadioGroup: Base.RadioGroup,
    Trigger: styledPart(Base.Trigger, 'menu', 'trigger'),
    Positioner: styledPart(Base.Positioner, 'menu', 'positioner', { positionMethod: 'fixed', sideOffset: 6 }),
    Popup: styledPart(Popup, 'menu', 'popup'),
    Item: styledPart(Base.Item, 'menu', 'item'),
    LinkItem: styledPart(Base.LinkItem, 'menu', 'item'),
    CheckboxItemIndicator: styledPart(Base.CheckboxItemIndicator, 'menu', 'checkbox-item-indicator', { children: <Icon icon={Check} size="sm"/> }),
    RadioItemIndicator: styledPart(Base.RadioItemIndicator, 'menu', 'radio-item-indicator', { children: <Icon icon={Check} size="sm"/> }),
    Backdrop: styledPart(Base.Backdrop, 'menu', 'backdrop'),
    Arrow: styledPart(Base.Arrow, 'menu', 'arrow'),
    Viewport: styledPart(Base.Viewport, 'menu', 'viewport'),
    createHandle: Base.createHandle,
    CheckboxItem: styledPart(Base.CheckboxItem, 'menu', 'checkbox-item'),
    RadioItem: styledPart(Base.RadioItem, 'menu', 'radio-item'),
    Group: styledPart(Base.Group, 'menu', 'group'),
    GroupLabel: styledPart(Base.GroupLabel, 'menu', 'group-label'),
    Separator: styledPart(Base.Separator, 'menu', 'separator'),
    SubmenuTrigger: styledPart(SubmenuTrigger, 'menu', 'submenu-trigger'),
    Portal,
} as const;
