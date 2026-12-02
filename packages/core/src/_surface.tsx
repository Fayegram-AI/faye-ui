import { Children, cloneElement, isValidElement, type ImgHTMLAttributes } from 'react';
import type { VisualVariant } from '@fayegram-ai/contracts/visual-variants';
import type { HTMLAttributes, Ref, ReactNode, CSSProperties, ButtonHTMLAttributes, AnchorHTMLAttributes } from 'react';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from './profile.js';
import { cx } from './utils.js';
export interface SurfaceProps extends HTMLAttributes<HTMLDivElement> {
    profile?: ComponentProfile;
    variant?: VisualVariant<'surface', 'variant'>;
    padding?: VisualVariant<'surface', 'padding'>;
    ref?: Ref<HTMLDivElement>;
}
export function Surface({ variant, padding, profile, className, ...props }: SurfaceProps) { const styled = profilePart(profile, 'surface', 'root', { variant, padding }); return <div {...props} {...styled.attributes} className={cx('faye-ui-surface', styled.className, className)} data-variant={styled.variants.variant ?? 'outlined'} data-padding={styled.variants.padding ?? 'md'}/>; }
export interface CardPartProps extends HTMLAttributes<HTMLDivElement> { profile?: ComponentProfile; ref?: Ref<HTMLDivElement> }
/** Static cards use explicit profiles, including on their individual parts. */
export function Card({ profile, variant, padding, className, ...props }: SurfaceProps) {
    const root = profilePart(profile, profile?.component === 'surface' ? 'surface' : 'card', 'root', { variant, padding });
    return <div {...root.attributes} {...props} data-faye-ui-focus-surface="" className={cx('faye-ui-surface', 'faye-ui-card', root.className, className)} data-variant={root.variants.variant ?? 'outlined'} data-padding={root.variants.padding ?? 'md'}/>;
}
function part(profile: ComponentProfile | undefined, name: string, className?: string) { const config = profilePart(profile, 'card', name); return { ...config.attributes, className: cx(`faye-ui-card-${name}`, config.className, className) }; }
export function CardHeader({ profile, avatar, action, className, children, ...props }: CardPartProps & { avatar?: ReactNode; action?: ReactNode }) {
    return <div {...part(profile, 'header', className)} {...props}>{avatar != null && <div {...part(profile, 'avatar')}>{avatar}</div>}{avatar != null || action != null ? <div className="faye-ui-card-heading">{children}</div> : children}{action != null && <div {...part(profile, 'action')}>{action}</div>}</div>;
}
export function CardTitle({ profile, className, level = 3, ...props }: HTMLAttributes<HTMLHeadingElement> & { profile?: ComponentProfile; level?: 1|2|3|4|5|6; ref?: Ref<HTMLHeadingElement> }) { const Tag = `h${level}` as 'h3'; return <Tag {...part(profile, 'title', className)} {...props}/>; }
export function CardDescription({ profile, className, ...props }: HTMLAttributes<HTMLParagraphElement> & { profile?: ComponentProfile; ref?: Ref<HTMLParagraphElement> }) { return <p {...part(profile, 'description', className)} {...props}/>; }
export function CardBody({ profile, className, ...props }: CardPartProps) { return <div {...part(profile, 'body', className)} {...props}/>; }
export function CardActions({ profile, className, ...props }: CardPartProps) { return <div {...part(profile, 'actions', className)} {...props}/>; }
/** Compatibility name for the card's actions region. */
export function CardFooter({ className, ...props }: CardPartProps) { return <CardActions {...props} className={cx('faye-ui-card-footer', className)}/>; }
export function CardMedia({ profile, className, ratio = 16 / 9, style, children, ...props }: CardPartProps & { ratio?: number }) {
    if (!Number.isFinite(ratio) || ratio <= 0) throw new RangeError('Card media ratio must be positive');
    return <div {...part(profile, 'media', className)} {...props} style={{ '--faye-ui-card-ratio': ratio, ...style } as CSSProperties}>{Children.map(children, child => isValidElement<ImgHTMLAttributes<HTMLImageElement>>(child) && child.type === 'img' ? cloneElement(child, { draggable: child.props.draggable ?? false }) : child)}</div>;
}
export type CardPrimaryActionProps = ({ href: string; ref?: Ref<HTMLAnchorElement> } & AnchorHTMLAttributes<HTMLAnchorElement> | { href?: never; ref?: Ref<HTMLButtonElement> } & ButtonHTMLAttributes<HTMLButtonElement>) & { profile?: ComponentProfile };
/** A stretched native primary control; actions in CardActions/Header.action remain independent. */
export function CardPrimaryAction({ profile, className, ...props }: CardPrimaryActionProps) {
    const config = part(profile, 'primary-action', className);
    if (typeof props.href === 'string') return <a data-faye-ui-focus-surface-action="" {...config} {...props as AnchorHTMLAttributes<HTMLAnchorElement>}/>;
    return <button type="button" data-faye-ui-focus-surface-action="" {...config} {...props as ButtonHTMLAttributes<HTMLButtonElement>}/>;
}
