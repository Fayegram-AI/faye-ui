'use client';
import type { VisualVariant } from '@fayegram-ai/contracts/visual-variants';
import { Input as BaseInput } from '@base-ui/react/input';
import { useId, type ComponentProps, type TextareaHTMLAttributes, type Ref } from 'react';
import { useComponentStyle, useConfiguredProps } from '@fayegram-ai/provider/provider';
import { cx, stateClass } from '@fayegram-ai/core/utils';
import './input.css';
import { useHydrationInputRef } from './_hydration-input.js';
export interface InputProps extends Omit<ComponentProps<typeof BaseInput>, 'size'> {
    size?: VisualVariant<'input', 'size'>;
    variant?: VisualVariant<'input', 'variant'>;
    invalid?: boolean;
    htmlSize?: number;
}
export function Input(input: InputProps) { const { size, variant, invalid, htmlSize, className, ...props } = useConfiguredProps('input', 'root', input); const config = useComponentStyle('input', 'root', { size, variant }); const ref = useHydrationInputRef(props.ref); return <BaseInput {...config.attributes} {...props} ref={ref} size={htmlSize} aria-invalid={invalid || props['aria-invalid']} className={stateClass(cx('faye-ui-input-root', config.className), className)} data-size={config.variants.size ?? 'md'}/>; }
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    variant?: VisualVariant<'textarea', 'variant'>;
    size?: VisualVariant<'textarea', 'size'>;
    invalid?: boolean;
    resize?: 'vertical' | 'none' | 'both';
    ref?: Ref<HTMLTextAreaElement>;
}
export function Textarea(input: TextareaProps) { const { invalid, variant, size, resize = 'vertical', rows = 4, className, style, id: explicitId, ...props } = useConfiguredProps('textarea', 'root', input); const config = useComponentStyle('textarea', 'root', { variant, size }); const generatedId = useId(); const id = explicitId ?? `faye-ui-textarea-${generatedId}`; const ref = useHydrationInputRef(props.ref, id); return <textarea {...config.attributes} {...props} id={id} data-faye-ui-textarea="" ref={ref} rows={rows} aria-invalid={invalid || props['aria-invalid']} className={cx('faye-ui-textarea', config.className, className)} style={{ resize, ...style }}/>; }
