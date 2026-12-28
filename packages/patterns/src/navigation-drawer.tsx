'use client';
import { useCallback, useId, useRef, type ComponentProps, type HTMLAttributes, type ReactNode } from 'react';
import { Drawer } from '@fayegram-ai/overlays/drawer';
import { Button, IconButton, type ButtonProps, type IconButtonProps } from '@fayegram-ai/controls/button';
import { Menu as MenuIcon, X } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';
import { useMediaQuery } from '@fayegram-ai/hooks';
import { useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/context';
import { cx } from '@fayegram-ai/core/utils';
import './navigation-drawer.css';
export interface NavigationDrawerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: ReactNode;
    navigation: ReactNode;
    miniNavigation?: ReactNode;
    mode?: 'persistent' | 'mini';
    edge?: 'start' | 'end';
    /** Accessible name for the opening control; the actual render element stays configurable. */
    toggleLabel?: string;
    closeLabel?: string;
    triggerProps?: ComponentProps<typeof Drawer.Trigger>;
    closeProps?: ComponentProps<typeof Drawer.Close>;
    desktopTriggerProps?: ButtonProps;
    desktopCloseProps?: Partial<IconButtonProps>;
}
/** Desktop navigation pushes content; below 48rem the same navigation uses a modal drawer. */
export function NavigationDrawer(input: NavigationDrawerProps) {
    const { open, onOpenChange, title, navigation, miniNavigation, mode = 'persistent', edge = 'start', toggleLabel = 'Toggle navigation', closeLabel, triggerProps, closeProps, desktopTriggerProps, desktopCloseProps, className, children, ...props } = useConfiguredProps('navigation-drawer', 'root', input);
    const id = useId(), desktop = useRef<HTMLElement>(null), toggle = useRef<HTMLElement>(null);
    const userToggleRef = desktopTriggerProps?.ref;
    const setToggle = useCallback((node: HTMLElement | null) => {
        toggle.current = node;
        const cleanup = typeof userToggleRef === 'function' ? userToggleRef(node) : undefined;
        if (userToggleRef && typeof userToggleRef !== 'function') userToggleRef.current = node;
        if (node) return () => {
            toggle.current = null;
            if (typeof cleanup === 'function') cleanup();
            else if (typeof userToggleRef === 'function') userToggleRef(null);
            else if (userToggleRef) userToggleRef.current = null;
        };
    }, [userToggleRef]);
    const { message, ownerDocument } = useEnvironment();
    const mobile = useMediaQuery('(max-width:48rem)',false,ownerDocument?.defaultView ?? undefined);
    const close = () => { toggle.current?.focus(); onOpenChange(false); };
    return <div {...props} className={cx('faye-ui-navigation-drawer',className)} data-mode={mode} data-open={open || undefined} data-edge={edge}>
        <div className="faye-ui-navigation-drawer-desktop-slot"><aside ref={desktop} id={`${id}-desktop`} className="faye-ui-navigation-drawer-desktop" aria-label={typeof title === 'string' ? title : toggleLabel} aria-hidden={!open && mode !== 'mini' || mobile || undefined} inert={!open && mode !== 'mini' || mobile || undefined}>
            {!mobile && (open || mode === 'persistent' ? <><div className="faye-ui-navigation-drawer-heading"><span>{title}</span><IconButton aria-label={closeLabel ?? message('closeDialog')} variant="ghost" size="sm" {...desktopCloseProps} onClick={event => { desktopCloseProps?.onClick?.(event); if (!event.defaultPrevented) close(); }}>{desktopCloseProps?.children ?? <Icon icon={X} size="sm"/>}</IconButton></div>{navigation}</> : miniNavigation)}
        </aside></div>
        <div className="faye-ui-navigation-drawer-workspace"><div className="faye-ui-navigation-drawer-desktop-toggle"><Button aria-label={toggleLabel} aria-expanded={open} aria-controls={`${id}-desktop`} {...desktopTriggerProps} ref={setToggle} onClick={event => { desktopTriggerProps?.onClick?.(event); if (!event.defaultPrevented) onOpenChange(!open); }}>{desktopTriggerProps?.children ?? <><Icon icon={MenuIcon}/>Menu</>}</Button></div>
        <div className="faye-ui-navigation-drawer-mobile-toggle"><Drawer.Root open={open && mobile} onOpenChange={onOpenChange}><Drawer.Trigger aria-label={toggleLabel} render={<Button><Icon icon={MenuIcon}/>Menu</Button>} {...triggerProps}/><Drawer.Portal><Drawer.Backdrop className="faye-ui-navigation-drawer-mobile-surface"/><Drawer.Popup edge={edge} finalFocus={mobile ? undefined : toggle} className="faye-ui-navigation-drawer-mobile-surface"><Drawer.Header><Drawer.Title>{title}</Drawer.Title><Drawer.Close aria-label={closeLabel} {...closeProps}/></Drawer.Header><Drawer.Body>{mobile ? navigation : null}</Drawer.Body></Drawer.Popup></Drawer.Portal></Drawer.Root></div>{children}</div>
    </div>;
}
