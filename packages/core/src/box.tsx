import { createElement, type ElementType, type ComponentPropsWithRef, type CSSProperties } from 'react';
import { cx } from './utils.js';
import type { Space } from '@fayegram-ai/tokens';
import './box.css';
export interface BoxOwnProps {
    p?: Space;
    px?: Space;
    py?: Space;
    className?: string;
    style?: CSSProperties;
}
export type BoxProps<E extends ElementType = 'div'> = BoxOwnProps & {
    as?: E;
} & Omit<ComponentPropsWithRef<E>, keyof BoxOwnProps | 'as'>;
/** Apply spacing to an element. Choose the element with `as`. Works in Server Components. */
export function Box<E extends ElementType = 'div'>({ as, p, px, py, className, ...props }: BoxProps<E>) {
    return createElement(as ?? 'div', { ...props, className: cx('faye-ui-box', p && `fy-p-${p}`, px && `fy-px-${px}`, py && `fy-py-${py}`, className) });
}
