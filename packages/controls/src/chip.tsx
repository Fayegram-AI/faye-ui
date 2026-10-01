'use client';
import type { ReactNode, HTMLAttributes } from 'react';
import { cx } from '@faye-ui/core/utils';
import './chip.css';
export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
    children: ReactNode;
    onRemove?: () => void;
    removeLabel?: string;
    tone?: 'neutral' | 'accent' | 'danger';
}
/** A remove button is a separate control, never a button nested inside another button. */
export function Chip({ children, onRemove, removeLabel = 'Remove', tone = 'neutral', className, ...props }: ChipProps) { return <span {...props} className={cx('faye-chip', className)} data-tone={tone}><span>{children}</span>{onRemove && <button type="button" onClick={onRemove} aria-label={removeLabel}>×</button>}</span>; }
