import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import { VisuallyHidden } from '@fayegram-ai/core/visually-hidden';
import { Children, type HTMLAttributes, type ReactNode } from 'react';
import './avatar-group.css';
import { avatarGroupCounts } from './avatar-group-model.js';
export function AvatarGroup({ profile, max = 5, children, total, remainderLabel = count => `${count} more people`, className, ...props }: HTMLAttributes<HTMLDivElement> & {
    profile?: ComponentProfile;
    max?: number;
    total?: number;
    remainderLabel?: (count: number) => string;
    children: ReactNode;
}) {
    const styled = profilePart(profile, 'avatar-group', 'root'), more = profilePart(profile, 'avatar-group', 'remainder');
    const items = Children.toArray(children);
    const { shown, remainder } = avatarGroupCounts(items.length, max, total);
    // The plus sign belongs to the count, independently of avatar order or the spoken label.
    return <div
        role={props['aria-label'] || props['aria-labelledby'] ? 'group' : undefined}
        {...styled.attributes}
        {...props}
        className={['faye-ui-avatar-group', styled.className, className].filter(Boolean).join(' ')}
    >
        {items.slice(0, shown)}
        {remainder > 0 && <span {...more.attributes} className={['faye-ui-avatar-remainder', more.className].filter(Boolean).join(' ')}>
            <span aria-hidden="true" dir="ltr">+{remainder}</span>
            <VisuallyHidden>{remainderLabel(remainder)}</VisuallyHidden>
        </span>}
    </div>;
}
