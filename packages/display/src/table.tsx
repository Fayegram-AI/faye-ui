import type { TableHTMLAttributes, HTMLAttributes, ThHTMLAttributes, TdHTMLAttributes } from 'react';
import { cx } from '@fayegram-ai/core/utils';
import './table.css';
function Root({ className, ...props }: TableHTMLAttributes<HTMLTableElement>) { return <table {...props} className={cx('faye-ui-table', className)}/>; }
export interface TableContainerProps extends HTMLAttributes<HTMLDivElement> { scrollChaining?: 'auto' | 'contain'; }
function Container({ className, scrollChaining = 'auto', ...props }: TableContainerProps) { return <div {...props} data-scroll-chaining={scrollChaining} className={cx('faye-ui-table-container', className)}/>; }
function Head(props: HTMLAttributes<HTMLTableSectionElement>) { return <thead {...props}/>; }
function Body(props: HTMLAttributes<HTMLTableSectionElement>) { return <tbody {...props}/>; }
function Footer(props: HTMLAttributes<HTMLTableSectionElement>) { return <tfoot {...props}/>; }
function Row(props: HTMLAttributes<HTMLTableRowElement>) { return <tr {...props}/>; }
function Header({ scope = 'col', ...props }: ThHTMLAttributes<HTMLTableCellElement>) { return <th {...props} scope={scope}/>; }
function Cell(props: TdHTMLAttributes<HTMLTableCellElement>) { return <td {...props}/>; }
function Caption(props: HTMLAttributes<HTMLTableCaptionElement>) { return <caption {...props}/>; }
export const Table = { Root, Container, Head, Body, Footer, Row, Header, Cell, Caption };
