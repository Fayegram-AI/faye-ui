'use client';
import { Input as BaseInput } from '@base-ui/react/input';
import type { ComponentProps, TextareaHTMLAttributes, Ref } from 'react';
import { useComponentStyle, useConfiguredProps } from '@faye-ui/provider/provider';
import { cx, stateClass } from '@faye-ui/core/utils';
import './input.css';
export interface InputProps extends Omit<ComponentProps<typeof BaseInput>, 'size'> {
    size?: 'sm' | 'md' | 'lg';
    invalid?: boolean;
    htmlSize?: number;
}
export function Input(input: InputProps) { const { size, invalid, htmlSize, className, ...props } = useConfiguredProps('input', 'root', input); const config = useComponentStyle('input', 'root', { size }); return <BaseInput {...props} size={htmlSize} aria-invalid={invalid || props['aria-invalid']} className={stateClass(cx('faye-input-root', config.className), className)} data-size={config.variants.size ?? 'md'}/>; }
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    invalid?: boolean;
    resize?: 'vertical' | 'none' | 'both';
    ref?: Ref<HTMLTextAreaElement>;
}
export function Textarea(input: TextareaProps) { const { invalid, resize = 'vertical', rows = 4, className, style, ...props } = useConfiguredProps('textarea', 'root', input); const config = useComponentStyle('textarea'); return <textarea {...props} rows={rows} aria-invalid={invalid || props['aria-invalid']} className={cx('faye-textarea', config.className, className)} style={{ resize, ...style }}/>; }
