import type { HTMLAttributes } from 'react';
import { cx } from './utils.js';
import './visually-hidden.css';
export function VisuallyHidden({ className, ...props }: HTMLAttributes<HTMLSpanElement>) { return <span {...props} className={cx('faye-ui-visually-hidden', className)}/>; }
export function SkipLink({ href = '#main-content', children = 'Skip to content', className, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) { return <a {...props} href={href} className={cx('faye-ui-skip-link', className)}>{children}</a>; }
