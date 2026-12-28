'use client';
import type { ElementType } from 'react';
import { configuredPart } from '@fayegram-ai/provider/parts';

/** Reused parts keep the base family's styles and defaults. Apply the more
 * specific family's props first, so they reach the base as instance choices. */
export function sharedParts<Parts extends Record<string, Exclude<ElementType, string>>>(
    name: string, components: Parts,
): Parts {
    return Object.fromEntries(Object.entries(components).map(([key, component]) => {
        const part = key.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase()).slice(1);
        return [key, configuredPart(component, name, part)];
    })) as Parts;
}
