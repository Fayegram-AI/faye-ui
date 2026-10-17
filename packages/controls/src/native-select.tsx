import type { VisualVariant } from '@fayegram-ai/contracts/visual-variants';
import type { SelectHTMLAttributes, Ref } from 'react';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import { cx } from '@fayegram-ai/core/utils';
import { DropdownIndicator } from './_indicators.js';
import './native-select.css';
export interface NativeSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
    profile?: ComponentProfile;
    size?: VisualVariant<'native-select', 'size'>;
    variant?: VisualVariant<'native-select', 'variant'>;
    htmlSize?: number;
    invalid?: boolean;
    ref?: Ref<HTMLSelectElement>;
}
/** Explicit profiles keep this primitive usable from Server Components. */
export function NativeSelect({ profile, size, variant, htmlSize, invalid, className, ...props }: NativeSelectProps) {
    const styled = profilePart(profile, 'native-select', 'root', { size, variant });
    const dropdown = !props.multiple && !(htmlSize && htmlSize > 1);
    const select = <select {...styled.attributes} {...props} size={htmlSize} className={cx('faye-ui-native-select', styled.className, className)} data-size={styled.variants.size ?? 'md'} data-indicator={dropdown ? '' : undefined} aria-invalid={invalid || props['aria-invalid']}/>;
    if (!dropdown) return select;
    return <span className="faye-ui-native-select-container" hidden={props.hidden}>{select}
        <DropdownIndicator className="faye-ui-native-select-indicator"/>
    </span>;
}
