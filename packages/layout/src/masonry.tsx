import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import type { HTMLAttributes, CSSProperties } from 'react';
import type { Space } from '@fayegram-ai/tokens';
import { responsiveClasses, type Responsive } from './responsive.js';
import './masonry.css';
import './responsive.css';
/** Visual reading and keyboard navigation proceed down each column before moving to the next. */
export function Masonry({ profile, columns = 3, gap = '4', className, style, ...props }: HTMLAttributes<HTMLDivElement> & {
    profile?: ComponentProfile;
    columns?: Responsive<1 | 2 | 3 | 4 | 5 | 6>;
    gap?: Space;
}) { const styled = profilePart(profile, 'masonry', 'root'); return <div {...styled.attributes} {...props} className={['faye-ui-masonry', styled.className, responsiveClasses('masonry', columns), className].filter(Boolean).join(' ')} style={{ '--faye-ui-masonry-gap': `var(--faye-ui-space-${gap})`, ...style } as CSSProperties}/>; }
