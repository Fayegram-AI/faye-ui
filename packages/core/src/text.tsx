import { createElement, type HTMLAttributes, type Ref } from 'react';
import type { ComponentProfile } from '@faye-ui/contracts';
import { profilePart } from './profile.js';
import { cx } from './utils.js';
import './text.css';
export interface TextProps extends HTMLAttributes<HTMLElement> {
    profile?: ComponentProfile;
    as?: 'span' | 'p' | 'div' | 'label';
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    tone?: 'default' | 'muted' | 'faint' | 'accent' | 'danger' | 'success';
    weight?: 'normal' | 'medium' | 'semibold';
    truncate?: boolean;
    balance?: boolean;
    ref?: Ref<HTMLElement>;
}
export function Text({ as = 'span', size, tone, weight, profile, truncate, balance, className, ...props }: TextProps) {
    const styled = profilePart(profile, 'text', 'root', { size, tone, weight });
    return createElement(as, { ...props, ...styled.attributes, className: cx('faye-text', styled.className, className), 'data-size': styled.variants.size ?? 'md', 'data-tone': styled.variants.tone ?? 'default', 'data-weight': styled.variants.weight ?? 'normal', 'data-truncate': truncate || undefined, 'data-balance': balance || undefined });
}
export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
    level?: 1 | 2 | 3 | 4 | 5 | 6;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    ref?: Ref<HTMLHeadingElement>;
}
export function Heading({ level = 2, size = 'md', className, ...props }: HeadingProps) { return createElement(`h${level}`, { ...props, className: cx('faye-heading', className), 'data-size': size }); }
