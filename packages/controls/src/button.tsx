'use client';
import type { VisualVariant } from '@fayegram-ai/contracts/visual-variants';
import { Button as BaseButton } from '@base-ui/react/button';
import type { ComponentProps } from 'react';
import { useComponentStyle, useConfiguredProps } from '@fayegram-ai/provider/provider';
import { cx, stateClass } from '@fayegram-ai/core/utils';
import './button.css';
/** Augment this interface in your application to type custom visual variants. */
export interface ButtonVariantOverrides {
}
export interface ButtonToneOverrides {
}
export interface ButtonSizeOverrides {
}
export type ButtonTone = VisualVariant<'button', 'tone'> | keyof ButtonToneOverrides;
export type ButtonSize = VisualVariant<'button', 'size'> | keyof ButtonSizeOverrides;
export type ButtonVariant = VisualVariant<'button', 'variant'> | keyof ButtonVariantOverrides;
export interface ButtonProps extends Omit<ComponentProps<typeof BaseButton>, 'color'> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    tone?: ButtonTone;
    pending?: boolean;
    fullWidth?: boolean;
}
export function Button(input: ButtonProps) {
    const { variant, size, tone, pending = false, disabled, fullWidth, children, className, ...props } = useConfiguredProps('button', 'root', input);
    const config = useComponentStyle('button', 'root', { variant, size, tone });
    const label = useComponentStyle('button', 'label', { variant: config.variants.variant ?? 'outline', size: config.variants.size ?? 'md', tone: config.variants.tone ?? 'neutral' });
    return <BaseButton {...config.attributes} {...props} disabled={disabled || pending} aria-busy={pending || undefined} data-variant={config.variants.variant ?? 'outline'} data-size={config.variants.size ?? 'md'} data-tone={config.variants.tone ?? 'neutral'} data-full-width={fullWidth || undefined} data-faye-component="button" data-faye-part="root" className={stateClass(cx('faye-button-root', config.className), className)}>
  {pending && <span className="faye-button-spinner" aria-hidden="true"/>}<span {...label.attributes} data-faye-part="label" className={cx("faye-button-label", label.className)}>{children}</span>
 </BaseButton>;
}
export interface IconButtonProps extends Omit<ButtonProps, 'children'> {
    'aria-label': string;
    children: React.ReactNode;
}
export function IconButton({ className, ...props }: IconButtonProps) { return <Button {...props} className={stateClass('faye-icon-button', className)}/>; }
export function ButtonGroup({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) { return <div {...props} role="group" className={cx('faye-button-group', className)}/>; }
