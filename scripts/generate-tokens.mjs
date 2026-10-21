import fs from 'node:fs/promises';
import {themeBindings} from '../packages/theme/dist/index.js';
const root=new URL('../',import.meta.url);
const definition=JSON.parse(await fs.readFile(new URL('packages/tokens/src/tokens.json',root),'utf8'));
const specs=JSON.parse(await fs.readFile(new URL('packages/tokens/src/token-specs.json',root),'utf8'));
const layers='@layer faye-ui.reset,faye-ui.tokens,faye-ui.base,faye-ui.components,faye-ui.variants,faye-ui.brand,faye-ui.product,faye-ui.local;';
const decl=set=>Object.entries(set).map(([key,value])=>`${key}:${value}`).join(';');
const resolved=(scheme='light',density='comfortable')=>themeBindings(definition,{scheme,density});
const densitySelector=density=>density==='comfortable'?':is([data-faye-ui-density="comfortable"],:not([data-faye-ui-density]))':'[data-faye-ui-density="compact"]';
let css=`/* Generated from tokens.json and token-specs.json; do not edit. */\n${layers}\n@layer faye-ui.tokens{\n:root{color-scheme:light;${decl(resolved())}}\n`;
// Each explicit scope defines the full set of theme tokens.
for(const scheme of ['light','dark'])for(const density of ['comfortable','compact']){
 const schemeSelector=scheme==='light'?':is([data-faye-ui-scheme="light"],[data-faye-ui-scheme="system"],:not([data-faye-ui-scheme]))':'[data-faye-ui-scheme="dark"]';
 css+=`[data-faye-ui-theme="faye-ui"]${schemeSelector}${densitySelector(density)}{color-scheme:${scheme};${decl(resolved(scheme,density))}}\n`;
}
// The no-provider document fallback is restricted to the default theme, not custom brands.
css+='@media(prefers-color-scheme:dark){\n';
for(const density of ['comfortable','compact'])css+=`:root:not([data-faye-ui-theme]):not([data-faye-ui-scheme])${densitySelector(density)},[data-faye-ui-theme="faye-ui"]:is(:not([data-faye-ui-scheme]),[data-faye-ui-scheme="system"])${densitySelector(density)}{color-scheme:dark;${decl(resolved('dark',density))}}\n`;
css+='}\n}\n';
const reduced=Object.entries(specs).filter(([,spec])=>spec.type==='duration').map(([key])=>`--faye-ui-${key.replaceAll('.','-')}:0ms!important`).concat('--faye-ui-motion-loop-count:0!important').join(';');
// Frames sit on Canvas. ButtonBorder can equal Canvas (notably in WebKit's
// system palette); CanvasText keeps their boundary visible in forced colors.
const forced={canvas:'Canvas',surface:'Canvas',raised:'Canvas',subtle:'Canvas',hover:'Canvas',pressed:'Canvas',text:'CanvasText',muted:'CanvasText',faint:'GrayText',border:'CanvasText','border-strong':'CanvasText',divider:'CanvasText',focus:'Highlight',placeholder:'GrayText',disabled:'GrayText','disabled-surface':'Canvas','disabled-border':'GrayText','readonly-surface':'Canvas',link:'LinkText','link-visited':'VisitedText',selection:'Highlight','on-selection':'HighlightText',selected:'Highlight','on-selected':'HighlightText',inverse:'CanvasText','on-inverse':'Canvas',neutral:'ButtonText','on-neutral':'ButtonFace','neutral-hover':'ButtonText','neutral-active':'ButtonText'};
for(const role of ['accent','secondary','danger','success','warning','info']){
 for(const suffix of ['', '-hover','-active'])forced[role+suffix]='Highlight';
 for(const suffix of ['-soft','-soft-hover','-soft-active'])forced[role+suffix]='Canvas';
 forced[role+'-text']='CanvasText';forced['on-'+role]='HighlightText';
}
const forcedDecl=Object.entries(forced).map(([key,value])=>`--faye-ui-color-${key}:${value}!important`).concat(Object.entries(specs).filter(([,spec])=>spec.type==='shadow').map(([key])=>`--faye-ui-${key.replaceAll('.','-')}:none!important`)).join(';');
const moreContrast = ['border','border-strong','divider','muted','faint','placeholder'].map(name => `--faye-ui-color-${name}:var(--faye-ui-color-text)!important`).join(';');
const accessibility=`/* Generated preference policy. Import independently of any brand asset. */
@layer faye-ui.local{
 @media(prefers-reduced-motion:reduce){:root,[data-faye-ui-theme]{${reduced}}}
 [data-faye-ui-motion="reduced"],[data-faye-ui-motion="reduced"] :where([data-faye-ui-theme]){${reduced}}
 @media(prefers-contrast:more){:root:not([data-faye-ui-system-contrast]),[data-faye-ui-theme]:not([data-faye-ui-system-contrast]){${moreContrast}}}
 [data-faye-ui-system-contrast="more"],[data-faye-ui-contrast="more"]{${moreContrast}}
 @media(forced-colors:active){
  :root,[data-faye-ui-theme]{${forcedDecl}}
  :where(.faye-ui-root) :where(button,input,select,textarea,[role=checkbox],[role=radio],[role=switch]){border-color:CanvasText}
  :where(.faye-ui-root) :where(:disabled,[data-disabled],[aria-disabled=true]){color:GrayText!important;border-color:GrayText!important;opacity:1}
 }
}
`;
// Include accessibility preferences when loading theme.css on its own.
css+=accessibility;
const outputs={'packages/tokens/src/theme.css':css,'packages/tokens/src/layers.css':layers+'\n','packages/tokens/src/accessibility.css':accessibility};
for(const [path,content] of Object.entries(outputs)){
 if(process.argv.includes('--check')){if(await fs.readFile(new URL(path,root),'utf8')!==content)throw Error(`Stale generated token asset: ${path}`);}
 else await fs.writeFile(new URL(path,root),content);
}
console.log(`Generated/checked ${Object.keys(specs).length} token values across complete default scopes and preference policies.`);
