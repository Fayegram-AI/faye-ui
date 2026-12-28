import test from 'node:test';import assert from 'node:assert/strict';
import {editThemeContext,resetContextToken,tokenDraft} from '../../packages/devtools/dist/theme-model.js';
import {defaultTheme} from '../../packages/tokens/dist/default-theme.js';
import {contract} from '../../packages/tokens/dist/contract.js';
import {extendTheme,resolveTheme} from '../../packages/theme/dist/index.js';
test('editor changes are not masked by scheme or density values',()=>{const context={scheme:'dark',density:'compact'};const next=editThemeContext(defaultTheme,tokenDraft('control.md','47px'),context);assert.equal(resolveTheme(next,context).values['control.md'],'47px');assert.equal(resolveTheme(next,{scheme:'dark',density:'comfortable'}).values['control.md'],resolveTheme(defaultTheme,{scheme:'dark',density:'comfortable'}).values['control.md']);assert.equal(defaultTheme.conditions,undefined);});
test('editor changes match named axes exactly',()=>{const theme=extendTheme(defaultTheme,{axes:{contrast:{default:'normal',values:{normal:{},high:{}}}}});const context={scheme:'light',density:'comfortable',axes:{contrast:'high'}};const next=editThemeContext(theme,tokenDraft('border.width','3px'),context);assert.equal(resolveTheme(next,context).values['border.width'],'3px');assert.equal(resolveTheme(next).values['border.width'],'1px');});
test('editor updates coalesce and resetting reveals the original contextual value',()=>{let next=editThemeContext(defaultTheme,tokenDraft('control.md','47px'));next=editThemeContext(next,tokenDraft('radius.control','0px'));assert.equal(next.conditions.length,1);next=resetContextToken(next,'control.md');assert.equal(resolveTheme(next).values['control.md'],resolveTheme(defaultTheme).values['control.md']);assert.equal(resolveTheme(next).values['radius.control'],'0px');next=resetContextToken(next,'radius.control');assert.equal(next.conditions.length,0);});
test('editor maintains later edits precedence and unrelated conditions',()=>{let t=editThemeContext(defaultTheme,tokenDraft('control.md','47px'));t=extendTheme(t,{conditions:[...t.conditions,{id:'user-rule',when:{scheme:'light'},tokens:tokenDraft('control.md','39px')}]});assert.equal(resolveTheme(t).values['control.md'],'39px');t=editThemeContext(t,tokenDraft('control.md','51px'));assert.equal(resolveTheme(t).values['control.md'],'51px');assert(t.conditions.some(c=>c.id==='user-rule'));});
test('editor accepts explicit references and rejects cycles atomically',()=>{const next=editThemeContext(defaultTheme,tokenDraft('size.avatar-md','@control.lg'));assert.equal(resolveTheme(next).values['size.avatar-md'],resolveTheme(next).values['control.lg']);assert.throws(()=>editThemeContext(defaultTheme,tokenDraft('control.md','@control.md')),/cycle/i);});
for(const [name,text] of [['opacity.disabled','0.6'],['font.weight-bold','800'],['font.body','monospace'],['motion.ease','steps(3, jump-none)'],['font.size-sm','clamp(1rem, 1rem + 1vw, 2rem)']])test('editor supports type '+name,()=>assert.doesNotThrow(()=>editThemeContext(defaultTheme,tokenDraft(name,text))));
for(const [name,text] of [['constructor','#fff'],['opacity.disabled','NaN'],['font.body',''],['color.text','garbage'],['motion.fast','-2ms'],['control.md','@missing.token']])test('editor rejects invalid '+name+'='+text,()=>assert.throws(()=>editThemeContext(defaultTheme,tokenDraft(name,text))));
test('all contract value types can be edited from their current resolved values',()=>{const values=resolveTheme(defaultTheme).values;for(const name of Object.keys(contract))assert.doesNotThrow(()=>tokenDraft(name,String(values[name])),name);});

test('a batch recipe matches single-context edits and rejects invalid results atomically', async () => {
    const {editThemeContexts} = await import('../../packages/devtools/dist/theme-model.js');
    const {resolveThemeContexts} = await import('../../packages/theme/dist/index.js');
    const original = editThemeContext(defaultTheme, tokenDraft('space.2', '5px'), {scheme: 'light'});
    const contexts = resolveThemeContexts(original);
    const updates = tokenDraft('space.3', '7px');
    const batch = editThemeContexts(original, context => context.scheme === 'light' ? updates : undefined);
    const expected = contexts.filter(c => c.scheme === 'light').reduce((theme, c) => editThemeContext(theme, updates, c), original);
    assert.deepEqual(batch, expected);
    assert.deepEqual(contexts.map(c => c.values), contexts.map(c => resolveTheme(original, c).values));
    assert.ok(contexts.every(c => Object.isFrozen(c) && Object.isFrozen(c.values)));
    const before = JSON.stringify(original);
    assert.throws(() => editThemeContexts(original, c => c.scheme === 'light' ? updates : tokenDraft('space.2','@space.2')), /cycle/);
    assert.equal(JSON.stringify(original), before);
});
