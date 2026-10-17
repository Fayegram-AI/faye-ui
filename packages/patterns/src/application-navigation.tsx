import type { HTMLAttributes, ReactNode, AnchorHTMLAttributes } from 'react';
import { cx } from '@fayegram-ai/core/utils';
import './application-navigation.css';
export function AppBar({ children, className, ...props }: HTMLAttributes<HTMLElement>) { return <header {...props} className={cx('faye-ui-app-bar', className)}>{children}</header>; }
/** Compose with useScrollTrigger; focus within keeps the navigation visible and operable. */
export function ScrollAppBar({ hidden = false, elevated = false, className, ...props }: HTMLAttributes<HTMLElement> & { hidden?: boolean; elevated?: boolean }) {
    return <AppBar {...props} data-scroll-hidden={hidden || undefined} data-elevated={elevated || undefined} className={cx('faye-ui-scroll-app-bar',className)}/>;
}
export interface NavigationItem {
    key: string;
    label: ReactNode;
    icon?: ReactNode;
    href: string;
    linkProps?: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children'>;
}
export function BottomNavigation({ items, current, label = 'Primary navigation', className, ...props }: HTMLAttributes<HTMLElement> & {
    items: readonly NavigationItem[];
    current?: string;
    label?: string;
}) { return <nav {...props} aria-label={label} className={cx('faye-ui-bottom-navigation', className)}>{items.map(item => <a {...item.linkProps} key={item.key} href={item.href} aria-current={current === item.key ? 'page' : undefined}>{item.icon && <span aria-hidden="true">{item.icon}</span>}<span>{item.label}</span></a>)}</nav>; }
