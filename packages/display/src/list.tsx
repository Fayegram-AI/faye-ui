import type { HTMLAttributes, LiHTMLAttributes, ReactNode } from 'react';
import { cx } from '@fayegram-ai/core/utils';
import './list.css';
export function List({ className, ...props }: HTMLAttributes<HTMLUListElement>) { return <ul {...props} className={cx('faye-list', className)}/>; }
export function ListItem({ leading, trailing, className, children, ...props }: LiHTMLAttributes<HTMLLIElement> & {
    leading?: ReactNode;
    trailing?: ReactNode;
}) { return <li {...props} className={cx('faye-list-item', className)}>{leading && <span className="faye-list-leading">{leading}</span>}<div className="faye-list-content">{children}</div>{trailing && <div className="faye-list-trailing">{trailing}</div>}</li>; }
