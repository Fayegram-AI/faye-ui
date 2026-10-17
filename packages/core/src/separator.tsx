import type { HTMLAttributes } from 'react';
import { cx } from './utils.js';
import './separator.css';
export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
    orientation?: 'horizontal' | 'vertical';
    decorative?: boolean;
    textAlign?: 'start' | 'center' | 'end';
}
export function Separator({ orientation = 'horizontal', decorative = true, textAlign = 'center', children, className, ...props }: SeparatorProps) {
    const content = children != null && typeof children !== 'boolean';
    return <div {...props} role={decorative ? 'none' : 'separator'} aria-orientation={decorative ? undefined : orientation} className={cx('faye-ui-separator', className)} data-orientation={orientation} data-content={content || undefined} data-text-align={textAlign}>{content && <span className="faye-ui-separator-content">{children}</span>}</div>;
}
