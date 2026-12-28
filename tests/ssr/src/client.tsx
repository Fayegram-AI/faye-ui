import { hydrateRoot } from 'react-dom/client';
import { Document, type RequestState } from './app.js';
import '@fayegram-ai/faye-ui/tokens/layers.css';
import '@fayegram-ai/faye-ui/tokens/theme.css';
import '@fayegram-ai/faye-ui/tokens/reset.css';
import '@fayegram-ai/faye-ui/tokens/document.css';
const node = document.getElementById('faye-ui-request');
if (!node?.textContent)
    throw new Error('Missing request snapshot');
const state: RequestState = JSON.parse(node.textContent);
hydrateRoot(document, <Document state={state} resource={{ read: () => 'Stream complete.' }}/>, { identifierPrefix: 'faye-ui-ssr-', onRecoverableError(error) { console.error('Faye UI hydration failure:', error); } });
