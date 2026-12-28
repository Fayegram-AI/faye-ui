import { useRef, useState } from 'react';
import { Button } from '@fayegram-ai/faye-ui/controls/button';
import { PackedMasonry } from '@fayegram-ai/faye-ui/display/packed-masonry';
import { Presence } from '@fayegram-ai/faye-ui/motion/presence';

// Stable children also exercise spacing updates without a child-content change.
const cards = [100, 140, 70].map((height, index) => <article key={index} style={{ height, padding: 12, boxSizing: 'border-box', background: 'var(--faye-ui-color-surface)', border: '1px solid var(--faye-ui-color-border)', borderRadius: 8 }}>
    <strong>Collection {index + 1}</strong>
</article>);

export function MountLayoutFixture() {
    const [wideGap, setWideGap] = useState(false), [borderBox, setBorderBox] = useState(true);
    const [keepMounted, setKeepMounted] = useState(false), [present, setPresent] = useState(false);
    const [reference, setReference] = useState('Not inspected'), [exits, setExits] = useState(0);
    const node = useRef<HTMLDivElement>(null);
    return <section data-mount-layout-fixture style={{ maxWidth: 560 }}>
        <h2>Padded collections and retained motion</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBlock: 12 }}>
            <Button onClick={() => setWideGap(value => !value)}>Change packing gap</Button>
            <Button onClick={() => setBorderBox(value => !value)}>Change packing box sizing</Button>
        </div>
        <PackedMasonry data-padded-packing columns={2} style={{ width: 420, maxWidth: '100%', boxSizing: borderBox ? 'border-box' : 'content-box', paddingBlock: '24px 20px', paddingInline: '16px 28px', border: '2px solid var(--faye-ui-color-border)', columnGap: wideGap ? 32 : 12, rowGap: 20 }}>{cards}</PackedMasonry>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBlock: 12 }}>
            <Button onClick={() => setKeepMounted(value => !value)}>Toggle retained content</Button>
            <Button onClick={() => setPresent(value => !value)}>Toggle retained visibility</Button>
            <Button onClick={() => setReference(node.current?.isConnected ? 'Connected element' : node.current ? 'Detached element' : 'No element')}>Inspect retained reference</Button>
        </div>
        <output data-retained-reference>{reference}</output>
        <Presence ref={node} present={present} keepMounted={keepMounted} onExitComplete={() => setExits(count => count + 1)} data-retained-presence>
            <Button>Retained panel action</Button>
        </Presence>
        <output data-retained-exits>Completed exits: {exits}</output>
    </section>;
}
