'use client';
import { X } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';
import type { VisualVariant } from '@fayegram-ai/contracts/visual-variants';
import type { ReactNode, HTMLAttributes, ButtonHTMLAttributes, AnchorHTMLAttributes, MouseEventHandler, Ref } from 'react';
import { cx } from '@fayegram-ai/core/utils';
import { useComponentStyle, useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/context';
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
    const { children, onClick, href, target, rel, selected, disabled, leading, trailing, onRemove, removeLabel, tone, size, variant, overflow, className, ...props } = useConfiguredProps('chip', 'root', input);
    const root = useComponentStyle('chip', 'root', { tone, size, variant, overflow });
    const variants = { ...root.variants, tone: root.variants.tone ?? 'neutral', size: root.variants.size ?? 'md', variant: root.variants.variant ?? 'soft', overflow: root.variants.overflow ?? 'wrap' };
    const label = useComponentStyle('chip', 'label', variants);
    const action = useComponentStyle('chip', 'action', variants);
    const remove = useComponentStyle('chip', 'remove', variants);
    // Resolve each action before choosing its element. Disable navigation only
    // after inheritance so a shared href cannot reactivate a disabled link.
    const actionProps = useConfiguredProps<ButtonHTMLAttributes<HTMLButtonElement>>('chip', 'action', {
        disabled, onClick, 'aria-pressed': selected,
    }, { type: 'button' });
    const linkProps = useConfiguredProps<AnchorHTMLAttributes<HTMLAnchorElement>>('chip', 'action', {
        href, target, rel, onClick, 'aria-current': selected ? 'page' : undefined,
    });
    const disabledLink: AnchorHTMLAttributes<HTMLAnchorElement> | undefined = disabled
        ? { href: undefined, role: 'link', 'aria-disabled': true, tabIndex: -1, onClick: event => event.preventDefault() }
        : undefined;
    const removeProps = useConfiguredProps<ButtonHTMLAttributes<HTMLButtonElement>>('chip', 'remove', {
        disabled, onClick: onRemove, 'aria-label': removeLabel,
    }, { type: 'button', 'aria-label': message('removeItem'), children: <Icon icon={X} size="sm"/> });
    const labelProps = useConfiguredProps<HTMLAttributes<HTMLSpanElement>>('chip', 'label', {
        children, className: cx('faye-ui-chip-label', label.className),
    });
    const content = <>{leading}<span {...label.attributes} {...labelProps}/>{trailing}</>;
    return <span {...root.attributes} {...props} className={cx('faye-ui-chip', root.className, className)} data-tone={variants.tone} data-size={variants.size} data-variant={variants.variant} data-overflow={variants.overflow} data-selected={selected || undefined} data-disabled={disabled || undefined}>
        {linkProps.href !== undefined ? <a {...action.attributes} {...linkProps} {...disabledLink}
            className={cx('faye-ui-chip-action', action.className, linkProps.className)}>{content}</a>
            : actionProps.onClick || selected !== undefined ? <button {...action.attributes} {...actionProps} className={cx('faye-ui-chip-action', action.className, actionProps.className)}>{content}</button>
            : <span className="faye-ui-chip-content">{content}</span>}
        {removeProps.onClick && <button {...remove.attributes} {...removeProps} className={cx('faye-ui-chip-remove', remove.className, removeProps.className)}/>}
    </span>;
}
