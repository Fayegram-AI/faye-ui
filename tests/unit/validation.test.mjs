import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { ContractError, validateDescriptor } from '@fayegram-ai/faye-ui/contracts';
import { defineTheme } from '@fayegram-ai/faye-ui/theme';
import { compileSheet, extendSheet } from '@fayegram-ai/faye-ui/styles';
import { defineExtension, extendContract } from '@fayegram-ai/faye-ui/extensions';
import { mergeConfiguredProps, mergeComponentSettings } from '@fayegram-ai/faye-ui/provider/configuration';
import { themeBootstrap } from '@fayegram-ai/faye-ui/integrations/bootstrap';
import { createPreferenceStore } from '@fayegram-ai/faye-ui/provider/preferences';
import { createStyleCollector } from '@fayegram-ai/faye-ui/runtime-styles/registry';

const descriptor = {schemaVersion:1,name:'button',parts:['root'],variants:{size:['sm','md']}};
const sheet = {schemaVersion:1,id:'validation',component:'button',rules:[]};
const rule = {id:'color',part:'root',declarations:{color:'red'}};
const schema = {'color.text':{type:'color',description:'Text'}};
const theme = {schemaVersion:1,id:'test',tokens:{'color.text':{$type:'color',$value:'#111111'}}};
const extension = {schemaVersion:1,name:'demo',version:'1.0.0',contractVersion:1,components:[],styles:[]};
for(const value of [null,[],false,'']) {
 test(`sheet rejects non-object defaults ${JSON.stringify(value)}`,()=>assert.throws(()=>compileSheet({...sheet,defaults:value},descriptor),ContractError));
 test(`sheet rejects non-object condition ${JSON.stringify(value)}`,()=>assert.throws(()=>compileSheet({...sheet,rules:[{...rule,when:value}]},descriptor),ContractError));
 test(`theme rejects non-object axes ${JSON.stringify(value)}`,()=>assert.throws(()=>defineTheme({...theme,schemes:value},schema),ContractError));
 test(`descriptor rejects non-object variants ${JSON.stringify(value)}`,()=>assert.throws(()=>validateDescriptor({...descriptor,variants:value}),ContractError));
}
test('null root gives a contract error, not a property-access exception',()=>assert.throws(()=>compileSheet(null,descriptor),ContractError));
test('null rule gives a path-specific contract error',()=>assert.throws(()=>compileSheet({...sheet,rules:[null]},descriptor),ContractError));
test('inherited token names cannot resolve',()=>assert.throws(()=>compileSheet({...sheet,rules:[{...rule,declarations:{color:{token:'constructor'}}}]},descriptor),ContractError));
test('reserved component parts rejected',()=>assert.throws(()=>validateDescriptor({...descriptor,parts:['constructor']}),ContractError));
test('empty state rejected instead of omitted',()=>assert.throws(()=>compileSheet({...sheet,rules:[{...rule,state:''}]},descriptor),ContractError));
test('unknown patch properties rejected',()=>assert.throws(()=>extendSheet(sheet,{rulse:[]}),ContractError));
test('patch removal must be an array, not an iterable string',()=>assert.throws(()=>extendSheet(sheet,{removeRules:''}),ContractError));
test('duplicate patch removals fail explicitly',()=>assert.throws(()=>extendSheet({...sheet,rules:[rule]},{removeRules:['color','color']}),ContractError));
test('numeric CSS grid line properties stay unitless',()=>assert.match(compileSheet({...sheet,rules:[{...rule,declarations:{gridColumnStart:2,gridRowEnd:4}}]},descriptor).css,/grid-column-start:2;grid-row-end:4/));
test('unknown extension properties rejected',()=>assert.throws(()=>defineExtension({...extension,typo:true}),ContractError));
test('invalid extension token type rejected',()=>assert.throws(()=>defineExtension({...extension,tokens:{'demo.color':{type:'typo',description:'Bad'}}}),ContractError));
test('colliding CSS variable names across extensions rejected',()=>assert.throws(()=>extendContract({'demo.a-b':{type:'color',description:'A'}},{...extension,tokens:{'demo.a.b':{type:'color',description:'B'}}}),ContractError));
test('malformed theme description rejected',()=>assert.throws(()=>defineTheme({...theme,tokens:{'color.text':{...theme.tokens['color.text'],description:9}}},schema),ContractError));
test('stateful style default merges with object instance',()=>{const props=mergeConfiguredProps({style:s=>({color:s.open?'red':'blue',padding:1})},{style:{padding:2}});assert.equal(typeof props.style,'function');assert.deepEqual(props.style({open:true}),{color:'red',padding:2});});
test('two stateful styles merge and tolerate undefined',()=>{const props=mergeConfiguredProps({style:()=>({color:'red'})},{style:()=>undefined});assert.deepEqual(props.style({}),{color:'red'});});
test('custom Base UI cancellation stops configured change handlers',()=>{let calls=0;const props=mergeConfiguredProps({onOpenChange:()=>calls++},{onOpenChange:(_,details)=>{details.isCanceled=true;}});props.onOpenChange(false,{isCanceled:false});assert.equal(calls,0);});
test('cancellation inspects event details, not arbitrary selected values',()=>{let calls=0;const props=mergeConfiguredProps({onValueChange:()=>calls++},{onValueChange:()=>{}});props.onValueChange({defaultPrevented:true},{isCanceled:false});assert.equal(calls,1);});
test('null instance explicitly removes style defaults',()=>assert.equal(mergeConfiguredProps({style:{color:'red'}},{style:null}).style,null));
test('settings part names cannot poison object prototypes',()=>assert.throws(()=>mergeComponentSettings({},[{component:'button',parts:{constructor:{disabled:true}}}])));
for(const options of [{themeId:''},{density:''},{direction:''},{defaultPreference:''},{storageKey:9}])
 test(`bootstrap validates ${JSON.stringify(options)}`,()=>assert.throws(()=>themeBootstrap(options)));
test('bootstrap survives unavailable matchMedia',()=>{const attrs={};vm.runInNewContext(themeBootstrap(),{document:{documentElement:{setAttribute:(k,v)=>attrs[k]=v}},localStorage:{getItem:()=>null}});assert.equal(attrs['data-faye-ui-scheme'],'light');});
test('collector rejects non-string CSS',()=>assert.throws(()=>createStyleCollector().add({id:'a',css:42,order:0})));
test('collector uses locale-independent ID order',()=>{const c=createStyleCollector();for(const id of ['a.b','a-b','a1'])c.add({id,css:'',order:0});assert.deepEqual(c.entries().map(x=>x.id),['a-b','a.b','a1']);});
test('storage write is visible to preference subscribers',()=>{let saved=null,observed;const browser={matchMedia:()=>({matches:false,addEventListener(){},removeEventListener(){}}),localStorage:{getItem:()=>saved,setItem:(_,v)=>{saved=v}},addEventListener(){},removeEventListener(){}};const store=createPreferenceStore('light');const stop=store.connect(browser);store.subscribe(()=>{observed=saved;});store.setPreference('dark');assert.equal(observed,'dark');stop();});

import { mergeComponentProfiles } from '@fayegram-ai/faye-ui/provider/profiles';
import { profilePart } from '@fayegram-ai/faye-ui/core/profile';
const brand = {schemaVersion:1,id:'brand',component:'button',classes:{root:'brand-root',label:'brand-label'},defaults:{size:'sm'}};
const product = {schemaVersion:1,id:'product',component:'button',classes:{root:'product-root'},defaults:{tone:'accent'}};
test('profile composition preserves upstream classes and defaults',()=>{const first=mergeComponentProfiles({},[brand]);const merged=mergeComponentProfiles(first,[product]).button;assert.equal(merged.classes.root,'brand-root product-root');assert.equal(merged.classes.label,'brand-label');assert.deepEqual(merged.defaults,{size:'sm',tone:'accent'});assert.equal(first.button.classes.root,'brand-root');});
test('profile composition preserves multiple entries for one component',()=>assert.equal(mergeComponentProfiles({},[brand,product]).button.classes.root,'brand-root product-root'));
test('profile composition does not duplicate the same class',()=>assert.equal(mergeComponentProfiles({},[brand,brand]).button.classes.root,'brand-root'));
test('profile composition never freezes caller-owned inputs',()=>{const input=structuredClone(brand);mergeComponentProfiles({},[input]);assert.equal(Object.isFrozen(input.classes),false);});
test('profile primitives normalize into variant attributes',()=>assert.equal(profilePart({...brand,defaults:{emphasized:false}},'button').attributes['data-emphasized'],'false'));
test('malformed profiles are rejected before provider render',()=>assert.throws(()=>mergeComponentProfiles({},[{...brand,classes:null}]),ContractError));
test('extension composition does not freeze caller-owned contracts',()=>{const core={'color.text':{type:'color',description:'Text'}};extendContract(core);assert.equal(Object.isFrozen(core['color.text']),false);});
test('sheet patching does not freeze caller-owned rules',()=>{const input=structuredClone(rule);extendSheet(sheet,{rules:[input]});assert.equal(Object.isFrozen(input.declarations),false);});
import { paginationItems } from '@fayegram-ai/faye-ui/navigation/pagination-model';
import { alertDescriptor } from '@fayegram-ai/faye-ui/feedback/alert.descriptor';
import { chipDescriptor } from '@fayegram-ai/faye-ui/controls/chip.descriptor';
test('pagination rejects unsafe integers before an increment can stop advancing',()=>assert.throws(()=>paginationItems(Number.MAX_SAFE_INTEGER+1,Number.MAX_SAFE_INTEGER+1),RangeError));
test('pagination rejects an unbounded render window',()=>assert.throws(()=>paginationItems(500000,1000000,1000000),RangeError));
test('large safe totals still support small pagination windows',()=>assert.ok(paginationItems(Number.MAX_SAFE_INTEGER,Number.MAX_SAFE_INTEGER).includes(Number.MAX_SAFE_INTEGER)));
test('alert descriptor exposes its implemented info tone',()=>assert.ok(alertDescriptor.variants.tone.includes('info')));
test('chip descriptor exposes its implemented tone variants',()=>assert.deepEqual(chipDescriptor.variants.tone,['neutral','accent','danger']));
test('preference store works without browser media APIs',()=>{const browser={localStorage:{getItem:()=>null,setItem(){}},addEventListener(){},removeEventListener(){}};const store=createPreferenceStore('system','dark');const stop=store.connect(browser);assert.equal(store.getSnapshot().scheme,'dark');stop();});
test('an explicit preference selected before connect is persisted',()=>{let saved='light';const browser={localStorage:{getItem:()=>saved,setItem:(_,value)=>{saved=value}},addEventListener(){},removeEventListener(){}};const store=createPreferenceStore();store.setPreference('dark');const stop=store.connect(browser);assert.equal(saved,'dark');assert.equal(store.getSnapshot().scheme,'dark');stop();});
import { defineSheet } from '@fayegram-ai/faye-ui/styles';
for (const container of [{},{name:null,minWidth:'1px'},{minWidth:0},{minWidth:'var(--width)'},{minWidth:'2rem',unknown:true}]) {
 test(`defineSheet rejects malformed container ${JSON.stringify(container)}`,()=>assert.throws(()=>defineSheet({...sheet,rules:[{...rule,container}]}),ContractError));
}
test('defineSheet rejects object-valued visual defaults',()=>assert.throws(()=>defineSheet({...sheet,defaults:{size:{value:'sm'}}}),ContractError));
test('defineSheet rejects dotted part names',()=>assert.throws(()=>defineSheet({...sheet,rules:[{...rule,part:'root.child'}]}),ContractError));
import { buttonDescriptor } from '@fayegram-ai/faye-ui/controls/button.descriptor';
test('compiling a local sheet cannot reintroduce descriptor defaults over the brand',()=>{const brand=compileSheet({...sheet,id:'brand',defaults:{size:'sm'}},buttonDescriptor).profile;const local=compileSheet({...sheet,id:'local'},buttonDescriptor).profile;assert.equal(mergeComponentProfiles({},[brand,local]).button.defaults.size,'sm');});
test('compiled customization profiles contain only explicitly supplied defaults',()=>assert.deepEqual(compileSheet(sheet,buttonDescriptor).profile.defaults,{}));

test('closer settings replace the inherited state mode independently for each property', () => {
    const inherited = Object.freeze({
        value: 'saved', inputValue: 'query', checked: true, open: true,
        defaultPressed: true, snapPoint: 0.5, defaultTriggerId: 'first',
    });
    const local = {
        defaultValue: null, defaultInputValue: '', defaultChecked: false, defaultOpen: false,
        pressed: false, defaultSnapPoint: 0, triggerId: 'second',
    };
    assert.deepEqual(mergeConfiguredProps(inherited, local), local);
    assert.deepEqual(mergeConfiguredProps(local, inherited), inherited);
    assert.deepEqual(mergeConfiguredProps(inherited, { defaultValue: undefined, inputValue: '' }), { ...inherited, inputValue: '' });
});

test('shared settings protect identity and imperative handles even without the typed helper', () => {
    const configure = root => mergeComponentSettings({}, [{ component: 'input', parts: { root } }]);
    for (const key of ['id', 'controlId', 'ref', 'inputRef', 'actionsRef']) {
        const value = key.endsWith('Ref') || key === 'ref' ? { current: null } : 'shared';
        assert.throws(() => configure({ [key]: value }), /instance-owned/);
        assert.doesNotThrow(() => configure({ [key]: undefined }));
    }
});
