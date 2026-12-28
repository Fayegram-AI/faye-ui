'use client';
import { useConfiguredProps } from '@fayegram-ai/provider/context';
import { useId, type ReactNode, type ComponentProps, type LabelHTMLAttributes } from 'react';
import { styledPart } from '@fayegram-ai/provider/parts';
import './field.css';

// Share the field's configuration names with the compound validation component.
// Native anatomy also works with controls that do not use Base UI Field context.
const Root = styledPart('div', 'field', 'root');
const Label = styledPart('label', 'field', 'label');
const Description = styledPart('div', 'field', 'description');
const ErrorMessage = styledPart('div', 'field', 'error');
export interface FieldControlAttributes {
    id: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
}
export interface FieldLayoutProps extends Omit<ComponentProps<typeof Root>, 'children'> {
    label: ReactNode;
    controlId?: string;
    description?: ReactNode;
    error?: ReactNode;
    required?: boolean;
    invalid?: boolean;
    describedBy?: string;
    children: ReactNode | ((attributes: FieldControlAttributes) => ReactNode);
}
/** Native field anatomy for any labelable control; children receive stable ARIA relationships. */
export function FieldLayout(input: FieldLayoutProps) {
    const { label, controlId, description, error, required, invalid, describedBy, children, ...props } = useConfiguredProps('field-layout', 'root', input);
    const generated = useId();
    const id = controlId ?? `faye-ui-field-${generated}`;
    const hasDescription = description !== undefined && description !== null && typeof description !== 'boolean';
    const hasError = error !== undefined && error !== null && typeof error !== 'boolean';
    const attributes: FieldControlAttributes = {
        id,
        'aria-describedby': [...new Set([describedBy, hasDescription ? `${id}-description` : '', hasError ? `${id}-error` : ''].filter(Boolean).join(' ').split(/\s+/))].filter(Boolean).join(' ') || undefined,
        'aria-invalid': hasError || invalid || undefined,
    };
    return <Root {...props} data-invalid={hasError || invalid || undefined}>
        <Label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</Label>
        {typeof children === 'function' ? children(attributes) : children}
        {hasDescription && <Description id={`${id}-description`}>{description}</Description>}
        {hasError && <ErrorMessage id={`${id}-error`}>{error}</ErrorMessage>}
    </Root>;
}

export interface ControlLabelAttributes {
    id: string;
    'aria-labelledby': string;
    'aria-describedby'?: string;
    disabled?: boolean;
}
export interface ControlLabelProps extends Omit<LabelHTMLAttributes<HTMLLabelElement>, 'children' | 'htmlFor'> {
    label: ReactNode;
    description?: ReactNode;
    controlId?: string;
    describedBy?: string;
    disabled?: boolean;
    children: (attributes: ControlLabelAttributes) => ReactNode;
}
/** A native label for a checkbox, radio or switch, aligned with the first line of its copy. */
export function ControlLabel(input: ControlLabelProps) {
    const { label, description, controlId, describedBy, disabled, children, className, ...props } = useConfiguredProps('control-label', 'root', input);
    const generated = useId(), id = controlId ?? `faye-ui-choice-${generated}`;
    const hasDescription = description != null && typeof description !== 'boolean';
    return <label {...props} htmlFor={id} className={['faye-ui-control-label', className].filter(Boolean).join(' ')} data-disabled={disabled || undefined}>
        <span className="faye-ui-control-label-control">{children({ id, 'aria-labelledby': `${id}-label`, 'aria-describedby': [describedBy, hasDescription ? `${id}-description` : ''].filter(Boolean).join(' ') || undefined, disabled })}</span>
        <span className="faye-ui-control-label-copy"><span data-faye-ui-text id={`${id}-label`}>{label}</span>{hasDescription && <span data-faye-ui-text className="faye-ui-control-label-description" id={`${id}-description`}>{description}</span>}</span>
    </label>;
}
