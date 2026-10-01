import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '@faye-ui/core/utils';
import './shell.css';
export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
    sidebar: ReactNode;
    header?: ReactNode;
    footer?: ReactNode;
    sidebarLabel?: string;
}
/** Use a Drawer for narrow-screen navigation. Never hide the only navigation path. */
export function AppShell({ sidebar, header, footer, sidebarLabel = 'Main navigation', className, children, ...props }: AppShellProps) { return <div {...props} className={cx('faye-app-shell', className)}><aside aria-label={sidebarLabel} className="faye-app-sidebar">{sidebar}</aside><div className="faye-app-workspace">{header && <header className="faye-app-header">{header}</header>}<main id="main-content" className="faye-app-main" tabIndex={-1}>{children}</main>{footer && <footer className="faye-app-footer">{footer}</footer>}</div></div>; }
