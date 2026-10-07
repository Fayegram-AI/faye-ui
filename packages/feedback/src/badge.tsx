import type { VisualVariant } from '@faye-ui/contracts/visual-variants';
import type { HTMLAttributes } from 'react';
import type { ComponentProfile } from '@faye-ui/contracts';
import { profilePart } from '@faye-ui/core/profile';
import { cx } from '@faye-ui/core/utils';
import './badge.css';
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    profile?: ComponentProfile;
    tone?: VisualVariant<'badge', 'tone'>;
    dot?: boolean;
}
export function Badge({ profile, tone, dot = false, className, children, ...props }: BadgeProps) {
    const styled = profilePart(profile, 'badge', 'root', { tone });
    return <span {...styled.attributes} {...props} className={cx('faye-badge', styled.className, className)} data-tone={styled.variants.tone ?? 'neutral'}>{dot && <span className="faye-badge-dot" aria-hidden="true"/>}{children}</span>;
}
