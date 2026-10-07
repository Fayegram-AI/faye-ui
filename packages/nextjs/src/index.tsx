'use client';
import { useEffect, useLayoutEffect, useState, useId, type ReactNode } from 'react';
import { useServerInsertedHTML } from 'next/navigation';
import { createDeferredStyleRegistry, createStreamingStyleCollector } from '@faye-ui/runtime-styles/registry';
import { createStreamingDOMRegistry } from '@faye-ui/runtime-styles/stream-dom';
import { RuntimeStyleProvider } from '@faye-ui/runtime-styles/react';
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
/** Stream runtime styles with the Next.js App Router. Wrap the subtree that renders them. */
export function FayeStyleRegistry({ children, nonce }: {
    children: ReactNode;
    nonce?: string;
}) {
    const owner = useId();
    const [{ collector, registry }] = useState(() => ({ collector: createStreamingStyleCollector(), registry: createDeferredStyleRegistry() }));
    useServerInsertedHTML(() => <>{collector.flush().map(entry => <style key={entry.id} nonce={nonce} data-faye-registry={owner} data-faye-sheet={entry.id} data-faye-order={entry.order}>{entry.css}</style>)}</>);
    useBrowserLayoutEffect(() => registry.attach(createStreamingDOMRegistry(document.head, owner, nonce)), [registry, owner, nonce]);
    return <RuntimeStyleProvider registry={registry} collector={collector}>{children}</RuntimeStyleProvider>;
}
