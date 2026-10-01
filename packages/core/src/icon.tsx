import type { SVGProps } from 'react';
import { cx } from './utils.js';
import './icon.css';
export interface IconProps extends SVGProps<SVGSVGElement> {
    size?: 'xs' | 'sm' | 'md' | 'lg';
    label?: string;
}
/** Pass SVG children and set a label for meaningful artwork. */
export function Icon({ size = 'md', label, className, children, ...props }: IconProps) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props} className={cx('faye-icon', className)} data-size={size} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">{children}</svg>; }
