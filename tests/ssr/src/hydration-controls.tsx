import { useEffect, useState, type ComponentProps } from 'react';
import { Combobox } from '@fayegram-ai/faye-ui/controls/combobox';
import { Autocomplete } from '@fayegram-ai/faye-ui/controls/autocomplete';
import { Input } from '@fayegram-ai/faye-ui/controls/input';
import { TextareaField } from '@fayegram-ai/faye-ui/controls/textarea-field';
import { Button } from '@fayegram-ai/faye-ui/controls/button';
const cities = ['Berlin', 'Oslo', 'Stockholm'];

/** Only the input that retained focus may request suggestions after recovery. */
function RecoveredSuggestions() {
    const [requests, setRequests] = useState<string[]>([]);
    const record = (source: string): NonNullable<ComponentProps<typeof Autocomplete.Root>['onOpenChange']> => (open, details) => {
        if (!open) return;
        setRequests(current => [...current, source + '/' + details.reason]);
        if (source === 'cancel') details.cancel();
    };
    return <>
        <Combobox.Root items={cities} name="office" defaultValue="Oslo" openOnHydratedEdit onOpenChange={record('city')}>
            <Combobox.Input aria-label="Suggested office"/>
            <Combobox.Portal><Combobox.Positioner><Combobox.Popup>
                <Combobox.List>{(city: string) => <Combobox.Item key={city} value={city}>{city}</Combobox.Item>}</Combobox.List>
            </Combobox.Popup></Combobox.Positioner></Combobox.Portal>
        </Combobox.Root>
        <Autocomplete.Root items={cities} openOnHydratedEdit onOpenChange={record('text')}>
            <Autocomplete.Input aria-label="Suggested destination"/>
            <Autocomplete.Portal><Autocomplete.Positioner><Autocomplete.Popup>
                <Autocomplete.List>{(city: string) => <Autocomplete.Item key={city} value={city}>{city}</Autocomplete.Item>}</Autocomplete.List>
            </Autocomplete.Popup></Autocomplete.Positioner></Autocomplete.Portal>
        </Autocomplete.Root>
        <Autocomplete.Root items={cities} openOnHydratedEdit onOpenChange={record('cancel')}>
            <Autocomplete.Input aria-label="Canceled suggestions"/>
        </Autocomplete.Root>
        <Autocomplete.Root items={cities} openOnHydratedEdit open={false} onOpenChange={record('controlled')}>
            <Autocomplete.Input aria-label="Controlled suggestions"/>
        </Autocomplete.Root>
        <Autocomplete.Root items={cities} value="Oslo" openOnHydratedEdit onOpenChange={record('reject')}>
            <label htmlFor="early-rejected">Caller-owned destination</label><Autocomplete.Input id="early-rejected"/>
        </Autocomplete.Root>
        <output data-testid="suggestion-requests">{requests.join(',')}</output>
    </>;
}
/** Check edits that arrive before the client script loads. */
export function HydrationControls() {
    const [ready, setReady] = useState(false), [city, setCity] = useState<string | null>('Oslo');
    const [query, setQuery] = useState(''), [text, setText] = useState('Initial');
    const [submitted, setSubmitted] = useState('');
    const [notes, setNotes] = useState('Initial notes');
    useEffect(() => { setReady(true); }, []);
    return <form method="dialog" data-testid="early-input-form" data-hydrated={ready ? 'true' : undefined} onSubmit={event => {
        event.preventDefault(); setSubmitted(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))));
    }}>
        <h2>Input hydration contracts</h2>
        <Combobox.Root items={cities} value={city} onValueChange={setCity} name="city">
            <label htmlFor="early-city">Early office city</label><Combobox.Input id="early-city"/>
            <Combobox.Portal><Combobox.Positioner><Combobox.Popup><Combobox.List>{(item: string) => <Combobox.Item key={item} value={item}>{item}</Combobox.Item>}</Combobox.List></Combobox.Popup></Combobox.Positioner></Combobox.Portal>
        </Combobox.Root>
        <output data-testid="early-city-value">{city ?? 'none'}</output>
        <Autocomplete.Root items={cities} value={query} onValueChange={setQuery} name="query">
            <label htmlFor="early-query">Early controlled destination</label><Autocomplete.Input id="early-query"/>
        </Autocomplete.Root>
        <output data-testid="early-query-value">{query}</output>
        <Autocomplete.Root items={cities} defaultValue="Oslo" name="destination">
            <label htmlFor="early-destination">Early uncontrolled destination</label><Autocomplete.Input id="early-destination"/>
        </Autocomplete.Root>
        <label htmlFor="early-text">Early controlled text</label><Input id="early-text" name="text" value={text} onValueChange={value => setText(value)}/>
        <label htmlFor="early-native">Early uncontrolled text</label><Input id="early-native" name="native" defaultValue="Initial"/>
        <TextareaField label="Early controlled notes" name="notes" value={notes} onChange={event => setNotes(event.target.value)}/>
        <TextareaField label="Early uncontrolled notes" name="nativeNotes" defaultValue="Initial notes" autosize/>
        <RecoveredSuggestions/>
        <Button onClick={() => { setCity('Stockholm'); setQuery('Tokyo'); setText('Authoritative'); }}>Replace controlled values</Button>
        <Button type="submit">Inspect early values</Button><output data-testid="early-form-values">{submitted}</output>
    </form>;
}
