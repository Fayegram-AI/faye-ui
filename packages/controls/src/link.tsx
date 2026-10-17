import type { AnchorHTMLAttributes, Ref } from 'react';
import { cx } from '@fayegram-ai/core/utils';
import './link.css';
export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
    subtle?: boolean;
    ref?: Ref<HTMLAnchorElement>;
}
export function Link({ subtle, className, target, rel, ...props }: LinkProps) { return <a {...props} target={target} rel={rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined)} className={cx('faye-ui-link', className)} data-subtle={subtle || undefined}/>; }
