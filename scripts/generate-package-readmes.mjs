/** List the import paths actually provided by each module of the npm package. */
import { readFile, writeFile } from 'node:fs/promises';
import { distributionDirectory } from './distribution.mjs';

const root = new URL('../', import.meta.url);
const read = file => readFile(new URL(file, root), 'utf8').then(JSON.parse);
const modules = await read('workspace-order.json');
const manifest = await read(`${distributionDirectory}/package.json`);
const docs = 'https://faye-ui.fayegram.com/docs/';
const guides = {
    contracts: 'customization', theme: 'theming', styles: 'customization',
    core: 'foundations', hooks: 'utilities', provider: 'theming', controls: 'fields',
    overlays: 'floating', integrations: 'server-rendering', nextjs: 'server-rendering',
    devtools: 'programmatic-editors', 'example-extension': 'extensions',
};

const imports = new Map(modules.map(name => [name, []]));
for (const key of Object.keys(manifest.exports)) {
    if (key === './package.json') continue;
    const name = key.split('/')[1];
    if (!imports.has(name)) throw Error(`Unknown module in export ${key}`);
    imports.get(name).push(manifest.name + key.slice(1));
}

for (const [name, entries] of imports) {
    if (!entries.length) throw Error(`No public imports for ${name}`);
    const guide = guides[name] ?? name;
    const license = name === 'icons' ? '\n\nSee the [license](LICENSE) for artwork notices.' : '';
    const text = `# Faye UI ${name}

[Install Faye UI](${docs}installation/) to use these imports.

## Imports

${entries.map(entry => '\`' + entry + '\`').join('\n\n')}

[Read the ${guide.replaceAll('-', ' ')} guide](${docs}${guide}/).${license}
`;
    const file = new URL(`packages/${name}/README.md`, root);
    if (process.argv.includes('--check')) {
        if (await readFile(file, 'utf8') !== text) throw Error(`Outdated README for ${name}`);
    } else {
        await writeFile(file, text);
    }
}
