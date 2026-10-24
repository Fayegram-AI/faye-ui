'use client';
import { X } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';
import type { VisualVariant } from '@fayegram-ai/contracts/visual-variants';
import type { ReactNode, HTMLAttributes, ButtonHTMLAttributes, AnchorHTMLAttributes, MouseEventHandler, Ref } from 'react';
import { cx } from '@fayegram-ai/core/utils';
import { useComponentStyle, useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/provider';
import './chip.css';
export interface ChipProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'onClick'> {
    children: ReactNode;
    onClick?: MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
    href?: string;
    target?: string;
    rel?: string;
    selected?: boolean;
    disabled?: boolean;
    onRemove?: () => void;
    removeLabel?: string;
    leading?: ReactNode;
    trailing?: ReactNode;
    tone?: VisualVariant<'chip', 'tone'>;
    size?: 'sm' | 'md';
    variant?: 'soft' | 'outline';
    overflow?: 'nowrap' | 'wrap';
    ref?: Ref<HTMLSpanElement>;
}
/** Primary action/link and removal are sibling controls; a passive chip stays out of the tab order. */
export function Chip(input: ChipProps) {
    const { message } = useEnvironment();
    const { children, onClick, href, target, rel, selected, disabled, leading, trailing, onRemove, removeLabel = message('removeItem'), tone, size, variant, overflow, className, ...props } = useConfiguredProps('chip', 'root', input);
    const root = useComponentStyle('chip', 'root', { tone, size, variant, overflow });
    const variants = { ...root.variants, tone: root.variants.tone ?? 'neutral', size: root.variants.size ?? 'md', variant: root.variants.variant ?? 'soft', overflow: root.variants.overflow ?? 'wrap' };
    const label = useComponentStyle('chip', 'label', variants);
    const action = useComponentStyle('chip', 'action', variants);
    const remove = useComponentStyle('chip', 'remove', variants);
    const actionProps = useConfiguredProps<ButtonHTMLAttributes<HTMLButtonElement>>('chip', 'action', { type: 'button', disabled, onClick, 'aria-pressed': selected });
    const linkProps = useConfiguredProps<AnchorHTMLAttributes<HTMLAnchorElement>>('chip', 'action', { href: disabled ? undefined : href, target, rel, onClick: disabled ? undefined : onClick, 'aria-disabled': disabled || undefined, tabIndex: disabled ? -1 : undefined, 'aria-current': selected ? 'page' : undefined });
    const removeProps = useConfiguredProps<ButtonHTMLAttributes<HTMLButtonElement>>('chip', 'remove', { type: 'button', disabled, onClick: onRemove, 'aria-label': removeLabel });
    const content = <>{leading}<span {...label.attributes} className={cx('faye-ui-chip-label', label.className)}>{children}</span>{trailing}</>;
    return <span {...root.attributes} {...props} className={cx('faye-ui-chip', root.className, className)} data-tone={variants.tone} data-size={variants.size} data-variant={variants.variant} data-overflow={variants.overflow} data-selected={selected || undefined} data-disabled={disabled || undefined}>
        {href !== undefined ? <a {...action.attributes} {...linkProps} href={disabled ? undefined : linkProps.href} role={disabled ? 'link' : undefined} onClick={disabled ? event => event.preventDefault() : linkProps.onClick} className={cx('faye-ui-chip-action', action.className, linkProps.className)}>{content}</a>
            : onClick || selected !== undefined ? <button {...action.attributes} {...actionProps} className={cx('faye-ui-chip-action', action.className, actionProps.className)}>{content}</button>
            : <span className="faye-ui-chip-content">{content}</span>}
        {onRemove && <button {...remove.attributes} {...removeProps} className={cx('faye-ui-chip-remove', remove.className, removeProps.className)}><Icon icon={X} size="sm"/></button>}
    </span>;
}
