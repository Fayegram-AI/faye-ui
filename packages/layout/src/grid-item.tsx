import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import type { HTMLAttributes } from 'react';
import { responsiveClasses, type Responsive } from './responsive.js';
import './responsive.css';
type GridLine = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export interface GridItemProps extends HTMLAttributes<HTMLDivElement> {
    profile?: ComponentProfile;
    span?: Responsive<GridLine | 'full' | 'auto'>;
    start?: Responsive<GridLine | 'auto'>;
    order?: Responsive<0 | GridLine>;
}
export function GridItem({ profile, span = 'auto', start, order, className, ...props }: GridItemProps) { const styled = profilePart(profile, 'grid-item', 'root'); return <div {...styled.attributes} {...props} className={['faye-ui-grid-item', styled.className, responsiveClasses('span', span), responsiveClasses('start', start), responsiveClasses('order', order), className].filter(Boolean).join(' ')}/>; }
