'use client';
import type { VisualVariant } from '@fayegram-ai/contracts/visual-variants';
import { Input as BaseInput } from '@base-ui/react/input';
import type { ComponentProps, TextareaHTMLAttributes, Ref } from 'react';
import { useComponentStyle, useConfiguredProps } from '@fayegram-ai/provider/provider';
import { cx, stateClass } from '@fayegram-ai/core/utils';
import './input.css';
import { useHydrationInputRef } from './_hydration-input.js';
export interface InputProps extends Omit<ComponentProps<typeof BaseInput>, 'size'> {
    size?: VisualVariant<'input', 'size'>;
    invalid?: boolean;
    htmlSize?: number;
}
export function Input(input: InputProps) { const { size, invalid, htmlSize, className, ...props } = useConfiguredProps('input', 'root', input); const config = useComponentStyle('input', 'root', { size }); const ref = useHydrationInputRef(props.ref); return <BaseInput {...config.attributes} {...props} ref={ref} size={htmlSize} aria-invalid={invalid || props['aria-invalid']} className={stateClass(cx('faye-input-root', config.className), className)} data-size={config.variants.size ?? 'md'}/>; }
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    invalid?: boolean;
    resize?: 'vertical' | 'none' | 'both';
    ref?: Ref<HTMLTextAreaElement>;
}
export function Textarea(input: TextareaProps) { const { invalid, resize = 'vertical', rows = 4, className, style, ...props } = useConfiguredProps('textarea', 'root', input); const config = useComponentStyle('textarea'); return <textarea {...config.attributes} {...props} rows={rows} aria-invalid={invalid || props['aria-invalid']} className={cx('faye-textarea', config.className, className)} style={{ resize, ...style }}/>; }
