'use client';
import { Popover as Base } from '@base-ui/react/popover';
import { configuredPart, scopePositioner, styledPart } from '@fayegram-ai/provider/parts';
import type { ComponentProps } from 'react';
import { useThemedPortalProps } from '@fayegram-ai/provider/provider';
import { usePopupScrollRef } from './_popup-scroll.js';
import './popover.css';
import { dismissPart } from './_dismiss.js';
function Popup(props: ComponentProps<typeof Base.Popup>) { return <Base.Popup {...props} ref={usePopupScrollRef(props.ref)}/>; }
function Portal(props: ComponentProps<typeof Base.Portal>) {
    return <Base.Portal {...useThemedPortalProps(props)}/>;
}
export const Popover = {
    Root: configuredPart(Base.Root, 'popover'),
    Trigger: styledPart(Base.Trigger, 'popover', 'trigger'),
    Positioner: styledPart(scopePositioner(Base.Positioner), 'popover', 'positioner', { positionMethod: 'fixed', sideOffset: 6 }),
    Popup: styledPart(Popup, 'popover', 'popup'),
    Title: styledPart(Base.Title, 'popover', 'title'),
    Description: styledPart(Base.Description, 'popover', 'description'),
    Close: dismissPart(Base.Close, 'popover'),
    Arrow: styledPart(Base.Arrow, 'popover', 'arrow'),
    Portal: configuredPart(Portal, 'popover', 'portal'),
} as const;
