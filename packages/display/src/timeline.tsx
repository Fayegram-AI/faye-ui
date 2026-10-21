import type { VisualVariant } from '@fayegram-ai/contracts/visual-variants';
import type { HTMLAttributes, ReactNode, Ref } from 'react';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import './timeline.css';
export function Timeline({ profile, className, position, orientation = 'vertical', tabIndex, ...props }: HTMLAttributes<HTMLOListElement> & {
    profile?: ComponentProfile;
    ref?: Ref<HTMLOListElement>;
    position?: VisualVariant<'timeline', 'position'>;
    orientation?: 'vertical' | 'horizontal';
}) { const root = profilePart(profile, 'timeline', 'root', {position}); return <ol {...root.attributes} {...props} data-position={root.variants.position ?? 'end'} data-orientation={orientation} tabIndex={tabIndex ?? (orientation === 'horizontal' ? 0 : undefined)} className={['faye-ui-timeline', root.className, className].filter(Boolean).join(' ')}/>; }
export interface TimelineItemProps extends HTMLAttributes<HTMLLIElement> {
    ref?: Ref<HTMLLIElement>;
    profile?: ComponentProfile;
    marker?: ReactNode;
    timestamp?: ReactNode;
    dateTime?: string;
    opposite?: ReactNode;
    tone?: VisualVariant<'timeline-item', 'tone'>;
}
export function TimelineItem({ profile, marker, timestamp, dateTime, opposite, tone, className, children, ...props }: TimelineItemProps) {
    const root = profilePart(profile, 'timeline-item', 'root', { tone }), dot = profilePart(profile, 'timeline-item', 'marker', root.variants), time = profilePart(profile, 'timeline-item', 'timestamp', root.variants), content = profilePart(profile, 'timeline-item', 'content', root.variants), oppositePart = profilePart(profile, 'timeline-item', 'opposite', root.variants);
    return <li {...root.attributes} {...props} className={[root.className, className].filter(Boolean).join(' ')} data-opposite={opposite != null || undefined} data-tone={root.variants.tone ?? 'neutral'}><span {...dot.attributes} className={['faye-ui-timeline-marker', dot.className].filter(Boolean).join(' ')} aria-hidden="true">{marker}</span><div className="faye-ui-timeline-entry">{timestamp !== undefined && <time {...time.attributes} className={time.className} dateTime={dateTime}>{timestamp}</time>}<div {...content.attributes} className={content.className}>{children}</div></div>{opposite != null && <div {...oppositePart.attributes} className={['faye-ui-timeline-opposite',oppositePart.className].filter(Boolean).join(' ')}>{opposite}</div>}</li>;
}
