import type { HTMLAttributes } from 'react';
import { cx } from './utils.js';
import './separator.css';
export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
    orientation?: 'horizontal' | 'vertical';
    decorative?: boolean;
}
export function Separator({ orientation = 'horizontal', decorative = true, className, ...props }: SeparatorProps) { return <div {...props} role={decorative ? 'none' : 'separator'} aria-orientation={decorative ? undefined : orientation} className={cx('faye-separator', className)} data-orientation={orientation}/>; }
