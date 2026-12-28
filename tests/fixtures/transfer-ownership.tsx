import { StrictMode, useState } from 'react';
import { Button } from '@fayegram-ai/faye-ui/controls/button';
import { NativeSelect } from '@fayegram-ai/faye-ui/controls/native-select';
import { Surface } from '@fayegram-ai/faye-ui/core/surface';
import { Stack, Inline } from '@fayegram-ai/faye-ui/layout/layout';
import { TransferList } from '@fayegram-ai/faye-ui/patterns/transfer-list';

const items = [
    { id: 'coast', label: 'Coastal paths' },
    { id: 'garden', label: 'Hidden gardens' },
    { id: 'trail', label: 'Unavailable trail', disabled: true },
];

/** The application can accept, reject or defer a controlled transfer request. */
export function TransferOwnershipFixture() {
    return <StrictMode><Fixture/></StrictMode>;
}

function Fixture() {
    const [value, setValue] = useState<string[]>([]);
    const [policy, setPolicy] = useState('reject');
    const [pending, setPending] = useState<string[] | null>(null);
    const [requests, setRequests] = useState(0);
    return <Surface data-transfer-ownership style={{ maxWidth: 780 }}><Stack gap="3">
        <h2>Controlled collection choices</h2>
        <label>Application response <NativeSelect aria-label="Transfer response" value={policy} onChange={event => setPolicy(event.target.value)}>
            <option value="reject">Keep the current collection</option>
            <option value="accept">Accept the move</option>
            <option value="defer">Wait for confirmation</option>
            <option value="partial">Accept the first choice</option>
        </NativeSelect></label>
        <TransferList showSelectAll items={items} availableLabel="Places to explore" chosenLabel="Saved places" value={value} onValueChange={next => {
            setRequests(count => count + 1);
            if (policy === 'accept') setValue(next);
            else if (policy === 'defer') setPending(next);
            else if (policy === 'partial') setValue(next.slice(0, 1));
        }}/>
        <Inline wrap><Button disabled={!pending} onClick={() => { if (pending) setValue(pending); setPending(null); }}>Confirm collection update</Button><Button onClick={() => { setValue([]); setPending(null); }}>Clear saved collection</Button></Inline>
        <output data-transfer-owned-value>Saved: {value.join(', ') || 'none'}</output>
        <output data-transfer-requests>{requests} move {requests === 1 ? "request" : "requests"}</output>
    </Stack></Surface>;
}
