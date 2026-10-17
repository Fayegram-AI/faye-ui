import { createElement, type ReactNode, type SVGProps } from 'react';
import { iconAttributeName, validateIconDefinition, type IconDefinition, type IconNode, type IconAttributes } from '@fayegram-ai/contracts/icon';
import { cx } from './utils.js';
import './icon.css';
export interface IconBaseProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
    size?: 'xs' | 'sm' | 'md' | 'lg';
    label?: string;
    /** Mirrors artwork in RTL without changing the outer SVG positioning transform. */
    mirrorInRtl?: boolean;
}
export type IconProps = IconBaseProps & (
    { icon: IconDefinition; children?: never } |
    { icon?: undefined; children?: ReactNode }
);
const intrinsic = { xs: 12, sm: 16, md: 18, lg: 24 };
const drawingProps = (attributes: IconAttributes = {}) => Object.fromEntries(Object.entries(attributes).map(([name, value]) => [iconAttributeName(name), value]));
function renderNodes(nodes: readonly IconNode[]): ReactNode {
    return nodes.map(([tag, attributes, children], index) => createElement(tag, { ...drawingProps(attributes), key: String(attributes.key ?? index) }, children ? renderNodes(children) : undefined));
}

/** Render icon data or your own SVG children. */
export function Icon({ icon, size = 'md', label, mirrorInRtl, className, children, ...props }: IconProps) {
    if (icon !== undefined && children != null) throw new TypeError('Icon accepts icon data or SVG children, not both');
    if (icon) validateIconDefinition(icon);
    const viewBox = icon?.viewBox ?? [0, 0, icon?.size ?? icon?.width ?? 24, icon?.size ?? icon?.height ?? 24];
    const accessibleLabel = props['aria-label'] ?? (props['aria-labelledby'] !== undefined ? undefined : label);
    const hasName = !!(props['aria-labelledby']?.trim() || accessibleLabel?.trim());
    const mirror = mirrorInRtl ?? icon?.rtl === 'mirror';
    const artwork = icon ? renderNodes(icon.node) : children;
    return <svg width={intrinsic[size]} height={intrinsic[size]} viewBox={viewBox.join(' ')} fill="none" stroke="currentColor" strokeWidth={icon ? 2 : 1.6} strokeLinecap="round" strokeLinejoin="round"
        {...drawingProps(icon?.defaults)} {...props}
        className={cx('faye-ui-icon', className)} data-size={size} data-icon={icon?.name} data-rtl={mirror ? 'mirror' : undefined}
        role={props.role ?? (hasName ? 'img' : undefined)}
        aria-label={accessibleLabel}
        aria-hidden={props['aria-hidden'] ?? (hasName ? undefined : true)} focusable={props.focusable ?? false}>
        {mirror ? <g className="faye-ui-icon-artwork">{artwork}</g> : artwork}
    </svg>;
}
