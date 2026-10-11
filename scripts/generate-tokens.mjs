import fs from 'node:fs/promises';
import {themeBindings} from '../packages/theme/dist/index.js';
const root=new URL('../',import.meta.url);
const definition=JSON.parse(await fs.readFile(new URL('packages/tokens/src/tokens.json',root),'utf8'));
const specs=JSON.parse(await fs.readFile(new URL('packages/tokens/src/token-specs.json',root),'utf8'));
const layers='@layer faye.reset,faye.tokens,faye.base,faye.components,faye.variants,faye.brand,faye.product,faye.local;';
const decl=set=>Object.entries(set).map(([key,value])=>`${key}:${value}`).join(';');
const resolved=(scheme='light',density='comfortable')=>themeBindings(definition,{scheme,density});
const densitySelector=density=>density==='comfortable'?':is([data-faye-density="comfortable"],:not([data-faye-density]))':'[data-faye-density="compact"]';
let css=`/* Generated from tokens.json and token-specs.json; do not edit. */\n${layers}\n@layer faye.tokens{\n:root{color-scheme:light;${decl(resolved())}}\n`;
// Each explicit scope defines the full set of theme tokens.
for(const scheme of ['light','dark'])for(const density of ['comfortable','compact']){
 const schemeSelector=scheme==='light'?':is([data-faye-scheme="light"],[data-faye-scheme="system"],:not([data-faye-scheme]))':'[data-faye-scheme="dark"]';
 css+=`[data-faye-theme="faye"]${schemeSelector}${densitySelector(density)}{color-scheme:${scheme};${decl(resolved(scheme,density))}}\n`;
}
// The no-provider document fallback is restricted to the default theme, not custom brands.
css+='@media(prefers-color-scheme:dark){\n';
for(const density of ['comfortable','compact'])css+=`:root:not([data-faye-theme]):not([data-faye-scheme])${densitySelector(density)},[data-faye-theme="faye"]:is(:not([data-faye-scheme]),[data-faye-scheme="system"])${densitySelector(density)}{color-scheme:dark;${decl(resolved('dark',density))}}\n`;
css+='}\n}\n';
const reduced=Object.entries(specs).filter(([,spec])=>spec.type==='duration').map(([key])=>`--faye-${key.replaceAll('.','-')}:0ms!important`).concat('--faye-motion-loop-count:0!important').join(';');
// Frames sit on Canvas. ButtonBorder can equal Canvas (notably in WebKit's
// system palette); CanvasText keeps their boundary visible in forced colors.
const forced={canvas:'Canvas',surface:'Canvas',raised:'Canvas',subtle:'Canvas',hover:'Canvas',pressed:'Canvas',text:'CanvasText',muted:'CanvasText',faint:'GrayText',border:'CanvasText','border-strong':'CanvasText',divider:'CanvasText',focus:'Highlight',placeholder:'GrayText',disabled:'GrayText','disabled-surface':'Canvas','disabled-border':'GrayText','readonly-surface':'Canvas',link:'LinkText','link-visited':'VisitedText',selection:'Highlight','on-selection':'HighlightText',selected:'Highlight','on-selected':'HighlightText',inverse:'CanvasText','on-inverse':'Canvas',neutral:'ButtonText','on-neutral':'ButtonFace','neutral-hover':'ButtonText','neutral-active':'ButtonText'};
for(const role of ['accent','secondary','danger','success','warning','info']){
 for(const suffix of ['', '-hover','-active'])forced[role+suffix]='Highlight';
 for(const suffix of ['-soft','-soft-hover','-soft-active'])forced[role+suffix]='Canvas';
 forced[role+'-text']='CanvasText';forced['on-'+role]='HighlightText';
}
const forcedDecl=Object.entries(forced).map(([key,value])=>`--faye-color-${key}:${value}!important`).concat(Object.entries(specs).filter(([,spec])=>spec.type==='shadow').map(([key])=>`--faye-${key.replaceAll('.','-')}:none!important`)).join(';');
const accessibility=`/* Generated preference policy. Import independently of any brand asset. */
@layer faye.local{
 @media(prefers-reduced-motion:reduce){:root,[data-faye-theme]{${reduced}}}
 [data-faye-motion="reduced"],[data-faye-motion="reduced"] :where([data-faye-theme]){${reduced}}
 @media(prefers-contrast:more){:root,[data-faye-theme]{--faye-color-border:var(--faye-color-border-strong)!important}}
 @media(forced-colors:active){
  :root,[data-faye-theme]{${forcedDecl}}
  :where(.faye-root) :where(button,input,select,textarea,[role=checkbox],[role=radio],[role=switch]){border-color:CanvasText}
  :where(.faye-root) :where(:disabled,[data-disabled],[aria-disabled=true]){color:GrayText!important;border-color:GrayText!important;opacity:1}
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
