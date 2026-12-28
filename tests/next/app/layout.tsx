import type { ReactNode } from 'react';
import '@fayegram-ai/faye-ui/tokens/layers.css';
import '@fayegram-ai/faye-ui/tokens/theme.css';
import '@fayegram-ai/faye-ui/tokens/reset.css';
import '@fayegram-ai/faye-ui/tokens/document.css';
import { ThemeScript } from '@fayegram-ai/faye-ui/integrations/react';
import { ClientProvider } from './provider.js';
export const metadata = { title: 'Faye UI RSC fixture' };
export default function RootLayout({ children }: {
    children: ReactNode;
}) { return <html lang="en" data-faye-ui-theme="faye-ui" data-faye-ui-scheme="light" data-faye-ui-density="comfortable" suppressHydrationWarning><head><ThemeScript /></head><body className="faye-ui-root"><ClientProvider>{children}</ClientProvider></body></html>; }
