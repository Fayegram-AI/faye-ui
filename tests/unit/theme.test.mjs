import test from 'node:test';
import assert from 'node:assert/strict';
import {contract,defaultTheme} from '@fayegram-ai/faye-ui/tokens';
import {defineTheme,resolveTheme,extendTheme,themeVariables,themeRule,compileThemeCSS,contrastRatio,validateTokenValue} from '@fayegram-ai/faye-ui/theme';
for(const scheme of ['light','dark'])for(const density of ['comfortable','compact']){
 test(`complete immutable theme ${scheme}/${density}`,()=>{const theme=resolveTheme(defaultTheme,{scheme,density});assert.equal(Object.keys(theme.values).length,Object.keys(contract).length);assert.ok(Object.isFrozen(theme.values));assert.equal(theme.values['control.md'],density==='compact'?'2rem':'2.25rem')});
 for(const role of ['text','muted','faint'])test(`text contrast ${role}/${scheme}/${density}`,()=>{const t=resolveTheme(defaultTheme,{scheme,density}).values;assert.ok(contrastRatio(t[`color.${role}`],t['color.surface'])>=4.5,`${role}: ${contrastRatio(t[`color.${role}`],t['color.surface'])}`)});
 test(`focus cue contrast ${scheme}/${density}`,()=>{
    const {values}=resolveTheme(defaultTheme,{scheme,density});
    for (const surface of ['canvas','surface','subtle','raised'])
        assert.ok(contrastRatio(values['color.focus'],values[`color.${surface}`]) >= 3, surface);
 });
 test(`accent contrast ${scheme}/${density}`,()=>{const t=resolveTheme(defaultTheme,{scheme,density}).values;assert.ok(contrastRatio(t['color.accent'],t['color.on-accent'])>=4.5)});
 test(`control border contrast ${scheme}/${density}`,()=>{const t=resolveTheme(defaultTheme,{scheme,density}).values;assert.ok(contrastRatio(t['color.border-strong'],t['color.surface'])>=3,contrastRatio(t['color.border-strong'],t['color.surface']).toString())});
}
test('light dark palettes actually differ',()=>assert.notEqual(resolveTheme(defaultTheme).values['color.surface'],resolveTheme(defaultTheme,{scheme:'dark'}).values['color.surface']));
test('patch does not mutate parent',()=>{const next=extendTheme(defaultTheme,{tokens:{'radius.control':{$type:'length',$value:'0rem'}}});assert.equal(resolveTheme(next).values['radius.control'],'0rem');assert.notEqual(resolveTheme(defaultTheme).values['radius.control'],'0rem')});
test('reference resolved in scope',()=>{const next=extendTheme(defaultTheme,{tokens:{'color.accent':{$type:'color',$value:{$ref:'color.text'}}}});assert.equal(resolveTheme(next).values['color.accent'],resolveTheme(next).values['color.text'])});
test('cycles report reference path',()=>assert.throws(()=>extendTheme(defaultTheme,{tokens:{'color.text':{$type:'color',$value:{$ref:'color.accent'}},'color.accent':{$type:'color',$value:{$ref:'color.text'}}}}),/cycle/));
test('missing reference rejected',()=>assert.throws(()=>extendTheme(defaultTheme,{tokens:{'color.text':{$type:'color',$value:{$ref:'color.missing'}}}}),/unresolved/));
test('reference type mismatch rejected',()=>assert.throws(()=>extendTheme(defaultTheme,{tokens:{'color.text':{$type:'color',$value:{$ref:'space.4'}}}}),/type mismatch/));
test('missing token rejected',()=>{const next=structuredClone(defaultTheme);delete next.tokens['color.text'];assert.throws(()=>defineTheme(next),/missing/) });
test('unknown token rejected',()=>assert.throws(()=>extendTheme(defaultTheme,{tokens:{'color.typo':{$type:'color',$value:'#000000'}}}),/unknown token/));
test('CSS identifier collisions rejected',()=>assert.throws(()=>defineTheme({schemaVersion:1,id:'x',tokens:{'a.b':{$type:'color',$value:'#000000'},'a-b':{$type:'color',$value:'#ffffff'}}},{'a.b':{type:'color',description:'A'},'a-b':{type:'color',description:'B'}}),/collision/));
for(const value of ['red;display:none','url(https://bad.test)','</style><script>','var(--bad)'])test(`unsafe token ${value}`,()=>assert.throws(()=>validateTokenValue('color',value,'test')));
test('fully resolved variable export has no aliases',()=>{const t=themeVariables(resolveTheme(defaultTheme));assert.equal(Object.keys(t).length,Object.keys(contract).length);assert.ok(Object.values(t).every(v=>typeof v==='string'&&!v.includes('[object Object]')))});
test('theme CSS has four context combinations',()=>{const css=compileThemeCSS(defaultTheme);assert.equal((css.match(/color-scheme:/g)??[]).length,4);assert.equal(css,compileThemeCSS(defaultTheme))});
test('themeRule rejects selector injection',()=>assert.throws(()=>themeRule(resolveTheme(defaultTheme),'body{display:none}')));
test('known contrast reference',()=>assert.equal(contrastRatio('#000000','#ffffff'),21));
