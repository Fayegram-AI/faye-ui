import type { HTMLAttributes, ReactNode, Ref } from 'react';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import { cx } from '@fayegram-ai/core/utils';
import './breadcrumbs.css';
export interface BreadcrumbItem {
    label: ReactNode;
    href?: string;
}
export interface BreadcrumbsProps extends HTMLAttributes<HTMLElement> {
    ref?: Ref<HTMLElement>;
    items: readonly BreadcrumbItem[];
    label?: string;
    separator?: ReactNode;
    profile?: ComponentProfile;
}
export function Breadcrumbs({ items, label = 'Breadcrumb', separator: separatorContent = '/', profile, className, ...props }: BreadcrumbsProps) {
    const root = profilePart(profile, 'breadcrumbs', 'root');
    const itemPart = profilePart(profile, 'breadcrumbs', 'item');
    const separator = profilePart(profile, 'breadcrumbs', 'separator');
    return <nav {...root.attributes} {...props} aria-label={props['aria-label'] ?? label} className={cx(root.className, className)}><ol className="faye-ui-breadcrumbs">{items.map((item, index) => <li {...itemPart.attributes} className={itemPart.className} key={index}>
        {index > 0 && <span {...separator.attributes} aria-hidden="true" className={cx('faye-ui-breadcrumb-separator', separator.className)}>{separatorContent}</span>}
        {item.href ? <a href={item.href} aria-current={index === items.length - 1 ? 'page' : undefined}>{item.label}</a> : <span aria-current={index === items.length - 1 ? 'page' : undefined}>{item.label}</span>}
    </li>)}</ol></nav>;
}
