import type { HTMLAttributes, CSSProperties } from 'react';
import { cx } from '@fayegram-ai/core/utils';
import './loading.css';
export function Spinner({ label = 'Loading', size = 'md', className, ...props }: HTMLAttributes<HTMLSpanElement> & {
    label?: string;
    size?: 'sm' | 'md' | 'lg';
}) { return <span {...props} className={cx('faye-spinner', className)} data-size={size} role="status" aria-label={label}/>; }
export function Skeleton({ width = '100%', height = '1rem', className, style, ...props }: HTMLAttributes<HTMLDivElement> & {
    width?: CSSProperties['width'];
    height?: CSSProperties['height'];
}) { return <div {...props} aria-hidden="true" className={cx('faye-skeleton', className)} style={{ width, height, ...style }}/>; }
