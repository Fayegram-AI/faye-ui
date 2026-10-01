import { Surface } from '@faye-ui/core/surface';
import { Text } from '@faye-ui/core/text';
import type { HTMLAttributes } from 'react';
import type { ComponentProfile } from '@faye-ui/contracts';
import { profilePart } from '@faye-ui/core/profile';
import './activity.css';
export { activityExtension } from './activity.manifest.js';
export interface ActivityEntry {
    readonly id: string;
    readonly label: string;
    readonly dateTime: string;
    readonly displayTime: string;
}
export function ActivityPanel({ entries, profile, ...props }: HTMLAttributes<HTMLElement> & {
    entries: readonly ActivityEntry[];
    profile?: ComponentProfile;
}) {
    const root = profilePart(profile, 'example.activity', 'root');
    const entryPart = profilePart(profile, 'example.activity', 'entry');
    const timePart = profilePart(profile, 'example.activity', 'time');
    return <Surface {...props} {...root.attributes} className={['faye-activity', root.className, props.className].filter(Boolean).join(' ')}><ol aria-label="Recent activity">{entries.map(entry => <li key={entry.id} {...entryPart.attributes} className={entryPart.className}><Text>{entry.label}</Text><time {...timePart.attributes} className={timePart.className} dateTime={entry.dateTime}>{entry.displayTime}</time></li>)}</ol></Surface>;
}
export default ActivityPanel;
