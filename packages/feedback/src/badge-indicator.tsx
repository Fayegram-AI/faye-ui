import type { VisualVariant } from '@fayegram-ai/contracts/visual-variants';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import type { ReactNode, HTMLAttributes, Ref } from 'react';
import './badge-indicator.css';
export interface BadgeIndicatorProps extends HTMLAttributes<HTMLSpanElement> {
    ref?: Ref<HTMLSpanElement>;
    profile?: ComponentProfile;
    children: ReactNode;
    count?: number;
    maximum?: number;
    dot?: boolean;
    showZero?: boolean;
    label: string;
    position?: VisualVariant<'badge-indicator', 'position'>;
    /** Circular artwork moves the badge inward to follow its perimeter. */
    overlap?: VisualVariant<'badge-indicator', 'overlap'>;
    tone?: VisualVariant<'badge-indicator', 'tone'>;
}
/** Accessible text is caller supplied. The visual count is hidden from assistive technology. */
export function BadgeIndicator({ profile, className, children, count = 0, maximum = 99, dot = false, showZero = false, label, position, overlap, tone, ...props }: BadgeIndicatorProps) {
    if (!Number.isSafeInteger(count) || count < 0 || !Number.isSafeInteger(maximum) || maximum < 1)
        throw new RangeError('Invalid badge count');
    const root = profilePart(profile, 'badge-indicator', 'root', { position, tone, overlap }), indicator = profilePart(profile, 'badge-indicator', 'indicator', root.variants);
    const visible = dot || showZero || count > 0;
    return <span {...root.attributes} {...props} className={['faye-ui-badge-indicator-wrap', root.className, className].filter(Boolean).join(' ')}>{children}{visible && <span {...indicator.attributes} className={['faye-ui-badge-indicator', indicator.className].filter(Boolean).join(' ')} data-position={root.variants.position ?? 'end'} data-overlap={root.variants.overlap ?? 'rectangular'} data-tone={root.variants.tone ?? 'accent'} data-dot={dot || undefined} role="status" aria-label={label}><span aria-hidden="true">{dot ? null : count > maximum ? `${maximum}+` : count}</span></span>}</span>;
}
