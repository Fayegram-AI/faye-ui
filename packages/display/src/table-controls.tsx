'use client';
import { ChevronLeft, ChevronRight, ArrowUp, ArrowDown, ArrowUpDown } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';
import { useId, type ButtonHTMLAttributes } from 'react';
import { useComponentStyle, useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/context';
import { tablePageRange } from './table-pagination-model.js';
import './table-controls.css';
export interface TablePaginationProps {
    count: number;
    page: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
    pageSizes?: readonly number[];
    label?: string;
    pageSizeLabel?: string;
    previousLabel?: string;
    nextLabel?: string;
    allLabel?: string;
    formatRange?: (from: number, to: number, count: number) => string;
}
/** Supply a zero-based page and a row count. Use count={-1} when the total is unknown. */
export function TablePagination(input: TablePaginationProps) {
    const { message } = useEnvironment();
    const { count, page, pageSize, onPageChange, onPageSizeChange, pageSizes = [10, 25, 50], label = message('tablePagination'), pageSizeLabel = message('rowsPerPage'), previousLabel = message('previousPage'), nextLabel = message('nextPage'), allLabel = message('allRows'), formatRange = (from: number, to: number, total: number) => message('range', { from, to, total: total === -1 ? message('unknown') : total }) } = useConfiguredProps('table-pagination', 'root', input);
    const root = useComponentStyle('table-pagination', 'root'), select = useComponentStyle('table-pagination', 'select'), action = useComponentStyle('table-pagination', 'action'), output = useComponentStyle('table-pagination', 'range');
    const id = useId(), range = tablePageRange(count, page, pageSize);
    const choices = [...new Set([...pageSizes, pageSize])];
    if (choices.some(n => !Number.isSafeInteger(n) || (n < 1 && n !== -1)))
        throw new RangeError('Invalid page size option');
    return <nav {...root.attributes} className={['faye-ui-table-pagination', root.className].filter(Boolean).join(' ')} aria-label={label}>
        <div className="faye-ui-table-page-size">
            <label htmlFor={id}>{pageSizeLabel}</label>
            <select {...select.attributes} className={select.className} id={id} value={pageSize} onChange={event => {
                onPageSizeChange(Number(event.target.value));
                onPageChange(0);
            }}>
                {choices.filter(n => n !== -1 || count >= 0).map(size =>
                    <option key={size} value={size}>{size === -1 ? allLabel : size}</option>)}
            </select>
        </div>
        <output {...output.attributes} className={output.className} aria-live="polite" dir="auto">
            {formatRange(range.from, range.to, count)}
        </output>
        <div className="faye-ui-table-page-actions">
            <button {...action.attributes} className={action.className} type="button" disabled={!range.canPrevious}
                aria-label={previousLabel} onClick={() => onPageChange(page - 1)}>
                <Icon icon={ChevronLeft} size="sm" mirrorInRtl/>
            </button>
            <button {...action.attributes} className={action.className} type="button" disabled={!range.canNext}
                aria-label={nextLabel} onClick={() => onPageChange(page + 1)}>
                <Icon icon={ChevronRight} size="sm" mirrorInRtl/>
            </button>
        </div>
    </nav>;
}
export interface TableSortLabelProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    direction?: 'ascending' | 'descending';
    active?: boolean;
}
/** Set aria-sort on the containing th. The label itself remains a native button. */
export function TableSortLabel(input: TableSortLabelProps) {
    const { direction = 'ascending', active = false, children, className, ...props } = useConfiguredProps('table-sort-label', 'root', input);
    const root = useComponentStyle('table-sort-label', 'root'), icon = useComponentStyle('table-sort-label', 'icon');
    return <button {...root.attributes} {...props} type={props.type ?? 'button'} className={['faye-ui-table-sort', root.className, className].filter(Boolean).join(' ')} data-active={active || undefined}>{children}<span {...icon.attributes} className={['faye-ui-table-sort-icon',icon.className].filter(Boolean).join(' ')} aria-hidden="true"><Icon icon={active ? direction === 'ascending' ? ArrowUp : ArrowDown : ArrowUpDown} size="sm"/></span></button>;
}
