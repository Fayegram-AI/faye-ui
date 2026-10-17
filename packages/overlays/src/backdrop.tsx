import type { HTMLAttributes } from 'react';
import { cx } from '@fayegram-ai/core/utils';
import './backdrop.css';
/** Visual primitive only. For modal dismissal and accessibility use Dialog.Backdrop. */
export function Backdrop({ className, ...props }: HTMLAttributes<HTMLDivElement>) { return <div {...props} aria-hidden="true" className={cx('faye-ui-backdrop', className)}/>; }
