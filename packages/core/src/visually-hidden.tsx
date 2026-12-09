import type { HTMLAttributes } from 'react';
import { cx } from './utils.js';
import './visually-hidden.css';
/** Keep text available to assistive technologies while hiding it visually. */
export function VisuallyHidden({ className, ...props }: HTMLAttributes<HTMLSpanElement>) { return <span {...props} className={cx('faye-ui-visually-hidden', className)}/>; }
/** Let keyboard users jump to the main content. Set `href` to a fragment such as `#main-content`. */
export function SkipLink({ href = '#main-content', children = 'Skip to content', className, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) { return <a {...props} href={href} className={cx('faye-ui-skip-link', className)}>{children}</a>; }
