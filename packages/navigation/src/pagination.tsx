'use client';
import { ChevronLeft, ChevronRight } from '@lucide/icons';
import { Icon } from '@fayegram-ai/core/icon';
import type { ButtonHTMLAttributes } from 'react';
import { useComponentStyle, useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/provider';
import { cx } from '@fayegram-ai/core/utils';
import { paginationItems } from './pagination-model.js';
import './pagination.css';
export interface PaginationProps {
    page: number;
    count: number;
    onPageChange: (page: number) => void;
    siblings?: number;
    label?: string;
    pageLabel?: (page: number) => string;
    previousLabel?: string;
    nextLabel?: string;
    disabled?: boolean;
}
function PageButton(input: ButtonHTMLAttributes<HTMLButtonElement>) {
    const props = useConfiguredProps('pagination', 'item', input);
    const styled = useComponentStyle('pagination', 'item');
    return <button {...styled.attributes} {...props} className={cx(styled.className, props.className)}/>;
}
export function Pagination(input: PaginationProps) {
    const { message } = useEnvironment();
    const { page, count, onPageChange, siblings = 1, label = message('pagination'), pageLabel = (n: number) => message('page', { page: n }), previousLabel = message('previousPage'), nextLabel = message('nextPage'), disabled } = useConfiguredProps('pagination', 'root', input);
    const root = useComponentStyle('pagination', 'root');
    return <nav {...root.attributes} aria-label={label} className={cx('faye-pagination', root.className)}><PageButton type="button" aria-label={previousLabel} disabled={disabled || page <= 1} onClick={() => onPageChange(page - 1)}><Icon icon={ChevronLeft} size="sm" mirrorInRtl/></PageButton>{paginationItems(page, count, siblings).map(item => typeof item === 'number' ? <PageButton type="button" key={item} disabled={disabled} aria-label={pageLabel(item)} aria-current={item === page ? 'page' : undefined} data-selected={item === page || undefined} onClick={() => onPageChange(item)}>{item}</PageButton> : <span key={item} aria-hidden="true">…</span>)}<PageButton type="button" aria-label={nextLabel} disabled={disabled || page >= count} onClick={() => onPageChange(page + 1)}><Icon icon={ChevronRight} size="sm" mirrorInRtl/></PageButton></nav>;
}
