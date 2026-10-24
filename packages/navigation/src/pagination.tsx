'use client';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useComponentStyle, useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/provider';
import { cx } from '@fayegram-ai/core/utils';
import { paginationItems } from './pagination-model.js';
import './pagination.css';
export interface PaginationProps {
    page: number;
    count: number;
    onPageChange: (page: number) => void;
    siblings?: number;
    boundaries?: number;
    showFirst?: boolean;
    showLast?: boolean;
    hidePrevious?: boolean;
    hideNext?: boolean;
    firstLabel?: string;
    lastLabel?: string;
    firstIcon?: ReactNode;
    lastIcon?: ReactNode;
    previousIcon?: ReactNode;
    nextIcon?: ReactNode;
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
    const { page, count, onPageChange, siblings = 1, boundaries = 1, showFirst = false, showLast = false, hidePrevious = false, hideNext = false, firstLabel = message('firstPage'), lastLabel = message('lastPage'), firstIcon = <Icon icon={ChevronsLeft} size="sm" mirrorInRtl/>, lastIcon = <Icon icon={ChevronsRight} size="sm" mirrorInRtl/>, previousIcon = <Icon icon={ChevronLeft} size="sm" mirrorInRtl/>, nextIcon = <Icon icon={ChevronRight} size="sm" mirrorInRtl/>, label = message('pagination'), pageLabel = (n: number) => message('page', { page: n }), previousLabel = message('previousPage'), nextLabel = message('nextPage'), disabled } = useConfiguredProps('pagination', 'root', input);
    const root = useComponentStyle('pagination', 'root');
    const items = paginationItems(page, count, siblings, boundaries);
    return <nav {...root.attributes} aria-label={label} className={cx('faye-ui-pagination', root.className)}>
        {showFirst && <PageButton type="button" aria-label={firstLabel} disabled={disabled || page <= 1 || count === 0} onClick={() => onPageChange(1)}>{firstIcon}</PageButton>}
        {!hidePrevious && <PageButton type="button" aria-label={previousLabel} disabled={disabled || page <= 1 || count === 0} onClick={() => onPageChange(page - 1)}>{previousIcon}</PageButton>}
        {items.map(item => typeof item === 'number' ? <PageButton type="button" key={item} disabled={disabled} aria-label={pageLabel(item)} aria-current={item === page ? 'page' : undefined} data-selected={item === page || undefined} onClick={() => onPageChange(item)}>{item}</PageButton> : <span key={item} aria-hidden="true">…</span>)}
        {!hideNext && <PageButton type="button" aria-label={nextLabel} disabled={disabled || page >= count} onClick={() => onPageChange(page + 1)}>{nextIcon}</PageButton>}
        {showLast && <PageButton type="button" aria-label={lastLabel} disabled={disabled || page >= count} onClick={() => onPageChange(count)}>{lastIcon}</PageButton>}
    </nav>;
}
