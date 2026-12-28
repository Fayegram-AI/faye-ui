'use client';
import { PreviewCard as Base } from '@base-ui/react/preview-card';
import { configuredPart, scopePositioner, styledPart } from '@fayegram-ai/provider/parts';
import type { ComponentProps } from 'react';
import { useThemedPortalProps } from '@fayegram-ai/provider/provider';
import { usePopupScrollRef } from './_popup-scroll.js';
import './preview-card.css';
function Popup(props: ComponentProps<typeof Base.Popup>) { return <Base.Popup {...props} ref={usePopupScrollRef(props.ref)}/>; }
function Portal(props: ComponentProps<typeof Base.Portal>) {
    return <Base.Portal {...useThemedPortalProps(props)}/>;
}
export const PreviewCard = {
    Root: configuredPart(Base.Root, 'preview-card'),
    Trigger: styledPart(Base.Trigger, 'preview-card', 'trigger'),
    Positioner: styledPart(scopePositioner(Base.Positioner), 'preview-card', 'positioner', { positionMethod: 'fixed', sideOffset: 6 }),
    Popup: styledPart(Popup, 'preview-card', 'popup'),
    Arrow: styledPart(Base.Arrow, 'preview-card', 'arrow'),
    Portal: configuredPart(Portal, 'preview-card', 'portal'),
} as const;
