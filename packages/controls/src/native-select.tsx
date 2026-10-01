import type { SelectHTMLAttributes, Ref } from 'react';
import { cx } from '@faye-ui/core/utils';
import './native-select.css';
export interface NativeSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
    size?: 'sm' | 'md' | 'lg';
    htmlSize?: number;
    invalid?: boolean;
    ref?: Ref<HTMLSelectElement>;
}
export function NativeSelect({ size = 'md', htmlSize, invalid, className, ...props }: NativeSelectProps) { return <select {...props} size={htmlSize} className={cx('faye-native-select', className)} data-size={size} aria-invalid={invalid || props['aria-invalid']}/>; }
