import type { HTMLAttributes } from 'react';
import { cx } from '@faye-ui/core/utils';
import './badge.css';
export function Badge({ tone = 'neutral', dot = false, className, children, ...props }: HTMLAttributes<HTMLSpanElement> & {
    tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
    dot?: boolean;
}) { return <span {...props} className={cx('faye-badge', className)} data-tone={tone}>{dot && <span className="faye-badge-dot" aria-hidden="true"/>}{children}</span>; }
