import test from 'node:test';
import assert from 'node:assert/strict';
import {compileSheet,extendSheet} from '@fayegram-ai/faye-ui/styles';
import {buttonDescriptor as descriptor} from '@fayegram-ai/faye-ui/controls/button.descriptor';
const sheet={schemaVersion:1,id:'button-styles',component:'button',defaults:{size:'sm'},rules:[{id:'border',part:'root',declarations:{borderRadius:{token:'radius.control'},paddingInline:12}},{id:'hover',part:'root',state:'hover',when:{variant:'solid'},declarations:{opacity:.9}}]};
test('sheet compiles token references, numeric units and states',()=>{const r=compileSheet(sheet,descriptor);assert.match(r.css,/var\(--faye-ui-radius-control\)/);assert.match(r.css,/padding-inline:12px/);assert.match(r.css,/opacity:0.9/);assert.match(r.css,/\[data-variant="solid"\]:hover/);assert.equal(r.profile.defaults.size,'sm')});
test('compilation deterministic',()=>assert.deepEqual(compileSheet(sheet,descriptor),compileSheet(structuredClone(sheet),descriptor)));
test('every customization sheet participates in the declared UI cascade order',()=>{
    for(const layer of ['brand','product','local']) {
        const {css}=compileSheet(sheet,descriptor,undefined,layer);
        assert.ok(css.startsWith('@layer faye-ui.reset,faye-ui.tokens,faye-ui.base,faye-ui.components,faye-ui.variants,faye-ui.brand,faye-ui.product,faye-ui.local;'));
        assert.ok(css.includes(`\n@layer faye-ui.${layer}{`));
        assert.doesNotMatch(css,/@layer faye\./);
    }
});
test('profile contains no authoring rules or CSS',()=>{const p=compileSheet(sheet,descriptor).profile;assert.equal('rules'in p,false);assert.equal('css'in p,false)});
test('conditional responsive rule compiled',()=>assert.match(compileSheet({...sheet,rules:[{...sheet.rules[0],breakpoint:'md'}]},descriptor).css,/@media\(min-width:48rem\)/));
test('classes cannot collide across namespace punctuation',()=>assert.notEqual(compileSheet({...sheet,id:'a.b'},descriptor).profile.classes.root,compileSheet({...sheet,id:'a-b'},descriptor).profile.classes.root));
for(const [name,patch]of [['wrong component',{component:'field'}],['bad version',{schemaVersion:2}],['duplicate rule',{rules:[sheet.rules[0],sheet.rules[0]]}],['unknown part',{rules:[{...sheet.rules[0],part:'missing'}]}],['unknown property',{rules:[{...sheet.rules[0],declarations:{badCss:'x'}}]}],['unknown token',{rules:[{...sheet.rules[0],declarations:{color:{token:'color.missing'}}}]}],['unknown condition',{rules:[{...sheet.rules[0],when:{variant:'nope'}}]}],['unknown default',{defaults:{size:'nope'}}],['unknown key',{magic:true}]])test(`sheet rejects ${name}`,()=>assert.throws(()=>compileSheet({...sheet,...patch},descriptor)));
for(const value of ['red;display:none','url(https://bad.test)','image-set("https://bad.test" 1x)','red!important','/*hello*/'])test(`sheet rejects dangerous CSS ${value}`,()=>assert.throws(()=>compileSheet({...sheet,rules:[{...sheet.rules[0],declarations:{background:value}}]},descriptor)));
test('invalid layer rejected at runtime',()=>assert.throws(()=>compileSheet(sheet,descriptor,undefined,'bad{}')));
test('named rule replacement preserves order',()=>{const next=extendSheet(sheet,{rules:[{...sheet.rules[0],declarations:{borderWidth:2}}]});assert.deepEqual(next.rules.map(r=>r.id),['border','hover']);assert.deepEqual(sheet.rules[0].declarations.paddingInline,12)});
test('rule removal explicit',()=>assert.deepEqual(extendSheet(sheet,{removeRules:['border']}).rules.map(r=>r.id),['hover']));
test('missing removal rejected',()=>assert.throws(()=>extendSheet(sheet,{removeRules:['typo']})));
test('duplicate patch names rejected',()=>assert.throws(()=>extendSheet(sheet,{rules:[sheet.rules[0],sheet.rules[0]]})));

test('custom focus-visible rules use the effective target for real and virtual focus',()=>{
 const css=compileSheet({...sheet,rules:[{id:'focus',part:'root',state:'focus-visible',declarations:{outline:'4px solid red',backgroundColor:'red',outlineColor:{token:'color.focus'}}}]},descriptor).css;
 assert.ok(css.includes('[data-faye-ui-focus-ring]'));
 assert.doesNotMatch(css, /:focus/);
 assert.doesNotMatch(css,/outline:|background-color:/);
 assert.match(css,/--_faye-ui-cue-ink:var\(--faye-ui-color-focus\)/);
});

test('conditional rules match implicit defaults without overriding another sheet’s choices', () => {
    const result = compileSheet({
        schemaVersion: 1, id: 'icons', component: 'button',
        rules: [{ id: 'compact', part: 'start-icon', when: { tone: 'neutral', size: 'sm' }, declarations: { opacity: 0.8 } }],
    }, descriptor);
    assert.ok(result.css.includes(':is([data-tone="neutral"],:not([data-tone]))[data-size="sm"]'));
    assert.deepEqual(result.profile.defaults, {});
});
