import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '@fayegram-ai/core/utils';
import './image-list.css';
export function ImageList({ children, className, ...props }: HTMLAttributes<HTMLUListElement>) { return <ul {...props} className={cx('faye-image-list', className)}>{children}</ul>; }
export function ImageListItem({ caption, children, className, ...props }: HTMLAttributes<HTMLLIElement> & {
    caption?: ReactNode;
}) { return <li {...props} className={cx('faye-image-list-item', className)}><figure>{children}{caption !== undefined && caption !== null && <figcaption>{caption}</figcaption>}</figure></li>; }
