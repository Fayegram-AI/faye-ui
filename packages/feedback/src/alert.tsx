import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '@faye-ui/core/utils';
import './alert.css';
export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
    tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
    title?: string;
    icon?: ReactNode;
    announce?: boolean;
}
export function Alert({ tone = 'neutral', title, icon, announce = false, children, className, ...props }: AlertProps) { return <div {...props} role={props.role ?? (announce ? 'alert' : undefined)} className={cx('faye-alert', className)} data-tone={tone}>{icon && <span aria-hidden="true">{icon}</span>}<div>{title && <div className="faye-alert-title">{title}</div>}{children}</div></div>; }
