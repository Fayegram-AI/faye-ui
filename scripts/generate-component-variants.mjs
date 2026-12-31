/** Compile shared variants and state indicators into each component's own CSS file.
 * Parts without a recipe can inherit styles or be customized through their descriptors.
 */
import fs from 'node:fs/promises';import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),outputs=new Map();
const token=name=>`var(--faye-ui-${name.replaceAll('.','-')})`;
const text=tone=>token(tone==='neutral'?'color.text':`color.${tone}-text`);
const fill=tone=>token(tone==='neutral'?'color.neutral':`color.${tone}`);
const on=tone=>token(tone==='neutral'?'color.on-neutral':`color.on-${tone}`);
const soft=tone=>token(tone==='neutral'?'color.subtle':`color.${tone}-soft`);
const rule=(selector,declarations)=>`${selector}{${Object.entries(declarations).map(([k,v])=>`${k}:${v}`).join(';')}}`;
const add=(file,selector,declarations)=>{const rules=outputs.get(file)??[];rules.push(rule(selector,declarations));outputs.set(file,rules);};
const selector=(name,part,axis,value)=>`.faye-ui-${name}-${part}[data-${axis}=${value}]`;
const font=size=>token(`font.size-${size==='sm'?'xs':size==='lg'?'md':'sm'}`);
const navigationParts={'accordion':['trigger'],'collapsible':['trigger'],'tabs':['tab'],'toolbar':['button','link','input'],'navigation-menu':['trigger','link']};
for(const size of ['sm','md','lg']){
 const height=token(`control.${size}`),spacing=token(`space.${size==='sm'?'2':size==='lg'?'4':'3'}`);
 for(const [name,parts] of Object.entries({'select':['trigger','item'],'combobox':['input-group','input','item'],'autocomplete':['input-group','input','item'],'number-field':['input','increment','decrement']}))for(const part of parts)add(`controls/${name}`,selector(name,part,'size',size),{[part==='input'&&name!=='number-field'?'--faye-ui-field-height':name==='number-field'?'block-size':'min-block-size']:part==='item'?token(`control.${size==='lg'?'md':'sm'}`):name==='number-field'?`calc(${height} - 2 * var(--faye-ui-border-width))`:height,...(part==='input-group'?{'--faye-ui-field-height':height}:{}),'font-size':token(`font.size-${size==='sm'?'sm':'md'}`)});
 for(const name of ['checkbox','radio'])add(`controls/${name}`,selector(name,'root','size',size),{'inline-size':size==='sm'?`calc(${token('control.indicator')} - 2px)`:size==='lg'?`calc(${token('control.indicator')} + 4px)`:token('control.indicator'),'block-size':size==='sm'?`calc(${token('control.indicator')} - 2px)`:size==='lg'?`calc(${token('control.indicator')} + 4px)`:token('control.indicator')});
 for(const [name,part] of [['field','label'],['fieldset','legend']])add(`controls/${name}`,selector(name,part,'size',size),{'font-size':font(size)});
 add('controls/slider',selector('slider','control','size',size),{'block-size':height});
 add('controls/slider',`.faye-ui-slider-root[data-orientation=vertical] ${selector('slider','control','size',size)}`,{'block-size':'auto'});
 for(const name of ['progress','meter'])add(`feedback/${name}`,selector(name,'track','size',size),{'block-size':size==='sm'?`calc(${token('size.progress')} / 2)`:size==='lg'?`calc(${token('size.progress')} * 2)`:token('size.progress')});
 for(const [name,parts] of Object.entries(navigationParts))for(const part of parts)add(`navigation/${name}`,selector(name,part,'size',size),{'min-block-size':name==='toolbar'?`calc(${height} - 2 * var(--faye-ui-border-width))`:height,'font-size':token(`font.size-${size==='sm'?'sm':'md'}`),'padding-inline':token(`space.${size==='lg'?'3':'2'}`),'gap':size==='sm'?token('space.1'):size==='lg'?token('space.2'):`calc(${token('space.1')} + ${token('space.half')})`});
 add('navigation/accordion',selector('accordion','trigger','size',size),{'padding-block':`max(${token('space.1')},calc((${height} - 1lh)/2))`});
 add('navigation/accordion',selector('accordion','panel','size',size)+'>.faye-ui-accordion-content',{'padding-inline':token(`space.${size==='lg'?'3':'2'}`)});
 add('navigation/toolbar',selector('toolbar','root','size',size),{'--faye-ui-toolbar-size':height,'min-block-size':height});
 add('feedback/toast',selector('toast','root','size',size),{'--faye-ui-toast-padding-inline':spacing,'--faye-ui-toast-padding-block':size==='sm'?token('space.1'):size==='lg'?token('space.2'):`calc(${token('space.1')} + ${token('space.half')})`,'--faye-ui-toast-control':size==='sm'?token('control.xs'):size==='lg'?token('control.md'):token('control.sm'),'--faye-ui-toast-min':size==='sm'?'40px':size==='lg'?'56px':'48px','font-size':font(size)});
 for(const name of ['menu','popover','preview-card','tooltip']){
  const width=name==='tooltip'?token(`overlay.${size==='sm'?'popover':size==='lg'?'width-sm':'tooltip'}`):token(`overlay.width-${size}`);
  add(`overlays/${name}`,selector(name,'popup','size',size),{'--faye-ui-popup-limit':`min(${width},var(--available-width,100vw),calc(100vw - 2 * ${token('overlay.gutter')}))`,'font-size':font(size)});
 }
 for(const part of ['item','checkbox-item','radio-item','submenu-trigger'])add('overlays/menu',selector('menu',part,'size',size),{'min-block-size':token(`control.${size==='lg'?'md':'sm'}`),'padding-inline':spacing,'font-size':font(size)});
 add('overlays/menu',selector('menu','group-label','size',size),{'padding-inline':spacing});
 add('overlays/context-menu',selector('context-menu','trigger','size',size),{'min-block-size':height});
 const bar=size==='sm'?'6px':size==='lg'?'12px':'9px';
 add('display/scroll-area',selector('scroll-area','scrollbar','size',size),{'--_scrollbar-base-size':bar});
}
for(const tone of ['neutral','accent','danger']){
 for(const name of ['checkbox','radio','switch']){
  add(`controls/${name}`,selector(name,'root','tone',tone)+':is([data-checked],[data-indeterminate])',{'background':fill(tone),'border-color':text(tone),color:on(tone)});
  if(name==='switch')add(`controls/${name}`,selector(name,'root','tone',tone)+' .faye-ui-switch-thumb[data-checked]',{background:on(tone)});
 }
 for(const [name,part] of [['field','label'],['fieldset','legend']])add(`controls/${name}`,selector(name,part,'tone',tone),{color:text(tone)});
 for(const [name,part] of [['select','trigger'],['combobox','input-group'],['number-field','group']]) {
  const base=selector(name,part,'tone',tone),color=tone==='neutral'?token('color.border-strong'):text(tone);
  if(name==='number-field')add(`controls/${name}`,base,{'border-color':color});
  else {
   add(`controls/${name}`,base+':not([data-variant=plain],[data-variant=filled])',{'border-color':color});
   add(`controls/${name}`,base+':is([data-variant=plain],[data-variant=filled])',{'border-block-end-color':color});
  }
 }
 for(const name of ['select','combobox'])add(`controls/${name}`,selector(name,'item','tone',tone)+'[data-selected]',{color:text(tone)});
 for(const name of ['slider']){add(`controls/${name}`,selector(name,'indicator','tone',tone),{background:text(tone)});add(`controls/${name}`,selector(name,'thumb','tone',tone),{'border-color':`var(--_slider-thumb-border,${text(tone)})`});}
 for(const name of ['progress','meter'])add(`feedback/${name}`,selector(name,'indicator','tone',tone),{background:text(tone)});
 add('display/avatar',selector('avatar','root','tone',tone),{background:soft(tone),color:text(tone)});
 add('display/scroll-area',selector('scroll-area','thumb','tone',tone),{'--faye-ui-scroll-thumb':tone==='neutral'?token('color.border-strong'):text(tone)});
 for(const [name,parts] of Object.entries({'accordion':['trigger'],'collapsible':['trigger'],'toolbar':['button','link'],'navigation-menu':['trigger','link']}))for(const part of parts)add(`navigation/${name}`,selector(name,part,'tone',tone),{color:text(tone)});
 add('navigation/tabs',selector('tabs','tab','tone',tone)+'[data-active]',{color:text(tone),'--faye-ui-tab-surface':soft(tone)});add('navigation/tabs',selector('tabs','indicator','tone',tone),{background:text(tone)});
 for(const name of ['dialog','alert-dialog','popover'])add(`overlays/${name}`,selector(name,'title','tone',tone),{color:text(tone)});
 for(const name of ['preview-card','tooltip'])add(`overlays/${name}`,selector(name,'popup','tone',tone),{color:text(tone),background:tone==='neutral'?token('color.raised'):soft(tone),'--faye-ui-arrow-background':tone==='neutral'?token('color.raised'):soft(tone)});
 for(const part of ['item','checkbox-item','radio-item','submenu-trigger'])add('overlays/menu',selector('menu',part,'tone',tone),{color:text(tone)});
 add('overlays/context-menu',selector('context-menu','trigger','tone',tone),{color:text(tone)});
}
for(const tone of ['neutral','accent','secondary','info','success','warning','danger'])add('feedback/toast',selector('toast','root','tone',tone),{'--faye-ui-toast-status-color':tone==='neutral'?token('color.info-text'):text(tone),background:token('color.raised'),'border-color':token('color.border'),color:token('color.text')});
// Switch dimensions scale together; the thumb's travel equation consumes these variables.
for(const [size,scale] of [['sm','.875'],['md','1'],['lg','1.25']]) {
 add('controls/switch',selector('switch','root','size',size),{'inline-size':`calc(${token('size.switch-width')} * ${scale})`,'block-size':`calc(${token('size.switch-height')} * ${scale})`,'min-block-size':`calc(${token('size.switch-thumb')} * ${scale} + 2 * (${token('space.half')} + ${token('border.width')}))`});
 add('controls/switch',selector('switch','root','size',size)+' .faye-ui-switch-thumb',{'inline-size':`calc(${token('size.switch-thumb')} * ${scale})`,'block-size':`calc(${token('size.switch-thumb')} * ${scale})`});
 add('controls/switch',selector('switch','root','size',size)+' .faye-ui-switch-thumb[data-checked]',{transform:`translateX(calc(var(--faye-ui-direction-sign,1) * ((${token('size.switch-width')} - ${token('size.switch-thumb')}) * ${scale} - 2 * (${token('space.half')} + ${token('border.width')}))))`});
}
// Empty Arrow parts have usable default artwork; children/render remain available for custom artwork.
// A transformed scroll container clips its absolutely positioned arrow. Arrow compositions fade
// without a transform, retaining the Positioner as containing block and the popup's native scrolling.
for(const name of ['popover','preview-card','tooltip','menu','autocomplete','combobox','select','navigation-menu']) {
 const file=`${name==='navigation-menu'?'navigation':['autocomplete','combobox','select'].includes(name)?'controls':'overlays'}/${name}`,arrow=`.faye-ui-${name}-arrow`;
 add(file,`.faye-ui-${name}-popup`,{'--faye-ui-arrow-background':token('color.raised')});
 add(file,`.faye-ui-${name}-popup:has(${arrow})`,{transform:'none'});
 add(file,arrow,{'inline-size':'12px','block-size':'6px','pointer-events':'none',fill:`var(--faye-ui-arrow-background,${token('color.raised')})`});
 add(file,`${arrow}:empty`,{overflow:'hidden'});
 add(file,`${arrow}:empty::before`,{content:'""',position:'absolute',left:'2px',top:'-4px','box-sizing':'border-box',width:'8px',height:'8px',transform:'rotate(45deg)',background:`var(--faye-ui-arrow-background,${token('color.raised')})`,'border-right':`${token('border.width')} solid ${token('color.border')}`,'border-bottom':`${token('border.width')} solid ${token('color.border')}`});
 add(file,`${arrow}[data-side=top]`,{bottom:'-5px'});
 add(file,`${arrow}[data-side=bottom]`,{top:'-5px',transform:'rotate(180deg)'});
 // Logical insets use computed direction, without compiler approximations based on language.
 add(file,`${arrow}[data-side=left]`,{right:'-8px',transform:'rotate(-90deg)'});
 add(file,`${arrow}[data-side=right]`,{left:'-8px',transform:'rotate(90deg)'});
 add(file,`${arrow}[data-side=inline-start]`,{'inset-inline-end':'-8px',transform:'rotate(calc(-90deg * var(--faye-ui-direction-sign,1)))'});
 add(file,`${arrow}[data-side=inline-end]`,{'inset-inline-start':'-8px',transform:'rotate(calc(90deg * var(--faye-ui-direction-sign,1)))'});
}
// Floating selection separators share the same internal divider recipe.
for(const [file,name] of [['overlays/menu','menu'],['controls/autocomplete','autocomplete']])
 add(file,`.faye-ui-${name}-separator`,{'block-size':'1px',background:token('color.border'),margin:token('space.1'),'flex-shrink':'0'});
// Apply the class directly or through a component profile.
for(const name of ['select','combobox','autocomplete']) {
 const part=name==='select'?'trigger':'input-group',base=`.faye-ui-${name}-${part}.faye-ui-inline-control`;
 add(`controls/${name}`,base,{display:'inline-flex','vertical-align':'baseline','font-family':'inherit','font-size':'inherit','line-height':token('line.normal'),'inline-size':name==='select'?'auto':'max-content','max-inline-size':'100%','min-block-size':'24px',...(name==='select'?{}:{'--faye-ui-field-height':'24px'})});
 add(`controls/${name}`,`${base}[data-size=lg]`,{'min-block-size':'28px',...(name==='select'?{}:{'--faye-ui-field-height':'28px'})});
 if(name==='select')add(`controls/${name}`,`${base} .faye-ui-select-icon`,{'block-size':token('size.icon-sm')});
 else {
  add(`controls/${name}`,`${base} .faye-ui-${name}-input`,{'inline-size':'var(--_inline-text-width,12ch)',flex:'1 1 var(--_inline-text-width,12ch)','font-family':'inherit','font-size':'inherit','line-height':'inherit'});
  add(`controls/${name}`,`${base} :is(.faye-ui-${name}-trigger,.faye-ui-${name}-clear)`,{'margin-block':`calc(-1 * ${token('border.width')})`});
 }
}
// Pointer sizing is a floor, not a replacement for a larger theme size.
// Generate the same policy for default and explicit sizes, at the recipe's specificity.
function touchHeightRules(name,parts,height,properties=['min-block-size']) {
 return [undefined,'sm','md','lg'].flatMap(size=>parts.map(part=>rule(
  `.faye-ui-${name}-${part}${size?`[data-size=${size}]`:''}`,
  Object.fromEntries(properties.map(property=>[property,`max(44px,${height(part,size)})`]))
 ))).join('');
}
const controlHeight=(_part,size)=>token(`control.${size??'md'}`);
const itemHeight=(_part,size)=>token(`control.${size==='lg'?'md':'sm'}`);
const innerHeight=(_part,size)=>`calc(${controlHeight(_part,size)} - 2 * ${token('border.width')})`;
function pickerCoarseRules(name) {
 const root=`.faye-ui-${name}-${name==='select'?'trigger':'input-group'}`;
 const roots=[root,`${root}[data-size]`,`${root}.faye-ui-inline-control`,`${root}.faye-ui-inline-control[data-size]`].join(',');
 const inlineRoots=[`${root}.faye-ui-inline-control`,`${root}.faye-ui-inline-control[data-size]`].join(',');
 let rules=touchHeightRules(name,[name==='select'?'trigger':'input-group'],controlHeight,name==='select'?['min-block-size']:['min-block-size','--faye-ui-field-height']);
 rules+=touchHeightRules(name,['item'],itemHeight);
 // Inline presentation deliberately has its own compact frame; theme control sizes do not replace it.
 rules+=`${inlineRoots}{min-block-size:44px${name==='select'?'':';--faye-ui-field-height:44px'}}${roots}{font-size:${token('font.size-touch')}}`;
 if(name==='select')return rules;
 const inputs=`.faye-ui-${name}-input,.faye-ui-${name}-input[data-size]`;
 const actions=`:is(.faye-ui-${name}-trigger,.faye-ui-${name}-clear)`;
 rules+=touchHeightRules(name,['input'],controlHeight,['--faye-ui-field-height']);
 rules+=`${inputs}{font-size:${token('font.size-touch')}}`;
 // Hit boxes straddle the border and stretch with the field, retaining a 44px minimum.
 rules+=`${root} ${actions},${root}.faye-ui-inline-control ${actions}{flex-basis:44px;min-inline-size:44px;min-block-size:44px;margin-block:calc(-1 * ${token('border.width')})}`;
 // Moving the final hit box to the outer edge preserves the 13px chevron inset.
 rules+=`${root}>${actions}:last-child{margin-inline-end:calc(-1 * (${token('space.2')} + 2 * ${token('border.width')}))}`;
 return rules;
}
function coarseRules(file) {
 const [family,name]=file.split('/');
 if(family==='navigation'&&navigationParts[name]) {
  const parts=navigationParts[name];
  const height=name==='toolbar'?(_part,size)=>size?innerHeight(_part,size):`calc(var(--faye-ui-toolbar-size,${token('control.md')}) - 2 * ${token('border.width')})`:controlHeight;
  return touchHeightRules(name,parts,height)+rule(parts.map(part=>`.faye-ui-${name}-${part}`).join(','),{'min-inline-size':'44px'});
 }
 if(['select','combobox','autocomplete'].includes(name))return pickerCoarseRules(name);
 if(file==='controls/number-field')return touchHeightRules(name,['input','increment','decrement'],innerHeight,['block-size'])+'.faye-ui-number-field-input[data-size],.faye-ui-number-field-input,.faye-ui-number-field-increment[data-size],.faye-ui-number-field-increment,.faye-ui-number-field-decrement[data-size],.faye-ui-number-field-decrement{font-size:var(--faye-ui-font-size-touch)}.faye-ui-number-field-increment,.faye-ui-number-field-decrement{min-inline-size:44px}';
 if(file==='overlays/menu')return touchHeightRules(name,['item','checkbox-item','radio-item','submenu-trigger'],itemHeight);
 if(file==='feedback/toast')return '.faye-ui-toast-root,.faye-ui-toast-root[data-size]{--faye-ui-toast-padding-block:var(--faye-ui-space-half);--faye-ui-toast-min:52px}'+touchHeightRules(name,['root'],(_part,size)=>token(`control.${size==='sm'?'xs':size==='lg'?'md':'sm'}`),['--faye-ui-toast-control']);
 if(file==='controls/slider')return '.faye-ui-slider-root:not([data-orientation=vertical]) .faye-ui-slider-control{min-block-size:44px}.faye-ui-slider-root[data-orientation=vertical]{min-inline-size:44px}.faye-ui-slider-root[data-orientation=vertical]:has(.faye-ui-slider-mark-label){min-inline-size:calc(44px + var(--faye-ui-space-8))}';
 return '';
}
// Persistent selection is independent of hover, focus and momentary activation.
// Only explicit underline mode creates a mark. No mode changes the box model.
for (const [file, part] of [
    ['controls/button', 'button-root'],
    ['controls/toggle', 'toggle-root'],
    ['navigation/toolbar', 'toolbar-button'],
]) {
    const base = `.faye-ui-${part}`;
    const toggle = part === 'toggle-root';
    const state = toggle ? '[data-pressed]' : ':is([aria-pressed=true],[aria-pressed=mixed])';
    const button = part === 'button-root';
    const selected = `${base}${state}:not([data-pressed-indicator=underline],[data-pressed-indicator=none])`;
    // Toggle groups sit on a subtle surface. Use the paired accent colors so
    // the active choice remains distinguishable on both group and page surfaces.
    const surface = toggle ? fill('accent') : soft('accent');
    const foreground = toggle ? on('accent') : text('accent');
    add(file, selected, {
        'background-color': button ? 'var(--_s)' : surface,
        color: button ? 'var(--_t)' : foreground,
    });
    // A soft button already uses the soft surface while idle.
    if (button) add(file, selected + '[data-variant=soft]', { 'background-color': 'var(--_bg)', color: 'var(--_fg)' });
    if (!toggle) add(file, selected + '[aria-pressed=mixed]', {
        'background-image': 'repeating-linear-gradient(135deg,transparent 0 4px,color-mix(in srgb,currentColor 12%,transparent) 4px 6px)',
    });
    outputs.get(file).push(`@media(forced-colors:active){${selected}{forced-color-adjust:none;background:Highlight;color:HighlightText}}`);
    // Use the theme's stroke scale for the optional line and its clearance
    // from the edge. It remains outside normal flow at every control size.
    add(file, `${base}[data-pressed-indicator=underline]${state}::after`, {
        content: '""', position: 'absolute', 'inset-inline': '22%',
        'inset-block-end': token('border.width'),
        'border-block-end': `${token('border.width-strong')} solid`, 'pointer-events': 'none',
    });
    if (!toggle) add(file, `${base}[data-pressed-indicator=underline][aria-pressed=mixed]::after`, {'border-block-end-style': 'dashed'});
}
// Reserve one shared indicator column after size recipes so checked/radio labels cannot overlap artwork.
add('overlays/menu','.faye-ui-menu-popup:has(.faye-ui-menu-checkbox-item,.faye-ui-menu-radio-item) :is(.faye-ui-menu-item,.faye-ui-menu-checkbox-item,.faye-ui-menu-radio-item,.faye-ui-menu-submenu-trigger,.faye-ui-menu-group-label)',{'padding-inline-start':`calc(${token('space.2')} + 1rem + ${token('space.2')})`});
const marker='/* Generated size/tone recipes. Edit scripts/generate-component-variants.mjs. */';
let rules=0;
for(const [file,items] of outputs){const target=path.join(root,'packages',file.split('/')[0],'src',file.split('/')[1]+'.css');let text;try{text=await fs.readFile(target,'utf8');}catch(error){if(error.code!=='ENOENT')throw error;text='';}
 const prefix=text.split(marker)[0].trimEnd();
 const coarse = coarseRules(file);
 const result=(prefix?prefix+'\n\n':'')+marker+'\n@layer faye-ui.variants{\n'+items.join('\n')+(coarse?'\n@media(pointer:coarse){'+coarse+'}':'')+'\n}\n';
 if(process.argv.includes('--check')){if(text!==result)throw Error(`Stale component variant CSS: ${file}`);}else await fs.writeFile(target,result);rules+=items.length;
}
console.log(`Generated/checked ${rules} isolated variant rules across ${outputs.size} component stylesheets.`);
