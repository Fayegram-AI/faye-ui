'use client';
import { Toast as Base } from '@base-ui/react/toast';
import { styledPart } from '@fayegram-ai/provider/parts';
import { isValidElement, useRef, type ComponentProps, type ComponentPropsWithRef } from 'react';
import { X } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';
import { PortalTheme } from '@fayegram-ai/provider/provider';
import { useEnvironment, useComponentStyle } from '@fayegram-ai/provider/context';
import { StatusGlyph } from './_status-icon.js';
import './toast.css';
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
function Close(props: ComponentProps<typeof Base.Close>) {
    const { message } = useEnvironment();
    const rendered = isValidElement<{children?: unknown; 'aria-label'?: string; 'aria-hidden'?: ComponentProps<typeof Base.Close>['aria-hidden']}>(props.render) ? props.render : undefined;
    const iconOnly = props.children === undefined && rendered?.props.children === undefined;
    return <Base.Close {...props} aria-hidden={props['aria-hidden'] ?? rendered?.props['aria-hidden'] ?? false} aria-label={props['aria-label'] ?? rendered?.props['aria-label'] ?? (iconOnly ? message('dismissNotification') : undefined)} {...(iconOnly ? {children:<Icon icon={X} size="sm"/>} : {})}/>;
}
function NotificationIcon({ children, ...props }: ComponentPropsWithRef<'span'>) {
    const { variants } = useComponentStyle('toast', 'icon');
    return <span {...props} aria-hidden="true">{children === undefined ? <StatusGlyph tone={variants.tone ?? 'neutral'}/> : children}</span>;
}
/** Keep the existing timer owner paused when pointer exit precedes keyboard focus exit. */
function Viewport({ onMouseEnter, onMouseLeave, onBlur, ...props }: ComponentProps<typeof Base.Viewport>) {
    const deferredLeave = useRef(false);
    return <Base.Viewport {...props} onMouseEnter={event => { deferredLeave.current = false; onMouseEnter?.(event); }} onMouseLeave={event => {
        onMouseLeave?.(event);
        if (event.currentTarget.contains(event.currentTarget.ownerDocument.activeElement)) {
            deferredLeave.current = true;
            event.preventBaseUIHandler();
        }
    }} onBlur={event => {
        onBlur?.(event);
        const node = event.currentTarget;
        if (deferredLeave.current && !node.contains(event.relatedTarget)) {
            deferredLeave.current = false;
            const view = node.ownerDocument.defaultView;
            // Release the deferred hover through the public viewport event contract.
            if (view) node.dispatchEvent(new view.MouseEvent('mouseout', { bubbles: true, relatedTarget: event.relatedTarget }));
        }
    }}/>;
}
export const Toast = {
    Provider: Base.Provider,
    useToastManager: Base.useToastManager,
    createToastManager: Base.createToastManager,
    Viewport: styledPart(Viewport, 'toast', 'viewport'),
    Root: styledPart(Base.Root, 'toast', 'root'),
    Positioner: styledPart(Base.Positioner, 'toast', 'positioner'),
    Arrow: styledPart(Base.Arrow, 'toast', 'arrow', { children: <span className="faye-ui-toast-arrow-surface" aria-hidden="true"/> }),
    Content: styledPart(Base.Content, 'toast', 'content'),
    Icon: styledPart(NotificationIcon, 'toast', 'icon'),
    Message: styledPart('div', 'toast', 'message'),
    Actions: styledPart('div', 'toast', 'actions'),
    Title: styledPart(Base.Title, 'toast', 'title'),
    Description: styledPart(Base.Description, 'toast', 'description'),
    Close: styledPart(Close, 'toast', 'close'),
    Action: styledPart(Base.Action, 'toast', 'action'),
    Portal,
} as const;
