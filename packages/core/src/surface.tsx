import type { HTMLAttributes, Ref } from 'react';
import type { ComponentProfile } from '@faye-ui/contracts';
import { profilePart } from './profile.js';
import { cx } from './utils.js';
import './surface.css';
export interface SurfaceProps extends HTMLAttributes<HTMLDivElement> {
    profile?: ComponentProfile;
    variant?: 'plain' | 'subtle' | 'outlined' | 'raised';
    padding?: 'none' | 'sm' | 'md' | 'lg';
    ref?: Ref<HTMLDivElement>;
}
export function Surface({ variant, padding, profile, className, ...props }: SurfaceProps) { const styled = profilePart(profile, 'surface', 'root', { variant, padding }); return <div {...props} {...styled.attributes} className={cx('faye-surface', styled.className, className)} data-variant={styled.variants.variant ?? 'outlined'} data-padding={styled.variants.padding ?? 'md'}/>; }
export function Card(props: SurfaceProps) { return <Surface {...props}/>; }
export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) { return <div {...props} className={cx('faye-card-header', className)}/>; }
export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) { return <div {...props} className={cx('faye-card-body', className)}/>; }
export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) { return <div {...props} className={cx('faye-card-footer', className)}/>; }
