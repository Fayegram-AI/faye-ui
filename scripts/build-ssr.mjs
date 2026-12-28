/** The hydration client bundles the CSS. The server uses the faye-ui-ssr condition. */
import { build } from 'esbuild';
import { rm, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';

const root = 'tests/ssr';
await rm(`${root}/dist`, { recursive: true, force: true });
const { metafile } = await build({
    entryPoints: [`${root}/src/client.tsx`],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    splitting: true,
    outdir: `${root}/dist/client`,
    entryNames: '[name]-[hash]',
    metafile: true,
    minify: true,
    jsx: 'automatic',
});
const outputs = Object.entries(metafile.outputs);
const entry = outputs.find(([, info]) => info.entryPoint?.endsWith('client.tsx'));
if (!entry) throw new Error('Missing hydration entry');
const css = outputs.filter(([name]) => name.endsWith('.css')).map(([name]) => basename(name));
await writeFile(`${root}/dist/client/assets.json`, JSON.stringify({ entry: basename(entry[0]), css }));

await build({
    entryPoints: [`${root}/src/app.tsx`],
    bundle: true,
    packages: 'external',
    platform: 'node',
    format: 'esm',
    target: 'node22',
    outfile: `${root}/dist/server/app.mjs`,
    jsx: 'automatic',
});
