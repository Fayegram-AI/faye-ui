import { Button, ButtonGroup } from '@fayegram-ai/faye-ui/controls/button';
import { Chip } from '@fayegram-ai/faye-ui/controls/chip';
import { FieldLayout } from '@fayegram-ai/faye-ui/controls/field-layout';
import { CircularProgress } from '@fayegram-ai/faye-ui/feedback/circular-progress';
import { LinearProgress } from '@fayegram-ai/faye-ui/feedback/progress';
import { Select } from '@fayegram-ai/faye-ui/controls/select';
import { Combobox } from '@fayegram-ai/faye-ui/controls/combobox';
import { Autocomplete } from '@fayegram-ai/faye-ui/controls/autocomplete';
import { TextareaField } from '@fayegram-ai/faye-ui/controls/textarea-field';
import { Stack } from '@fayegram-ai/faye-ui/layout/layout';
import { cssVar } from '@fayegram-ai/faye-ui/tokens/scales';
import { FayeUIProvider, type FayeUIProviderProps } from '@fayegram-ai/faye-ui/provider/provider';
import { FayeUIProvider as RootProvider } from '@fayegram-ai/faye-ui/provider';
import { ComponentStyleScope, useEnvironment, useVisualScope, type Environment, type VisualScope } from '@fayegram-ai/faye-ui/provider/context';
import { FayeUIStyleRegistry } from '@fayegram-ai/faye-ui/nextjs';
const providerProps: FayeUIProviderProps = { children: 'Scoped UI', density: 'compact', direction: 'rtl', motion: 'reduced' };
const providerScope = <FayeUIStyleRegistry nonce="consumer"><FayeUIProvider {...providerProps}/><RootProvider applyToDocument={false}>Nested UI</RootProvider></FayeUIStyleRegistry>;
function ContextConsumer() {
    const environment: Environment = useEnvironment();
    const scope: VisualScope = useVisualScope();
    return <ComponentStyleScope name="button" variants={{ size: 'sm' }}><Button lang={environment.locale} dir={scope.direction}>Scoped</Button></ComponentStyleScope>;
}
void ContextConsumer;
const noLegacyProvider: 'FayeProvider' extends keyof typeof import('@fayegram-ai/faye-ui/provider/provider') ? never : true = true;
const noLegacyRegistry: 'FayeStyleRegistry' extends keyof typeof import('@fayegram-ai/faye-ui/nextjs') ? never : true = true;
// @ts-expect-error density must be compact or comfortable
const invalidProvider = <FayeUIProvider density="roomy">Invalid</FayeUIProvider>;
void [providerScope, noLegacyProvider, noLegacyRegistry, invalidProvider];
const good = <Button size="sm" variant="outline">Typed</Button>;
// @ts-expect-error an undeclared size must not be accepted
const bad = <Button size="huge"/>;
// @ts-expect-error token spelling must be checked
cssVar('color.not-a-token');
// @ts-expect-error gaps are token values, not arbitrary unitless numbers
const gap = <Stack gap={13}/>;
const axisSpacing = <Stack gap={{ base: '2', md: '4' }} rowGap={{ base: '3', lg: '6' }} columnGap="0" py="2" />;
// @ts-expect-error axis gaps use spacing tokens too
const invalidRowGap = <Stack rowGap="13" />;
const selectedItem = { id: 'a', label: 'A' };
const generics = <Select.Root defaultValue={selectedItem} items={[{ value: selectedItem, label: selectedItem.label }]} itemToStringLabel={value => value.label} itemToStringValue={value => value.id} onValueChange={value => {
        if (value) {
            value.id.toUpperCase();
            // @ts-expect-error generic item values must retain their declared shape
            value.missing;
        }
    }}/>;
void [good, bad, gap, axisSpacing, invalidRowGap, generics];
const compositions = <><ButtonGroup orientation="vertical" size="sm"><Button pending={false} pendingPosition="end">Save</Button></ButtonGroup><Chip href="/saved" selected>Saved</Chip><Chip selected={false} onClick={event => event.currentTarget.focus()} onRemove={() => {}}>Filter</Chip><FieldLayout label="Notes">{attrs => <textarea {...attrs}/>}</FieldLayout><CircularProgress value={36}/><LinearProgress mode="buffer" value={30} bufferValue={60}/></>;
// @ts-expect-error modes are closed, not arbitrary string values
const invalidProgressMode = <LinearProgress mode="spin"/>;
void [compositions, invalidProgressMode];
const multipleObjects = <Combobox.Root multiple items={[selectedItem]} defaultValue={[selectedItem]} itemToStringLabel={item => item.label} itemToStringValue={item => item.id} onValueChange={items => {
    items.forEach(item => item.id.toUpperCase());
    // @ts-expect-error multiple selection must retain its item shape
    items[0]?.missing;
}}/>;
const multiline = <TextareaField label="Notes" autosize minRows={2} maxRows={5} variant="filled" size="sm" ref={node => { node?.setSelectionRange(0, 0); }}/>;
void [multipleObjects, multiline];
const flatSuggestions = <Autocomplete.Root readOnly items={[selectedItem]} itemToStringValue={item => item.label} onItemHighlighted={item => {
    item?.id.toUpperCase();
    // @ts-expect-error flat suggestions preserve their item type
    item?.missing;
}}/>;
const groupedSuggestions = <Autocomplete.Root readOnly items={[{ label: 'Saved', items: [selectedItem] }]} itemToStringValue={item => item.label} onItemHighlighted={item => {
    item?.id.toUpperCase();
    // @ts-expect-error grouped suggestions infer the nested item, not a group or any
    item?.missing;
}}/>;
void [flatSuggestions, groupedSuggestions];
import { Card, CardTitle, CardPrimaryAction } from '@fayegram-ai/faye-ui/core/surface';
import { PackedMasonry } from '@fayegram-ai/faye-ui/display/packed-masonry';
const mediaComposition = <PackedMasonry columns={{base:1,md:3}}><Card><CardTitle level={2}><CardPrimaryAction href="/story" ref={node=>{node?.href.toUpperCase();}}>Story</CardPrimaryAction></CardTitle></Card></PackedMasonry>;
// @ts-expect-error heading levels are semantic HTML levels
const invalidHeading = <CardTitle level={8}/>;
void [mediaComposition, invalidHeading];
import { Slide, Collapse } from '@fayegram-ai/faye-ui/motion/presence';
import { TransitionGroup } from '@fayegram-ai/faye-ui/motion/transition-group';
import { Stepper } from '@fayegram-ai/faye-ui/navigation/stepper';
import { MobileStepper } from '@fayegram-ai/faye-ui/navigation/mobile-stepper';
import { Tabs } from '@fayegram-ai/faye-ui/navigation/tabs';
const interactions=<><Slide present direction="start" exitDuration={300}/><Collapse present orientation="horizontal"/><TransitionGroup mode="overlap"><div key="route"/></TransitionGroup><Stepper steps={[{key:'review',label:'Review',status:'error',optional:true}]} activeStep="review" onStepChange={key=>key.toUpperCase()}/><MobileStepper steps={3} activeStep={1}/><Tabs.Root><Tabs.ScrollableList nextLabel="More categories"><Tabs.Tab value="all">All</Tabs.Tab></Tabs.ScrollableList></Tabs.Root></>;
// @ts-expect-error logical and physical edges form a closed contract
const wrongEdge=<Slide present direction="diagonal"/>;
void [interactions,wrongEdge];

import { Slider } from '@fayegram-ai/faye-ui/controls/slider';
const typedScalarSlider = <Slider.Root value={42} onValueChange={(value: number) => value.toFixed(1)}/>;
const typedRangeSlider = <Slider.Root value={[20, 80]} onValueChange={(values: readonly number[]) => values.map(value => value.toFixed(1))}/>;
void [typedScalarSlider, typedRangeSlider];
const discreteScalar = <Slider.DiscreteRoot allowedValues={[5,15,60]} value={15} onValueChange={value => value.toFixed()}/>;
const discreteRange = <Slider.DiscreteRoot allowedValues={[5,15,60]} value={[5,60]} onValueChange={values => values.map(value => value.toFixed())}/>;
// @ts-expect-error the restricted composition owns the numeric domain
const invalidDiscreteDomain = <Slider.DiscreteRoot allowedValues={[5,15,60]} min={0}/>;
void [discreteScalar,discreteRange,invalidDiscreteDomain];
import { BadgeIndicator } from '@fayegram-ai/faye-ui/feedback/badge-indicator';
import { Timeline, TimelineItem } from '@fayegram-ai/faye-ui/display/timeline';
import { CollapsedBreadcrumbs } from '@fayegram-ai/faye-ui/patterns/collapsed-breadcrumbs';
const typedStaticRefs = <><BadgeIndicator label="Updates" ref={node => {node?.querySelector('svg');}}>Updates</BadgeIndicator><Timeline ref={node => {node?.reversed;}}><TimelineItem ref={node => {node?.value;}}>Walk</TimelineItem></Timeline><CollapsedBreadcrumbs items={[{label:'Saved'}]} ref={node => {node?.getBoundingClientRect();}}/></>;
void typedStaticRefs;
