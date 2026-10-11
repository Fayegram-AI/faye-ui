import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '@fayegram-ai/core/utils';
import './shell.css';
export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
    sidebar: ReactNode;
    header?: ReactNode;
    footer?: ReactNode;
    sidebarLabel?: string;
    mainAs?: 'main' | 'section' | 'div';
    mainId?: string;
    mainLabel?: string;
    /** Defaults to viewport height. Choose content height for an embedded shell. */
    height?: 'viewport' | 'parent' | 'content';
    /** Workspace gives the main region its own scroll container in a bounded shell. */
    scroll?: 'document' | 'workspace';
}
/** Use a Drawer for narrow-screen navigation. Never hide the only navigation path. */
export function AppShell({ sidebar, header, footer, sidebarLabel = 'Main navigation', mainAs: Main = 'main', mainId = 'main-content', mainLabel, height = 'viewport', scroll = 'document', className, children, ...props }: AppShellProps) { return <div {...props} data-height={height} data-scroll={scroll} className={cx('faye-app-shell', className)}><aside aria-label={sidebarLabel} className="faye-app-sidebar">{sidebar}</aside><div className="faye-app-workspace">{header && <header className="faye-app-header">{header}</header>}<Main id={mainId} aria-label={mainLabel} className="faye-app-main" tabIndex={-1}>{children}</Main>{footer && <footer className="faye-app-footer">{footer}</footer>}</div></div>; }
