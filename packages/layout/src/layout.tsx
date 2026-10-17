import type { HTMLAttributes, CSSProperties, Ref } from 'react';
import { cx } from '@fayegram-ai/core/utils';
import { responsiveClasses as rc, type Responsive } from './responsive.js';
import type { Space } from '@fayegram-ai/tokens';
import './layout.css';
import './responsive.css';
export interface LayoutProps extends HTMLAttributes<HTMLDivElement> {
    gap?: Responsive<Space>;
    /** Overrides the vertical gap, including between wrapped rows. */
    rowGap?: Responsive<Space>;
    /** Overrides the horizontal gap independently of row spacing. */
    columnGap?: Responsive<Space>;
    align?: Responsive<'start' | 'center' | 'end' | 'stretch' | 'baseline'>;
    justify?: Responsive<'start' | 'center' | 'end' | 'between' | 'around'>;
    p?: Responsive<Space>;
    px?: Responsive<Space>;
    py?: Responsive<Space>;
    ref?: Ref<HTMLDivElement>;
}
function pick({ gap, rowGap, columnGap, align, justify, p, px, py, className, ...props }: LayoutProps, base: string, defaultGap: Space = '4') {
    return { ...props, className: cx(base, rc('gap', gap ?? defaultGap), rc('row-gap', rowGap), rc('column-gap', columnGap), rc('align', align), rc('justify', justify), rc('p', p), rc('px', px), rc('py', py), className) };
}
export function Stack(props: LayoutProps) { return <div {...pick(props, 'faye-ui-stack')}/>; }
export interface InlineProps extends LayoutProps {
    wrap?: boolean;
}
export function Inline({ wrap = false, ...props }: InlineProps) { return <div {...pick(props, 'faye-ui-inline', '2')} data-wrap={wrap || undefined}/>; }
export function Cluster(props: LayoutProps) { return <Inline {...props} wrap/>; }
export interface GridProps extends LayoutProps {
    columns?: Responsive<1 | 2 | 3 | 4 | 5 | 6 | 8 | 12>;
    minItemWidth?: string;
}
export function Grid({ columns = 1, minItemWidth, style, className, ...props }: GridProps) { return <div {...pick({ ...props, className: cx(!minItemWidth && rc('columns', columns), className) }, 'faye-ui-grid')} style={{ ...style, ...(minItemWidth ? { gridTemplateColumns: `repeat(auto-fit,minmax(min(100%,${minItemWidth}),1fr))` } : {}) }}/>; }
export interface ContainerProps extends LayoutProps {
    width?: 'reading' | 'content' | 'full';
    gutter?: boolean;
}
export function Container({ width = 'content', gutter = true, ...props }: ContainerProps) { return <div {...pick(props, 'faye-ui-container', '0')} data-width={width} data-gutter={gutter || undefined}/>; }
export function Center(props: LayoutProps) { return <div {...pick(props, 'faye-ui-center')}/>; }
export function Spacer({ style, ...props }: HTMLAttributes<HTMLDivElement>) { return <div {...props} aria-hidden="true" style={{ flex: '1 1 0%', ...style }}/>; }
export interface SplitProps extends LayoutProps {
    ratio?: 'equal' | 'sidebar-start' | 'sidebar-end';
    collapseAt?: 'sm' | 'md' | 'lg';
}
export function Split({ ratio = 'sidebar-start', collapseAt = 'md', ...props }: SplitProps) { return <div {...pick(props, 'faye-ui-split')} data-ratio={ratio} data-collapse={collapseAt}/>; }
export function AspectRatio({ ratio = 16 / 9, style, className, ...props }: HTMLAttributes<HTMLDivElement> & {
    ratio?: number;
}) {
    if (!Number.isFinite(ratio) || ratio <= 0)
        throw new Error('AspectRatio: ratio must be positive');
    return <div {...props} className={cx('faye-ui-aspect-ratio', className)} style={{ ...style, aspectRatio: String(ratio) }}/>;
}
export function Bleed({ amount = '4', style, ...props }: HTMLAttributes<HTMLDivElement> & {
    amount?: Space;
}) { return <div {...props} style={{ marginInline: `calc(-1 * var(--faye-ui-space-${amount}))`, ...style }}/>; }
/** Establishes an explicit container-query boundary. Stylesheets still own the query rules. */
export function QueryContainer({ name, type = 'inline-size', style, ...props }: HTMLAttributes<HTMLDivElement> & {
    name?: string;
    type?: 'inline-size' | 'size';
}) {
    if (name && (!/^[a-z][a-z0-9-]*$/.test(name) || ['none', 'normal'].includes(name)))
        throw new Error('QueryContainer: invalid container name');
    return <div {...props} style={{ containerType: type, containerName: name, ...style }}/>;
}
