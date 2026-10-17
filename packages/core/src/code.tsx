import type { HTMLAttributes } from 'react';
import { cx } from './utils.js';
import './code.css';
export function Code({ className, ...props }: HTMLAttributes<HTMLElement>) { return <code {...props} className={cx('faye-ui-code', className)}/>; }
export function Kbd({ className, ...props }: HTMLAttributes<HTMLElement>) { return <kbd {...props} className={cx('faye-ui-kbd', className)}/>; }
