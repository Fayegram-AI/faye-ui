import { Fragment, type ReactNode } from 'react';
import './breadcrumbs.css';
export interface BreadcrumbItem {
    label: ReactNode;
    href?: string;
}
export function Breadcrumbs({ items, label = 'Breadcrumb' }: {
    items: readonly BreadcrumbItem[];
    label?: string;
}) { return <nav aria-label={label}><ol className="faye-breadcrumbs">{items.map((item, index) => <li key={index}>{index > 0 && <span aria-hidden="true" className="faye-breadcrumb-separator">/</span>}{item.href && index < items.length - 1 ? <a href={item.href}>{item.label}</a> : <span aria-current={index === items.length - 1 ? 'page' : undefined}>{item.label}</span>}</li>)}</ol></nav>; }
