import type { VisualVariant } from '@fayegram-ai/contracts/visual-variants';
import type { HTMLAttributes, ReactNode } from 'react';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import { cx } from '@fayegram-ai/core/utils';
import './alert.css';
export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
    profile?: ComponentProfile;
    tone?: VisualVariant<'alert', 'tone'>;
    title?: string;
    icon?: ReactNode;
    announce?: boolean;
}
export function Alert({ profile, tone, title, icon, announce = false, children, className, ...props }: AlertProps) {
    const root = profilePart(profile, 'alert', 'root', { tone });
    const titlePart = profilePart(profile, 'alert', 'title', root.variants);
    const description = profilePart(profile, 'alert', 'description', root.variants);
    return <div {...root.attributes} {...props} role={props.role ?? (announce ? 'alert' : undefined)} className={cx('faye-ui-alert', root.className, className)} data-tone={root.variants.tone ?? 'neutral'}>
        {icon && <span aria-hidden="true">{icon}</span>}
        <div>{title && <div {...titlePart.attributes} className={cx('faye-ui-alert-title', titlePart.className)}>{title}</div>}<div {...description.attributes} className={description.className}>{children}</div></div>
    </div>;
}
