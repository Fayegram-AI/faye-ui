import { createElement, type HTMLAttributes, type Ref } from 'react';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import type { VisualVariant } from '@fayegram-ai/contracts/visual-variants';
import { profilePart } from './profile.js';
import { cx } from './utils.js';
export interface TextVariantOverrides {
}
export interface TextToneOverrides {
}
export interface TextSizeOverrides {
}
export interface TextWeightOverrides {
}
export interface TextProps extends HTMLAttributes<HTMLElement> {
    profile?: ComponentProfile;
    as?: 'span' | 'p' | 'div' | 'label' | 'code';
    /** Visual typography only. Never changes semantic element or heading level. */
    variant?: VisualVariant<'text', 'variant'> | keyof TextVariantOverrides;
    size?: VisualVariant<'text', 'size'> | keyof TextSizeOverrides;
    tone?: VisualVariant<'text', 'tone'> | keyof TextToneOverrides;
    weight?: VisualVariant<'text', 'weight'> | keyof TextWeightOverrides;
    truncate?: boolean;
    balance?: boolean;
    ref?: Ref<HTMLElement>;
}
export function Text({ as = 'span', size, tone, weight, variant, profile, truncate, balance, className, ...props }: TextProps) {
    const styled = profilePart(profile, 'text', 'root', { size, tone, weight, variant });
    return createElement(as, { ...props, ...styled.attributes, className: cx('faye-ui-text', styled.className, className), 'data-variant': styled.variants.variant ?? 'body', 'data-size': styled.variants.size, 'data-tone': styled.variants.tone ?? 'default', 'data-weight': styled.variants.weight, 'data-truncate': truncate || undefined, 'data-balance': balance || undefined });
}
export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
    level?: 1 | 2 | 3 | 4 | 5 | 6;
    size?: VisualVariant<'heading', 'size'>;
    variant?: VisualVariant<'heading', 'variant'>;
    profile?: ComponentProfile;
    ref?: Ref<HTMLHeadingElement>;
}
export function Heading({ level = 2, size, variant, profile, className, ...props }: HeadingProps) {
    const styled = profilePart(profile, 'heading', 'root', { size, variant });
    // Existing size conventions are retained; explicit semantic roles cover all six heading levels.
    return createElement(`h${level}`, { ...props, ...styled.attributes, className: cx('faye-ui-heading', styled.className, className), 'data-variant': styled.variants.variant ?? 'heading-2', 'data-size': styled.variants.size });
}
