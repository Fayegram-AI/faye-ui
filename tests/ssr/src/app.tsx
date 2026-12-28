import { Suspense, useState } from 'react';
import { FayeUIProvider, useColorScheme } from '@fayegram-ai/faye-ui/provider/provider';
import { ThemeScript, StyleResources } from '@fayegram-ai/faye-ui/integrations/react';
import { Container, Stack, Inline } from '@fayegram-ai/faye-ui/layout/layout';
import { Heading, Text } from '@fayegram-ai/faye-ui/core/text';
import { Surface } from '@fayegram-ai/faye-ui/core/surface';
import { Button } from '@fayegram-ai/faye-ui/controls/button';
import { TextField } from '@fayegram-ai/faye-ui/controls/text-field';
import { Modal } from '@fayegram-ai/faye-ui/overlays/modal';
import { HydrationControls } from './hydration-controls.js';
export interface RequestState {
    scheme: 'light' | 'dark';
    nonce: string;
    styles: string[];
}
export interface Resource {
    read(): string;
}
function Deferred({ resource }: {
    resource: Resource;
}) { return <Surface data-testid="streamed-content"><Text>{resource.read()}</Text></Surface>; }
function ClientControls() { const [open, setOpen] = useState(false); const { scheme, setPreference } = useColorScheme(); return <><Inline><Button onClick={() => setOpen(true)}>Open server-rendered dialog</Button><Button onClick={() => setPreference(scheme === 'dark' ? 'light' : 'dark')}>Toggle scheme</Button></Inline><Modal open={open} onOpenChange={setOpen} title="Hydrated interaction" description="The shell was rendered by the server."><TextField label="Stable accessible label" defaultValue="Faye"/></Modal></>; }
export function Document({ state, resource }: {
    state: RequestState;
    resource: Resource;
}) {
    const serial = JSON.stringify(state).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    return <html lang="en" data-faye-ui-theme="faye-ui" data-faye-ui-scheme={state.scheme} data-faye-ui-density="comfortable" suppressHydrationWarning><head><meta charSet="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Faye UI streaming SSR fixture</title><link rel="icon" type="image/svg+xml" href="/favicon.svg"/><ThemeScript nonce={state.nonce} defaultPreference={state.scheme}/><StyleResources hrefs={state.styles}/></head><body className="faye-ui-root"><FayeUIProvider initialPreference={state.scheme} serverScheme={state.scheme} nonce={state.nonce}><Container><Stack gap="6" py="12"><Heading level={1}>The same system, server first.</Heading><Text tone="muted">This fixture exercises request isolation, streaming styles and hydration.</Text><TextField label="Server-rendered field" defaultValue="Stable markup"/><ClientControls /><HydrationControls/><Suspense fallback={<p role="status">Waiting for streamed content…</p>}><Deferred resource={resource}/></Suspense></Stack></Container></FayeUIProvider><script id="faye-ui-request" type="application/json" nonce={state.nonce} dangerouslySetInnerHTML={{ __html: serial }}/></body></html>;
}
