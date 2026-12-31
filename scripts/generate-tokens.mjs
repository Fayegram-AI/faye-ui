import fs from 'node:fs/promises';
import {themeBindings} from '../packages/theme/dist/index.js';
const root=new URL('../',import.meta.url);
const definition=JSON.parse(await fs.readFile(new URL('packages/tokens/src/tokens.json',root),'utf8'));
const specs=JSON.parse(await fs.readFile(new URL('packages/tokens/src/token-specs.json',root),'utf8'));
const layers='@layer faye-ui.reset,faye-ui.tokens,faye-ui.base,faye-ui.components,faye-ui.variants,faye-ui.brand,faye-ui.product,faye-ui.local;';
const resolved=(scheme='light',density='comfortable')=>themeBindings(definition,{scheme,density});
const densitySelector=density=>density==='comfortable'?':is([data-faye-ui-density="comfortable"],:not([data-faye-ui-density]))':'[data-faye-ui-density="compact"]';
// Group equal bindings by the original selectors within each media context.
// Every scope still resets every token, including when nested under a custom brand.
function themeRules(scopes) {
    const bindings = new Map();
    for (const { selector, scheme, density } of scopes) {
        const values = { 'color-scheme': scheme, ...resolved(scheme, density) };
        for (const [name, value] of Object.entries(values)) {
            const declaration = `${name}:${value}`;
            if (!bindings.has(declaration)) bindings.set(declaration, []);
            bindings.get(declaration).push(selector);
        }
    }
    const rules = new Map();
    for (const [declaration, selectors] of bindings) {
        const selector = selectors.join(',');
        if (!rules.has(selector)) rules.set(selector, []);
        rules.get(selector).push(declaration);
    }
    return Array.from(rules, ([selector, declarations]) => `${selector}{${declarations.join(';')}}\n`).join('');
}

const scopes = [{ selector: ':root', scheme: 'light', density: 'comfortable' }];
const systemDark = [];
for (const density of ['comfortable', 'compact']) {
    const match = densitySelector(density);
    const theme = '[data-faye-ui-theme="faye-ui"]';
    const auto = ':not([data-faye-ui-scheme]),[data-faye-ui-scheme="system"]';
    scopes.push(
        { scheme: 'light', density, selector: `${theme}:is([data-faye-ui-scheme="light"],[data-faye-ui-scheme="system"],:not([data-faye-ui-scheme]))${match}` },
        { scheme: 'dark', density, selector: `${theme}[data-faye-ui-scheme="dark"]${match}` },
    );
    // The no-provider document fallback is restricted to the default theme.
    systemDark.push({
        scheme: 'dark', density,
        selector: `:root:not([data-faye-ui-theme]):not([data-faye-ui-scheme])${match},${theme}:is(${auto})${match}`,
    });
}
let css = `/* Generated from tokens.json and token-specs.json; do not edit. */
${layers}
@layer faye-ui.tokens{
${themeRules(scopes)}@media(prefers-color-scheme:dark){
${themeRules(systemDark)}}
}
`;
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
// Use the same focus styles with and without the provider.
const unmanaged = ':root:not([data-faye-ui-focus-managed][data-faye-ui-focus])';
const outline = 'outline:1px dashed var(--_faye-ui-cue-ink,var(--faye-ui-color-focus,currentColor))!important;outline-offset:-2px!important';
const fallbackTarget = (scope, focus) => [
    `:where(${scope}) :where(.faye-ui-root, [data-faye-ui-theme], [data-faye-ui-theme] *, .faye-ui-root *):${focus}:not(:where([data-faye-ui-focus-source], .faye-ui-rating-option input, .faye-ui-slider-thumb input))`,
    `:where(${scope}) :where(.faye-ui-rating-option, .faye-ui-slider-thumb):has(input:${focus}:not([data-faye-ui-focus-source]))`,
].join(',\n ');
const focusRules=` /* After hydration the provider selects one visible target, including virtual options. */
 [data-faye-ui-focus-source]:focus:not([data-faye-ui-focus-ring]){outline:none}
 ${fallbackTarget(unmanaged,'focus-visible')},
 ${fallbackTarget(unmanaged + ':is([data-faye-ui-focus=always],[data-faye-ui-early-input=keyboard])','focus')},
 [data-faye-ui-focus-ring]{${outline}}
 @media (prefers-contrast:more), (forced-colors:active){
  ${fallbackTarget(unmanaged,'focus')}{${outline}}
 }
 /* Browsers match text inputs with :focus-visible after a pointer click before hydration. */
 @media not (prefers-contrast:more){
  @media not (forced-colors:active){
   :root[data-faye-ui-early-input=pointer]:not([data-faye-ui-focus=always]) :is(.faye-ui-root *,[data-faye-ui-theme] *):focus-visible,
   :root[data-faye-ui-early-input=pointer]:not([data-faye-ui-focus=always]) :is(.faye-ui-rating-option,.faye-ui-slider-thumb):has(input:focus-visible){outline:none!important}
  }
 }
 /* A solid fill already has a contrast-paired foreground. Reuse it for the inset line. */
 :where(.faye-ui-button-root[data-variant=solid], [role=checkbox][aria-checked=true], [role=checkbox][aria-checked=mixed], [role=radio][aria-checked=true], [role=switch][aria-checked=true]){--_faye-ui-cue-ink:currentColor}
 @media(forced-colors:active){
  :where(.faye-ui-button-root[data-variant=solid], [role=switch][aria-checked=true]){--_faye-ui-cue-ink:HighlightText}
 }
`;
const focusAsset=`/* Generated focus presentation. */\n@layer faye-ui.local{\n${focusRules}}\n`;
const accessibility=`/* Generated preference policy. Import independently of any brand asset. */
@layer faye-ui.local{
${focusRules} @media(prefers-reduced-motion:reduce){:root,[data-faye-ui-theme]{${reduced}}}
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
const outputs={'packages/provider/src/_focus.css':focusAsset,'packages/tokens/src/theme.css':css,'packages/tokens/src/layers.css':layers+'\n','packages/tokens/src/accessibility.css':accessibility};
for(const [path,content] of Object.entries(outputs)){
 if(process.argv.includes('--check')){if(await fs.readFile(new URL(path,root),'utf8')!==content)throw Error(`Stale generated token asset: ${path}`);}
 else await fs.writeFile(new URL(path,root),content);
}
console.log(`Generated/checked ${Object.keys(specs).length} token values across complete default scopes and preference policies.`);
