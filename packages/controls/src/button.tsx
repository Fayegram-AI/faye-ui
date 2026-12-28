'use client';
import type { VisualVariant } from '@fayegram-ai/contracts/visual-variants';
import { Button as BaseButton } from '@base-ui/react/button';
import { createContext, useContext, type ComponentProps, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { mergeConfiguredProps } from '@fayegram-ai/provider/configuration';
import { useComponentStyle, useConfiguredProps } from '@fayegram-ai/provider/context';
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
    /** Center replaces the label without a size change; start/end reserve an indicator slot. */
    pendingPosition?: 'start' | 'end' | 'center';
    pendingIndicator?: ReactNode;
    /** Decorative slots keep artwork and labels centered with the same gap on either side. */
    startIcon?: ReactNode;
    endIcon?: ReactNode;
    fullWidth?: boolean;
}
type GroupDefaults = Pick<ButtonProps, 'variant' | 'size' | 'tone' | 'disabled'>;
const GroupContext = createContext<GroupDefaults>({});
export function Button(input: ButtonProps) {
    const group = useContext(GroupContext);
    const { variant, size, tone, pending, pendingPosition = 'center', pendingIndicator, startIcon, endIcon, disabled, fullWidth, children, className, ...props } = useConfiguredProps('button', 'root', mergeConfiguredProps(group, input));
    const config = useComponentStyle('button', 'root', { variant, size, tone });
    const resolved = { variant: 'outline', size: 'md', tone: 'neutral', ...config.variants };
    const label = useComponentStyle('button', 'label', resolved);
    const indicator = useComponentStyle('button', 'indicator', resolved);
    const start = useComponentStyle('button', 'start-icon', resolved), end = useComponentStyle('button', 'end-icon', resolved);
    const startProps = useConfiguredProps<HTMLAttributes<HTMLSpanElement>>('button', 'start-icon', { children: startIcon, className: cx('faye-ui-button-start-icon', start.className), 'aria-hidden': true });
    const endProps = useConfiguredProps<HTMLAttributes<HTMLSpanElement>>('button', 'end-icon', { children: endIcon, className: cx('faye-ui-button-end-icon', end.className), 'aria-hidden': true });
    const indicatorProps = useConfiguredProps<HTMLAttributes<HTMLSpanElement>>('button', 'indicator', {
        children: pendingIndicator, className: cx('faye-ui-button-indicator', indicator.className), 'aria-hidden': true,
    }, { children: <span className="faye-ui-button-spinner"/> });
    const labelProps = useConfiguredProps<HTMLAttributes<HTMLSpanElement>>('button', 'label', { children, className: cx('faye-ui-button-label', label.className) });
    return <BaseButton
        {...config.attributes}
        {...props}
        disabled={disabled || pending}
        aria-busy={pending || undefined}
        data-unavailable={disabled || undefined}
        data-pending-position={pendingPosition}
        data-variant={resolved.variant}
        data-size={resolved.size}
        data-tone={resolved.tone}
        data-full-width={fullWidth || undefined}
        data-faye-ui-component="button"
        data-faye-ui-part="root"
        className={stateClass(cx('faye-ui-button-root', config.className), className)}
    >
        {/* Reserve the slot while idle without running hidden progress animations. */}
        {pending !== undefined && <span
            {...indicator.attributes}
            {...indicatorProps}
            data-faye-ui-part="indicator"
            data-visible={pending || undefined}
        >
            {pending && indicatorProps.children}
        </span>}
        <span {...label.attributes} {...labelProps} data-faye-ui-part="label">
            {startProps.children != null && typeof startProps.children !== 'boolean' && <span {...start.attributes} {...startProps} data-faye-ui-part="start-icon"/>}
            {labelProps.children}
            {endProps.children != null && typeof endProps.children !== 'boolean' && <span {...end.attributes} {...endProps} data-faye-ui-part="end-icon"/>}
        </span>
    </BaseButton>;
}
/** Square action sized to its frame and artwork. fullWidth explicitly opts into a rectangular action. */
export interface IconButtonProps extends Omit<ButtonProps, 'children'> {
    'aria-label': string;
    children: React.ReactNode;
}
export function IconButton(input: IconButtonProps) {
    const { className, ...props } = useConfiguredProps('icon-button', 'root', input);
    return <Button {...props} className={stateClass('faye-ui-icon-button', className)}/>;
}
export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement>, GroupDefaults {
    orientation?: 'horizontal' | 'vertical';
    ref?: Ref<HTMLDivElement>;
}
export function ButtonGroup(input: ButtonGroupProps) {
    const { className, orientation, size, tone, variant, disabled, children, ...props } = useConfiguredProps('button-group', 'root', input);
    const config = useComponentStyle('button-group', 'root', { orientation });
    return <GroupContext.Provider value={{ size, tone, variant, disabled }}><div {...config.attributes} {...props} role="group" aria-disabled={disabled || undefined} data-orientation={config.variants.orientation ?? 'horizontal'} className={cx('faye-ui-button-group', config.className, className)}>{children}</div></GroupContext.Provider>;
}
