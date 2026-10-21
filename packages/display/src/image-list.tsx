import { Children, cloneElement, isValidElement, type ImgHTMLAttributes } from 'react';
import type { HTMLAttributes, ReactNode, CSSProperties, Ref } from 'react';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import { cx } from '@fayegram-ai/core/utils';
import './image-list.css';
export function ImageList({ profile, variant, children, className, ...props }: HTMLAttributes<HTMLUListElement> & { profile?: ComponentProfile; variant?: 'standard'|'quilted'|'woven'; ref?: Ref<HTMLUListElement> }) { const config=profilePart(profile,'image-list','root',{variant}); return <ul {...config.attributes} {...props} data-variant={config.variants.variant ?? 'standard'} className={cx('faye-ui-image-list',config.className,className)}>{children}</ul>; }
export function ImageListItem({ profile, caption, actions, captionPosition = 'below', columns = 1, rows = 1, ratio = 4/3, style, children, className, ...props }: HTMLAttributes<HTMLLIElement> & {
    profile?: ComponentProfile; caption?: ReactNode; actions?: ReactNode; captionPosition?: 'below'|'overlay'; columns?: 1|2; rows?: 1|2; ratio?: number; ref?: Ref<HTMLLIElement>;
}) {
    if (!Number.isFinite(ratio) || ratio <= 0) throw new RangeError('Image ratio must be positive');
    const root=profilePart(profile,'image-list','item'), media=profilePart(profile,'image-list','media'), label=profilePart(profile,'image-list','caption'), action=profilePart(profile,'image-list','actions');
    return <li {...root.attributes} {...props} data-caption-position={captionPosition} className={cx('faye-ui-image-list-item',root.className,className)} style={{'--faye-ui-image-columns':columns,'--faye-ui-image-rows':rows,'--faye-ui-image-ratio':ratio,...style} as CSSProperties}><figure><div {...media.attributes} className={cx('faye-ui-image-list-media',media.className)}>{Children.map(children, child => isValidElement<ImgHTMLAttributes<HTMLImageElement>>(child) && child.type === 'img' ? cloneElement(child, { draggable: child.props.draggable ?? false }) : child)}</div>{(caption != null || actions != null) && <figcaption {...label.attributes} className={label.className}><span>{caption}</span>{actions != null && <span {...action.attributes} className={cx('faye-ui-image-list-actions',action.className)}>{actions}</span>}</figcaption>}</figure></li>;
}
