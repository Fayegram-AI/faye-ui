'use client';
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
export function Pagination({ page, count, onPageChange, siblings = 1, label = 'Pagination', pageLabel = n => `Page ${n}`, previousLabel = 'Previous page', nextLabel = 'Next page', disabled }: PaginationProps) { return <nav aria-label={label} className="faye-pagination"><button type="button" aria-label={previousLabel} disabled={disabled || page <= 1} onClick={() => onPageChange(page - 1)}>‹</button>{paginationItems(page, count, siblings).map(item => typeof item === 'number' ? <button type="button" key={item} disabled={disabled} aria-label={pageLabel(item)} aria-current={item === page ? 'page' : undefined} onClick={() => onPageChange(item)}>{item}</button> : <span key={item} aria-hidden="true">…</span>)}<button type="button" aria-label={nextLabel} disabled={disabled || page >= count} onClick={() => onPageChange(page + 1)}>›</button></nav>; }
