import { useRef, useState } from 'react';
import { FayeUIProvider } from '@fayegram-ai/faye-ui/provider/provider';
import { Autocomplete } from '@fayegram-ai/faye-ui/controls/autocomplete';
import { Combobox } from '@fayegram-ai/faye-ui/controls/combobox';
import { Dialog } from '@fayegram-ai/faye-ui/overlays/dialog';

const cities = ['Oslo', 'Berlin', 'Lima'];

/** Exercise compound fields with actual tab stops, transitions and parent dismissal. */
export function PickerBehaviorFixture({ portal }: { portal?: ShadowRoot }) {
    const params = new URLSearchParams(location.search);
    const auto = params.has('autocomplete');
    const Picker = auto ? Autocomplete : Combobox;
    const inside = params.has('inside');
    const entry = useRef<HTMLInputElement>(null), action = useRef<HTMLButtonElement>(null);
    const selected = useRef<HTMLInputElement>(null);
    const after = useRef<HTMLInputElement>(null);
    const container = useRef<HTMLDivElement>(null);
    const declined = useRef(false);
    const [open, setOpen] = useState(false);
    const focus = params.get('focus');
    const initialFocus = focus === 'ref' ? entry : focus === 'callback' ? () => entry.current
        : focus === 'action' ? action : focus === 'filter' ? selected : undefined;
    const guard = params.has('guard') ? (event: { key: string; preventBaseUIHandler(): void }) => {
        if (event.key === 'Escape') event.preventBaseUIHandler();
    } : undefined;
    const input = <Picker.Input ref={entry} aria-label="City" onKeyDown={guard}/>;
    const parts = <>
        {!inside && input}
        <Picker.Trigger aria-label="Show cities"/>
        <Picker.Portal keepMounted={params.has('keep')} container={params.has('adjacent') ? container : undefined}>
            <Picker.Positioner>
                <Picker.Popup initialFocus={initialFocus} finalFocus={params.has('return') ? after : undefined} onKeyDown={guard}>
                    {inside && input}
                    <Picker.List>{(city: string) => <Picker.Item key={city} value={city}>{city}</Picker.Item>}</Picker.List>
                    <Picker.Empty>No matching cities</Picker.Empty>
                    {focus === 'action' && <button type="button" ref={action} disabled={params.has('disabledAction')}>Help</button>}
                    {focus === 'filter' && <>
                        <fieldset>
                            <legend>Region</legend>
                            <label><input type="radio" name="region" value="north"/>North</label>
                            <label><input type="radio" name="region" value="all" defaultChecked ref={selected}/>All regions</label>
                            <label><input type="radio" name="region" value="south"/>South</label>
                        </fieldset>
                        <div contentEditable tabIndex={-1} aria-label="Notes"/>
                    </>}
                    {params.has('actions') && <>
                        <button type="button" disabled>Unavailable</button>
                        <button type="button">More</button>
                    </>}
                </Picker.Popup>
            </Picker.Positioner>
        </Picker.Portal>
    </>;
    const common = {
        name: 'city', items: cities, defaultValue: 'Oslo', modal: params.has('modal'),
        open: params.has('closed') ? false : params.has('controlled') ? open : undefined,
        onOpenChange: params.has('handoff') || params.has('veto') ? (next: boolean, details: { reason: string; cancel(): void }) => {
            if (next && params.has('handoff')) {
                const move = () => after.current?.focus();
                if (params.has('frame')) requestAnimationFrame(move);
                else if (params.has('defer')) queueMicrotask(move);
                else move();
            } else if ((details.reason === 'focus-out' || details.reason === 'outside-press') &&
                params.has('veto') && !declined.current) {
                // A second request for the same move would incorrectly close the list.
                declined.current = true;
                details.cancel();
                return;
            }
            if (params.has('controlled')) setOpen(next);
        } : undefined,
        escapeBehavior: params.has('clear') ? 'clear-when-closed' as const : undefined,
    };
    const form = <form method="dialog" style={{ display: 'grid', gap: 8, maxWidth: 310 }}>
        {(params.has('actions') || focus === 'filter') && <input aria-label="Previous field"/>}
        {auto ? <Autocomplete.Root {...common} mode="both">{parts}</Autocomplete.Root> : <Combobox.Root {...common}>{parts}</Combobox.Root>}
        {params.has('adjacent') && <div ref={container}/>}
        <input ref={after} aria-label="Next field"/>
    </form>;
    return <FayeUIProvider portalContainer={portal}><main style={{ padding: 40 }}>
        {params.has('dialog') ? <Dialog.Root defaultOpen><Dialog.Portal><Dialog.Backdrop/><Dialog.Popup>
            <Dialog.Title>Choose a city</Dialog.Title>{form}
        </Dialog.Popup></Dialog.Portal></Dialog.Root> : form}
    </main></FayeUIProvider>;
}
