import type { VisualVariant } from '@fayegram-ai/contracts/visual-variants';
import type { HTMLAttributes, ReactNode } from 'react';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import './timeline.css';
export function Timeline({ profile, className, ...props }: HTMLAttributes<HTMLOListElement> & {
    profile?: ComponentProfile;
}) { const root = profilePart(profile, 'timeline', 'root'); return <ol {...root.attributes} {...props} className={['faye-timeline', root.className, className].filter(Boolean).join(' ')}/>; }
export interface TimelineItemProps extends HTMLAttributes<HTMLLIElement> {
    profile?: ComponentProfile;
    marker?: ReactNode;
    timestamp?: ReactNode;
    dateTime?: string;
    tone?: VisualVariant<'timeline-item', 'tone'>;
}
export function TimelineItem({ profile, marker, timestamp, dateTime, tone, className, children, ...props }: TimelineItemProps) {
    const root = profilePart(profile, 'timeline-item', 'root', { tone }), dot = profilePart(profile, 'timeline-item', 'marker', root.variants), time = profilePart(profile, 'timeline-item', 'timestamp', root.variants), content = profilePart(profile, 'timeline-item', 'content', root.variants);
    return <li {...root.attributes} {...props} className={[root.className, className].filter(Boolean).join(' ')} data-tone={root.variants.tone ?? 'neutral'}><span {...dot.attributes} className={['faye-timeline-marker', dot.className].filter(Boolean).join(' ')} aria-hidden="true">{marker}</span><div>{timestamp !== undefined && <time {...time.attributes} className={time.className} dateTime={dateTime}>{timestamp}</time>}<div {...content.attributes} className={content.className}>{children}</div></div></li>;
}
