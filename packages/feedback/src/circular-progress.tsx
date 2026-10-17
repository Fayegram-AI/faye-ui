import type { HTMLAttributes, Ref } from 'react';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import { cx } from '@fayegram-ai/core/utils';
import { progressValue } from './_progress-value.js';
import './circular-progress.css';
export interface CircularProgressProps extends HTMLAttributes<HTMLSpanElement> {
    value?: number | null;
    min?: number;
    max?: number;
    label?: string;
    size?: 'sm' | 'md' | 'lg';
    profile?: ComponentProfile;
    ref?: Ref<HTMLSpanElement>;
}
/** Server-safe progress; null represents an unknown duration, never a false percentage. */
export function CircularProgress({ value = null, min = 0, max = 100, label = 'Loading', size, profile, className, ...props }: CircularProgressProps) {
    const progress = progressValue(value, min, max);
    const root = profilePart(profile, 'circular-progress', 'root', { size });
    const track = profilePart(profile, 'circular-progress', 'track', root.variants);
    const indicator = profilePart(profile, 'circular-progress', 'indicator', root.variants);
    return <span {...root.attributes} {...props} role="progressbar" aria-label={props['aria-label'] ?? label}
        aria-valuemin={min} aria-valuemax={max} aria-valuenow={progress.value ?? undefined}
        data-size={root.variants.size ?? 'md'} data-indeterminate={value === null || undefined}
        className={cx('faye-ui-circular-progress', root.className, className)}>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle {...track.attributes} className={cx('faye-ui-circular-progress-track', track.className)} cx="12" cy="12" r="10" pathLength="100"/>
            <circle {...indicator.attributes} className={cx('faye-ui-circular-progress-indicator', indicator.className)} cx="12" cy="12" r="10" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - (progress.percent ?? 28)}/>
        </svg>
    </span>;
}
