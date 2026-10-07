import type { ComponentProfile } from '@faye-ui/contracts';
import { profilePart } from '@faye-ui/core/profile';
import { VisuallyHidden } from '@faye-ui/core/visually-hidden';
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
    return <div {...styled.attributes} {...props} className={['faye-avatar-group', styled.className, className].filter(Boolean).join(' ')}>{items.slice(0, shown)}{remainder > 0 && <span {...more.attributes} className={['faye-avatar-remainder', more.className].filter(Boolean).join(' ')} ><span aria-hidden="true">+{remainder}</span><VisuallyHidden>{remainderLabel(remainder)}</VisuallyHidden></span>}</div>;
}
