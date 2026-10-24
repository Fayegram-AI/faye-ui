import type { CSSProperties } from 'react';

/** Keep the positioned surface's sizing, stacking and caller transforms on one element. */
export function popperGeometry(geometry: CSSProperties): CSSProperties {
    const translation = geometry.transform?.match(/^translate(?:3d)?\(\s*([^,]+),\s*([^,)]+)(?:,\s*0(?:px)?)?\s*\)$/);
    if (!translation) return geometry;
    const { transform: _translation, ...style } = geometry;
    const add = (origin: CSSProperties['left'], offset: string) => {
        if (origin === undefined || origin === 0 || origin === '0' || origin === '0px') return offset.trim();
        return `calc(${typeof origin === 'number' ? `${origin}px` : origin} + ${offset.trim()})`;
    };
    return { ...style, left: add(geometry.left, translation[1]!), top: add(geometry.top, translation[2]!) };
}
