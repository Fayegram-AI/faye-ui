import type { VisualVariant } from '@fayegram-ai/contracts/visual-variants';
import type { HTMLAttributes, ReactNode } from 'react';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import { cx } from '@fayegram-ai/core/utils';
import './alert.css';
import { StatusGlyph } from './_status-icon.js';
export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
    profile?: ComponentProfile;
    tone?: VisualVariant<'alert', 'tone'>;
    title?: string;
    icon?: ReactNode;
    action?: ReactNode;
    announce?: boolean;
}
export function Alert({ profile, tone, title, icon, action, announce = false, children, className, ...props }: AlertProps) {
    const root = profilePart(profile, 'alert', 'root', { tone });
    const titlePart = profilePart(profile, 'alert', 'title', root.variants);
    const description = profilePart(profile, 'alert', 'description', root.variants);
    const iconPart = profilePart(profile, 'alert', 'icon', root.variants), content = profilePart(profile, 'alert', 'content', root.variants), actions = profilePart(profile, 'alert', 'actions', root.variants);
    return <div {...root.attributes} {...props} role={props.role ?? (announce ? 'alert' : undefined)} className={cx('faye-ui-alert', root.className, className)} data-tone={root.variants.tone ?? 'neutral'}>
        {icon !== null && icon !== false && <span {...iconPart.attributes} className={cx('faye-ui-alert-icon', iconPart.className)} aria-hidden="true">{icon ?? <StatusGlyph tone={root.variants.tone ?? 'neutral'}/>}</span>}
        <div {...content.attributes} className={cx('faye-ui-alert-content', content.className)}>{title && <div {...titlePart.attributes} className={cx('faye-ui-alert-title', titlePart.className)}>{title}</div>}{children != null && <div {...description.attributes} className={cx('faye-ui-alert-description', description.className)}>{children}</div>}</div>
        {action != null && typeof action !== 'boolean' && <div {...actions.attributes} className={cx('faye-ui-alert-actions', actions.className)}>{action}</div>}
    </div>;
}
