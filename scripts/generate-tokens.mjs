import fs from 'node:fs/promises';
import {resolveTheme} from '../packages/theme/dist/index.js';
const root=new URL('../',import.meta.url);
const definition=JSON.parse(await fs.readFile(new URL('packages/tokens/src/tokens.json',root),'utf8'));
const layers='@layer faye.reset,faye.tokens,faye.base,faye.components,faye.variants,faye.brand,faye.product,faye.local;';
const decl=set=>Object.entries(set).map(([k,value])=>`  --faye-${k.replaceAll('.','-')}: ${value};`).join('\n');
const base=resolveTheme(definition).values;
const scheme=mode=>Object.fromEntries(Object.entries(resolveTheme(definition,{scheme:mode}).values).filter(([k])=>k.startsWith('color.')||k.startsWith('shadow.')));
let css=`/* Generated. Source: @faye-ui/tokens/tokens.json */\n${layers}\n@layer faye.tokens {\n:root,[data-faye-theme="faye"][data-faye-isolate]{\n${decl(base)}\n}\n`;
for(const mode of ['light','dark'])css+=`[data-faye-theme="faye"][data-faye-scheme="${mode}"]{color-scheme:${mode};\n${decl(scheme(mode))}\n}\n`;
css+=`@media(prefers-color-scheme:dark){:root:not([data-faye-scheme]),[data-faye-scheme="system"]{color-scheme:dark;\n${decl(scheme('dark'))}\n}}\n`;
for(const density of ['comfortable','compact']){const controls=Object.fromEntries(Object.entries(resolveTheme(definition,{density}).values).filter(([k])=>k.startsWith('control.')||k==='layout.gutter'));css+=`[data-faye-density="${density}"]{\n${decl(controls)}\n}\n`;}
css+='@media(prefers-reduced-motion:reduce){:root,[data-faye-theme]{--faye-motion-fast:0ms!important;--faye-motion-normal:0ms!important;--faye-motion-slow:0ms!important}}\n';
css+='[data-faye-motion="reduced"]{--faye-motion-fast:0ms!important;--faye-motion-normal:0ms!important;--faye-motion-slow:0ms!important}\n';
css+='@media(forced-colors:active){:root,[data-faye-theme]{--faye-color-canvas:Canvas;--faye-color-surface:Canvas;--faye-color-raised:Canvas;--faye-color-subtle:Canvas;--faye-color-hover:Canvas;--faye-color-text:CanvasText;--faye-color-muted:CanvasText;--faye-color-border:ButtonText;--faye-color-border-strong:ButtonText;--faye-color-accent:Highlight;--faye-color-accent-hover:Highlight;--faye-color-on-accent:HighlightText;--faye-color-focus:Highlight;--faye-shadow-overlay:none}}\n}\n';
await fs.writeFile(new URL('packages/tokens/src/theme.css',root),css);
await fs.writeFile(new URL('packages/tokens/src/layers.css',root),layers+'\n');

await fs.writeFile(new URL('packages/tokens/src/default-theme.ts',root),'// Generated from tokens.json. Do not edit directly.\nimport type { ThemeDefinition } from \'@faye-ui/contracts\';\nexport const defaultTheme = '+JSON.stringify(definition,null,4)+' as const satisfies ThemeDefinition;\n');
