import type { VisualVariant } from '@fayegram-ai/contracts/visual-variants';
import type { HTMLAttributes, Ref } from 'react';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import { cx } from '@fayegram-ai/core/utils';
import './badge.css';
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    profile?: ComponentProfile;
    tone?: VisualVariant<'badge', 'tone'>;
    dot?: boolean;
    /** Short status labels stay on one line. Opt into wrapping for long content. */
    overflow?: 'nowrap' | 'wrap';
    ref?: Ref<HTMLSpanElement>;
}
export function Badge({ profile, tone, dot = false, overflow, className, children, ...props }: BadgeProps) {
    const styled = profilePart(profile, 'badge', 'root', { tone, overflow });
    const dotStyle = profilePart(profile, 'badge', 'dot', styled.variants);
    const label = profilePart(profile, 'badge', 'label', styled.variants);
    return <span {...styled.attributes} {...props} className={cx('faye-ui-badge', styled.className, className)} data-tone={styled.variants.tone ?? 'neutral'} data-overflow={styled.variants.overflow ?? 'nowrap'}>{dot && <span {...dotStyle.attributes} className={cx('faye-ui-badge-dot', dotStyle.className)} aria-hidden="true"/>}<span {...label.attributes} data-faye-ui-text className={cx('faye-ui-badge-label', label.className)}>{children}</span></span>;
}
