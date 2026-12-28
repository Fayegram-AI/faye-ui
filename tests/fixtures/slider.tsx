import { useState } from 'react';
import { Slider } from '@fayegram-ai/faye-ui/controls/slider';
import { Button } from '@fayegram-ai/faye-ui/controls/button';
import { Surface } from '@fayegram-ai/faye-ui/core/surface';
import { Stack, Inline } from '@fayegram-ai/faye-ui/layout/layout';
import { ThemeScope } from '@fayegram-ai/faye-ui/provider/provider';

export function SliderFixture() {
    const [reduced, setReduced] = useState(false), [tall, setTall] = useState(false);
    return <Surface className="faye-ui-root" data-slider-fixture><Stack gap="4">
        <h2>Slider layout and feedback</h2>
        <Inline wrap><Button aria-pressed={reduced} onClick={() => setReduced(value => !value)}>Reduce slider motion</Button><Button aria-pressed={tall} onClick={() => setTall(value => !value)}>Toggle taller sliders</Button></Inline>
        <ThemeScope interaction={{variant:'classic'}} motion={reduced ? 'reduced' : 'system'}><Stack gap="6">
            <Inline gap="8" wrap align="start">{(['sm', 'md', 'lg'] as const).map(size => <Stack key={size} gap="3" data-vertical-example={size}>
                <span>Vertical {size}</span>
                <Slider.Root orientation="vertical" defaultValue={50} variants={{ size }} formatValue={value => `${value}%`} style={tall ? { blockSize: 240 } : undefined}>
                    <Slider.Value/><Slider.Control><Slider.Track><Slider.Indicator/></Slider.Track><Slider.Thumb aria-label={`Vertical ${size} level`}/><Slider.Marks marks={[{value:0,label:'0%'},{value:50,label:'50%'},{value:100,label:'100%'}]}/></Slider.Control>
                </Slider.Root>
                <span data-following>Following content</span>
            </Stack>)}</Inline>
            <Slider.Root defaultValue={40} name="fixture-level"><Slider.Value/><Slider.Control><Slider.Track><Slider.Indicator/><Slider.Thumb aria-label="Volume"/></Slider.Track></Slider.Control></Slider.Root>
            <Slider.Root defaultValue={[20, 70]}><Slider.Control><Slider.Track><Slider.Indicator/><Slider.Thumb index={0} aria-label="Fixture minimum"/><Slider.Thumb index={1} aria-label="Fixture maximum"/></Slider.Track></Slider.Control></Slider.Root>
            <Slider.Root defaultValue={40} disabled><Slider.Control><Slider.Track><Slider.Indicator/><Slider.Thumb aria-label="Unavailable volume"/></Slider.Track></Slider.Control></Slider.Root>
        </Stack></ThemeScope>
    </Stack></Surface>;
}
