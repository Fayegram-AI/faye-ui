/** Compile the shared size/tone recipes into the component's own CSS file.
 * Parts without a recipe can inherit styles or be customized through their descriptors.
 */
import fs from 'node:fs/promises';import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),outputs=new Map();
const token=name=>`var(--faye-${name.replaceAll('.','-')})`;
const text=tone=>token(tone==='neutral'?'color.text':`color.${tone}-text`);
const fill=tone=>token(tone==='neutral'?'color.neutral':`color.${tone}`);
const on=tone=>token(tone==='neutral'?'color.on-neutral':`color.on-${tone}`);
const soft=tone=>token(tone==='neutral'?'color.subtle':`color.${tone}-soft`);
const add=(file,selector,declarations)=>{const rules=outputs.get(file)??[];rules.push(`${selector}{${Object.entries(declarations).map(([k,v])=>`${k}:${v}`).join(';')}}`);outputs.set(file,rules);};
const selector=(name,part,axis,value)=>`.faye-${name}-${part}[data-${axis}=${value}]`;
const font=size=>token(`font.size-${size==='sm'?'xs':size==='lg'?'md':'sm'}`);
for(const size of ['sm','md','lg']){
 const height=token(`control.${size}`),spacing=token(`space.${size==='sm'?'2':size==='lg'?'4':'3'}`);
 for(const [name,parts] of Object.entries({'select':['trigger','item'],'combobox':['input-group','input','item'],'autocomplete':['input-group','input','item'],'number-field':['input','increment','decrement']}))for(const part of parts)add(`controls/${name}`,selector(name,part,'size',size),{[part==='input'&&name!=='number-field'?'--faye-field-height':name==='number-field'?'block-size':'min-block-size']:part==='item'?token(`control.${size==='lg'?'md':'sm'}`):name==='number-field'?`calc(${height} - 2 * var(--faye-border-width))`:height,...(part==='input-group'?{'--faye-field-height':height}:{}),'font-size':token(`font.size-${size==='sm'?'sm':'md'}`)});
 for(const name of ['checkbox','radio'])add(`controls/${name}`,selector(name,'root','size',size),{'inline-size':size==='sm'?`calc(${token('control.indicator')} - 2px)`:size==='lg'?`calc(${token('control.indicator')} + 4px)`:token('control.indicator'),'block-size':size==='sm'?`calc(${token('control.indicator')} - 2px)`:size==='lg'?`calc(${token('control.indicator')} + 4px)`:token('control.indicator')});
 for(const [name,part] of [['field','label'],['fieldset','legend']])add(`controls/${name}`,selector(name,part,'size',size),{'font-size':font(size)});
 add('controls/slider',selector('slider','control','size',size),{'block-size':height});
 add('controls/slider',`.faye-slider-root[data-orientation=vertical] ${selector('slider','control','size',size)}`,{'block-size':'100%'});
 for(const name of ['progress','meter'])add(`feedback/${name}`,selector(name,'track','size',size),{'block-size':size==='sm'?`calc(${token('size.progress')} / 2)`:size==='lg'?`calc(${token('size.progress')} * 2)`:token('size.progress')});
 for(const [name,parts] of Object.entries({'accordion':['trigger'],'collapsible':['trigger'],'tabs':['tab'],'toolbar':['button','link','input'],'navigation-menu':['trigger','link']}))for(const part of parts)add(`navigation/${name}`,selector(name,part,'size',size),{'min-block-size':name==='toolbar'?`calc(${height} - 2 * var(--faye-border-width))`:height,'font-size':token(`font.size-${size==='sm'?'sm':'md'}`),'padding-inline':token(`space.${size==='lg'?'3':'2'}`),'gap':size==='sm'?token('space.1'):size==='lg'?token('space.2'):`calc(${token('space.1')} + ${token('space.half')})`});
 add('navigation/accordion',selector('accordion','trigger','size',size),{'padding-block':`max(${token('space.1')},calc((${height} - 1lh)/2))`});
 add('navigation/accordion',selector('accordion','panel','size',size)+'>.faye-accordion-content',{'padding-inline':token(`space.${size==='lg'?'3':'2'}`)});
 add('navigation/toolbar',selector('toolbar','root','size',size),{'--faye-toolbar-size':height,'min-block-size':height});
 add('feedback/toast',selector('toast','root','size',size),{padding:spacing,'font-size':font(size)});
 for(const name of ['menu','popover','preview-card','tooltip']){
  const width=name==='tooltip'?token(`overlay.${size==='sm'?'popover':size==='lg'?'width-sm':'tooltip'}`):token(`overlay.width-${size}`);
  add(`overlays/${name}`,selector(name,'popup','size',size),{'--faye-popup-limit':`min(${width},var(--available-width,100vw),calc(100vw - 2 * ${token('overlay.gutter')}))`,'font-size':font(size)});
 }
 for(const part of ['item','checkbox-item','radio-item','submenu-trigger'])add('overlays/menu',selector('menu',part,'size',size),{'min-block-size':token(`control.${size==='lg'?'md':'sm'}`),'padding-inline':spacing,'font-size':font(size)});
 add('overlays/menu',selector('menu','group-label','size',size),{'padding-inline':spacing});
 add('overlays/context-menu',selector('context-menu','trigger','size',size),{'min-block-size':height});
 const bar=size==='sm'?'6px':size==='lg'?'12px':'9px';
 add('display/scroll-area',selector('scroll-area','scrollbar','size',size),{'inline-size':bar});
 add('display/scroll-area',selector('scroll-area','scrollbar','size',size)+'[data-orientation=horizontal]',{'inline-size':'auto','block-size':bar});
}
for(const tone of ['neutral','accent','danger']){
 for(const name of ['checkbox','radio','switch']){
  add(`controls/${name}`,selector(name,'root','tone',tone)+':is([data-checked],[data-indeterminate])',{'background':fill(tone),'border-color':text(tone),color:on(tone)});
  if(name==='switch')add(`controls/${name}`,selector(name,'root','tone',tone)+' .faye-switch-thumb[data-checked]',{background:on(tone)});
 }
 for(const [name,part] of [['field','label'],['fieldset','legend']])add(`controls/${name}`,selector(name,part,'tone',tone),{color:text(tone)});
 for(const [name,part] of [['select','trigger'],['combobox','input-group'],['number-field','group']])add(`controls/${name}`,selector(name,part,'tone',tone),{'border-color':tone==='neutral'?token('color.border-strong'):text(tone)});
 for(const name of ['select','combobox'])add(`controls/${name}`,selector(name,'item','tone',tone)+'[data-selected]',{color:text(tone)});
 for(const name of ['slider']){add(`controls/${name}`,selector(name,'indicator','tone',tone),{background:text(tone)});add(`controls/${name}`,selector(name,'thumb','tone',tone),{'border-color':text(tone)});}
 for(const name of ['progress','meter'])add(`feedback/${name}`,selector(name,'indicator','tone',tone),{background:text(tone)});
 add('display/avatar',selector('avatar','root','tone',tone),{background:soft(tone),color:text(tone)});
 add('display/scroll-area',selector('scroll-area','thumb','tone',tone),{background:tone==='neutral'?token('color.border-strong'):text(tone)});
 for(const [name,parts] of Object.entries({'accordion':['trigger'],'collapsible':['trigger'],'toolbar':['button','link'],'navigation-menu':['trigger','link']}))for(const part of parts)add(`navigation/${name}`,selector(name,part,'tone',tone),{color:text(tone)});
 add('navigation/tabs',selector('tabs','tab','tone',tone)+'[data-active]',{color:text(tone),'--faye-tab-color':text(tone),'border-block-end-color':text(tone)});add('navigation/tabs',selector('tabs','indicator','tone',tone),{background:text(tone)});
 for(const name of ['dialog','alert-dialog','popover'])add(`overlays/${name}`,selector(name,'title','tone',tone),{color:text(tone)});
 for(const name of ['preview-card','tooltip'])add(`overlays/${name}`,selector(name,'popup','tone',tone),{color:text(tone),background:tone==='neutral'?token('color.raised'):soft(tone)});
 for(const part of ['item','checkbox-item','radio-item','submenu-trigger'])add('overlays/menu',selector('menu',part,'tone',tone),{color:text(tone)});
 add('overlays/context-menu',selector('context-menu','trigger','tone',tone),{color:text(tone)});
}
for(const tone of ['neutral','accent','secondary','info','success','warning','danger'])add('feedback/toast',selector('toast','root','tone',tone),{background:tone==='neutral'?token('color.raised'):soft(tone),'border-color':tone==='neutral'?token('color.border'):text(tone),color:text(tone)});
// Switch dimensions scale together; the thumb's travel equation consumes these variables.
for(const [size,scale] of [['sm','.875'],['md','1'],['lg','1.25']]) {
 add('controls/switch',selector('switch','root','size',size),{'inline-size':`calc(${token('size.switch-width')} * ${scale})`,'block-size':`calc(${token('size.switch-height')} * ${scale})`,'min-block-size':`calc(${token('size.switch-thumb')} * ${scale} + 2 * (${token('space.half')} + ${token('border.width')}))`});
 add('controls/switch',selector('switch','root','size',size)+' .faye-switch-thumb',{'inline-size':`calc(${token('size.switch-thumb')} * ${scale})`,'block-size':`calc(${token('size.switch-thumb')} * ${scale})`});
 add('controls/switch',selector('switch','root','size',size)+' .faye-switch-thumb[data-checked]',{transform:`translateX(calc(var(--faye-direction-sign,1) * ((${token('size.switch-width')} - ${token('size.switch-thumb')}) * ${scale} - 2 * (${token('space.half')} + ${token('border.width')}))))`});
}
// Apply the class directly or through a component profile.
for(const name of ['select','combobox','autocomplete']) {
 const part=name==='select'?'trigger':'input-group',base=`.faye-${name}-${part}.faye-inline-control`;
 add(`controls/${name}`,base,{display:'inline-flex','vertical-align':'baseline','font-family':'inherit','font-size':'inherit','line-height':token('line.normal'),'inline-size':name==='select'?'auto':'max-content','max-inline-size':'100%','min-block-size':'24px',...(name==='select'?{}:{'--faye-field-height':'24px'})});
 add(`controls/${name}`,`${base}[data-size=lg]`,{'min-block-size':'28px',...(name==='select'?{}:{'--faye-field-height':'28px'})});
 if(name==='select')add(`controls/${name}`,`${base} .faye-select-icon`,{'block-size':token('size.icon-sm')});
 else {
  add(`controls/${name}`,`${base} .faye-${name}-input`,{'inline-size':'var(--_inline-text-width,12ch)',flex:'1 1 var(--_inline-text-width,12ch)','font-family':'inherit','font-size':'inherit','line-height':'inherit'});
  add(`controls/${name}`,`${base} :is(.faye-${name}-trigger,.faye-${name}-clear)`,{'margin-block':`calc(-1 * ${token('border.width')})`});
 }
}
function pickerCoarseRules(name) {
 const root=`.faye-${name}-${name==='select'?'trigger':'input-group'}`;
 const roots=[root,`${root}[data-size]`,`${root}.faye-inline-control`,`${root}.faye-inline-control[data-size]`].join(',');
 const items=`.faye-${name}-item,.faye-${name}-item[data-size]`;
 let rules=`${roots},${items}{min-block-size:44px}${roots}{font-size:${token('font.size-touch')}}`;
 if(name==='select')return rules;
 const inputs=`.faye-${name}-input,.faye-${name}-input[data-size]`;
 const actions=`:is(.faye-${name}-trigger,.faye-${name}-clear)`;
 rules+=`${roots},${inputs}{--faye-field-height:44px}${inputs}{font-size:${token('font.size-touch')}}`;
 // The hit boxes straddle the one-pixel border; their margins keep the field at 44px.
 rules+=`${root} ${actions},${root}.faye-inline-control ${actions}{flex-basis:44px;min-inline-size:44px;min-block-size:44px;margin-block:calc(-1 * ${token('border.width')})}`;
 // Moving the final hit box to the outer edge preserves the 13px chevron inset.
 rules+=`${root}>${actions}:last-child{margin-inline-end:calc(-1 * (${token('space.2')} + 2 * ${token('border.width')}))}`;
 return rules;
}
// Reserve one shared indicator column after size recipes so checked/radio labels cannot overlap artwork.
add('overlays/menu','.faye-menu-popup:has(.faye-menu-checkbox-item,.faye-menu-radio-item) :is(.faye-menu-item,.faye-menu-checkbox-item,.faye-menu-radio-item,.faye-menu-submenu-trigger,.faye-menu-group-label)',{'padding-inline-start':`calc(${token('space.2')} + 1rem + ${token('space.2')})`});
const marker='/* Generated size/tone recipes. Edit scripts/generate-component-variants.mjs. */';
let rules=0;
for(const [file,items] of outputs){const target=path.join(root,'packages',file.split('/')[0],'src',file.split('/')[1]+'.css');let text;try{text=await fs.readFile(target,'utf8');}catch(error){if(error.code!=='ENOENT')throw error;text='';}
 const prefix=text.split(marker)[0].trimEnd();
 const navigationParts={'navigation/toolbar':['button','link','input'],'navigation/tabs':['tab'],'navigation/accordion':['trigger'],'navigation/collapsible':['trigger'],'navigation/navigation-menu':['trigger','link']};
 const coarse = navigationParts[file] ? navigationParts[file].flatMap(part=>[`.faye-${file.split('/')[1]}-${part}[data-size]`,`.faye-${file.split('/')[1]}-${part}`]).join(',')+'{min-block-size:44px;min-inline-size:44px}' : file==='controls/number-field' ? '.faye-number-field-input[data-size],.faye-number-field-input,.faye-number-field-increment[data-size],.faye-number-field-increment,.faye-number-field-decrement[data-size],.faye-number-field-decrement{block-size:44px;font-size:var(--faye-font-size-touch)}.faye-number-field-increment,.faye-number-field-decrement{min-inline-size:44px}' : file==='overlays/menu' ? '.faye-menu-popup :is(.faye-menu-item,.faye-menu-checkbox-item,.faye-menu-radio-item,.faye-menu-submenu-trigger){min-block-size:44px}' : ['controls/select','controls/combobox','controls/autocomplete'].includes(file) ? pickerCoarseRules(file.split('/')[1]) : '';
 const result=(prefix?prefix+'\n\n':'')+marker+'\n@layer faye.variants{\n'+items.join('\n')+(coarse?'\n@media(pointer:coarse){'+coarse+'}':'')+'\n}\n';
 if(process.argv.includes('--check')){if(text!==result)throw Error(`Stale component variant CSS: ${file}`);}else await fs.writeFile(target,result);rules+=items.length;
}
console.log(`Generated/checked ${rules} isolated variant rules across ${outputs.size} component stylesheets.`);
