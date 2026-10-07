'use client';
import { X } from '@lucide/icons';
import { Icon } from '@faye-ui/core/icon';
import type { VisualVariant } from '@faye-ui/contracts/visual-variants';
import type { ReactNode, HTMLAttributes, ButtonHTMLAttributes } from 'react';
import { cx } from '@faye-ui/core/utils';
import { useComponentStyle, useConfiguredProps, useEnvironment } from '@faye-ui/provider/provider';
import './chip.css';
export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
    children: ReactNode;
    onRemove?: () => void;
    removeLabel?: string;
    tone?: VisualVariant<'chip', 'tone'>;
}
/** A remove button is a separate control, never a button nested inside another button. */
export function Chip(input: ChipProps) {
    const { message } = useEnvironment();
    const { children, onRemove, removeLabel = message('removeItem'), tone, className, ...props } = useConfiguredProps('chip', 'root', input);
    const root = useComponentStyle('chip', 'root', { tone });
    const variants = { ...root.variants, tone: root.variants.tone ?? 'neutral' };
    const label = useComponentStyle('chip', 'label', variants);
    const remove = useComponentStyle('chip', 'remove', variants);
    const removeProps = useConfiguredProps<ButtonHTMLAttributes<HTMLButtonElement>>('chip', 'remove', { type: 'button', onClick: onRemove, 'aria-label': removeLabel });
    return <span {...root.attributes} {...props} className={cx('faye-chip', root.className, className)} data-tone={variants.tone}>
        <span {...label.attributes} className={label.className}>{children}</span>
        {onRemove && <button {...remove.attributes} {...removeProps} className={cx(remove.className, removeProps.className)}><Icon icon={X} size="sm"/></button>}
    </span>;
}
