import type { VisualVariant } from '@fayegram-ai/contracts/visual-variants';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import type { HTMLAttributes, Ref } from 'react';
import './input-group.css';
export interface InputGroupProps extends HTMLAttributes<HTMLDivElement> {
    profile?: ComponentProfile;
    /** One shared frame by default; false retains a frameless sibling layout. */
    frame?: boolean;
    variant?: VisualVariant<'input-group', 'variant'>;
    invalid?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    ref?: Ref<HTMLDivElement>;
}
/** State props expose styling hooks; native control behavior still belongs to the input. */
export function InputGroup({ profile, className, frame = true, variant, invalid, disabled, readOnly, ...props }: InputGroupProps) {
    const root = profilePart(profile, 'input-group', 'root', { variant });
    return <div {...root.attributes} {...props} data-faye-ui-focus-part={frame ? '' : undefined} data-frame={frame || undefined} data-invalid={invalid || undefined} data-disabled={disabled || undefined} data-readonly={readOnly || undefined} className={['faye-ui-input-group', root.className, className].filter(Boolean).join(' ')}/>;
}
export function InputAdornment({ profile, position = 'start', className, ...props }: HTMLAttributes<HTMLSpanElement> & {
    position?: 'start' | 'end';
    profile?: ComponentProfile;
}) { const root = profilePart(profile, 'input-group', 'adornment'); return <span {...root.attributes} {...props} data-position={position} className={['faye-ui-input-adornment', root.className, className].filter(Boolean).join(' ')}/>; }
