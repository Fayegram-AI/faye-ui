import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from './profile.js';
import type { HTMLAttributes } from 'react';
import './scoped-baseline.css';
/** Apply Faye UI typography and baseline styles within a section of a page. */
export function ScopedBaseline({ profile, className, ...props }: HTMLAttributes<HTMLDivElement> & {
    profile?: ComponentProfile;
}) { const styled = profilePart(profile, 'scoped-baseline', 'root'); return <div {...styled.attributes} {...props} className={['faye-ui-scoped-baseline', styled.className, className].filter(Boolean).join(' ')}/>; }
