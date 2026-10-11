import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import type { HTMLAttributes } from 'react';
import './input-group.css';
/** Adornments remain siblings of the native input; interactive adornments need their own label. */
export function InputGroup({ profile, className, ...props }: HTMLAttributes<HTMLDivElement> & {
    profile?: ComponentProfile;
}) { const root = profilePart(profile, 'input-group', 'root'); return <div {...root.attributes} {...props} className={['faye-input-group', root.className, className].filter(Boolean).join(' ')}/>; }
export function InputAdornment({ profile, position = 'start', className, ...props }: HTMLAttributes<HTMLSpanElement> & {
    position?: 'start' | 'end';
    profile?: ComponentProfile;
}) { const root = profilePart(profile, 'input-group', 'adornment'); return <span {...root.attributes} {...props} data-position={position} className={['faye-input-adornment', root.className, className].filter(Boolean).join(' ')}/>; }
