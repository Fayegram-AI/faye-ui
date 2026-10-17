import type { HTMLAttributes, CSSProperties, Ref } from 'react';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import { cx } from '@fayegram-ai/core/utils';
import './loading.css';
export function Spinner({ label = 'Loading', size, profile, className, ...props }: HTMLAttributes<HTMLSpanElement> & {
    label?: string;
    size?: 'sm' | 'md' | 'lg';
    profile?: ComponentProfile;
    ref?: Ref<HTMLSpanElement>;
}) { const root = profilePart(profile, 'spinner', 'root', { size }); return <span {...root.attributes} {...props} className={cx('faye-ui-spinner', root.className, className)} data-size={root.variants.size ?? 'md'} role="status" aria-label={props['aria-label'] ?? label}/>; }
export function Skeleton({ width, height, shape, animation, profile, className, style, ...props }: HTMLAttributes<HTMLDivElement> & {
    width?: CSSProperties['width'];
    height?: CSSProperties['height'];
    shape?: 'text' | 'rectangle' | 'circle';
    animation?: 'pulse' | 'wave' | 'none';
    profile?: ComponentProfile;
    ref?: Ref<HTMLDivElement>;
}) { const root = profilePart(profile, 'skeleton', 'root', { shape, animation }); const circle = root.variants.shape === 'circle'; return <div {...root.attributes} {...props} aria-hidden="true" data-shape={root.variants.shape ?? 'rectangle'} data-animation={root.variants.animation ?? 'pulse'} className={cx('faye-ui-skeleton', root.className, className)} style={{ width: width ?? (circle ? '2.5rem' : '100%'), height: height ?? (circle ? width ?? '2.5rem' : '1rem'), ...style }}/>; }
