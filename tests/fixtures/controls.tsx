import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fayegram-ai/faye-ui/tokens/layers.css';
import '@fayegram-ai/faye-ui/tokens/reset.css';
import '@fayegram-ai/faye-ui/tokens/theme.css';
import { FayeUIProvider } from '@fayegram-ai/faye-ui/provider/provider';
import { NativeSelect } from '@fayegram-ai/faye-ui/controls/native-select';
import { BehaviorFixture } from './behavior';
import { CompositionFixture, RootSizingFixture } from './composition';
import { DisclosureFixture } from './disclosure';
import { SliderFixture } from './slider';
import { SystemLifecycleFixture } from './system-lifecycle';
import { TransferOwnershipFixture } from './transfer-ownership';
import { SelectionFixture } from './selection';
import './controls.css';

const query = new URLSearchParams(location.search);
const examples = {
    behavior: BehaviorFixture,
    selection: SelectionFixture,
    composition: CompositionFixture,
    disclosure: DisclosureFixture,
    sliders: SliderFixture,
    systemLifecycle: SystemLifecycleFixture,
    transfer: TransferOwnershipFixture,
};
const Example = Object.entries(examples).find(([key]) => query.has(key))?.[1] ?? BehaviorFixture;

function Controls() {
    const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable');
    const [direction, setDirection] = useState<'ltr' | 'rtl'>('ltr');
    const [scheme, setScheme] = useState<'light' | 'dark'>('light');
    return (
        <FayeUIProvider key={scheme} initialPreference={scheme} serverScheme={scheme} density={density} direction={direction}>
            <nav aria-label="Fixture settings">
                <label>Density
                    <NativeSelect size="sm" aria-label="Fixture density" value={density}
                        onChange={event => setDensity(event.target.value as typeof density)}>
                        <option>comfortable</option><option>compact</option>
                    </NativeSelect>
                </label>
                <label>Direction
                    <NativeSelect size="sm" aria-label="Fixture direction" value={direction}
                        onChange={event => setDirection(event.target.value as typeof direction)}>
                        <option>ltr</option><option>rtl</option>
                    </NativeSelect>
                </label>
                <label>Scheme
                    <NativeSelect size="sm" aria-label="Fixture scheme" value={scheme}
                        onChange={event => setScheme(event.target.value as typeof scheme)}>
                        <option>light</option><option>dark</option>
                    </NativeSelect>
                </label>
            </nav>
            <main dir={direction} data-layout-ready><Example /></main>
        </FayeUIProvider>
    );
}

// The root token case intentionally mounts outside the provider.
createRoot(document.getElementById('root')!).render(query.has('rootSizing') ? <RootSizingFixture /> : <Controls />);
