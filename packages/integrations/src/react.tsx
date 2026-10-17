import { themeBootstrap, type BootstrapOptions } from './bootstrap.js';
export function ThemeScript({ nonce, ...options }: BootstrapOptions & {
    nonce?: string;
}) { return <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeBootstrap(options) }}/>; }
/** React 19 stylesheet resources; keep precedence names stable across streamed boundaries. */
export function StyleResources({ hrefs, nonce }: {
    hrefs: readonly string[];
    nonce?: string;
}) { return <>{[...new Set(hrefs)].map(href => <link key={href} rel="stylesheet" href={href} precedence="faye-ui" nonce={nonce}/>)}</>; }
