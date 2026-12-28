import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {contract,defaultTheme} from '@fayegram-ai/faye-ui/tokens';
import {resolveTheme,extendTheme,compileThemeCSS,themeBindings,validateTokenValue} from '@fayegram-ai/faye-ui/theme';
import {createBrandTheme} from '@fayegram-ai/faye-ui/theme/brand';
import {colorContrast} from '@fayegram-ai/faye-ui/theme/color';
import {fluidType} from '@fayegram-ai/faye-ui/theme/metrics';

for (const role of ['accent','secondary','danger','success','warning','info']) {
  for (const suffix of ['', '-hover', '-active', '-soft', '-text']) {
    test(`complete semantic role ${role}${suffix}`, () => {
      assert.ok(contract[`color.${role}${suffix}`], `missing color.${role}${suffix}`);
    });
  }
  test(`brand option ${role} is actually applied`, () => {
    const t=createBrandTheme({id:'roles',accent:'#007744',[role]:{light:'#123456',dark:'#fedcba'}});
    assert.equal(resolveTheme(t).values[`color.${role}`],'#123456');
    assert.equal(resolveTheme(t,{scheme:'dark'}).values[`color.${role}`],'#fedcba');
  });
}
test('fluidType output is accepted as a typed length token', () => {
 const theme=extendTheme(defaultTheme,{tokens:{'font.size-4xl':{$type:'length',$value:fluidType(2,3)}}});
 assert.match(compileThemeCSS(theme),/clamp\(/);
});
for (const bad of ['cubic-bezier(2,0,1,1)','steps(0)','steps(1,jump-none)','cubic-bezier(0,0,NaN,1)']) {
 test(`invalid CSS easing rejected: ${bad}`,()=>assert.throws(()=>validateTokenValue('easing',bad,'motion')));
}
test('Text uses the semantic text color for the accent tone',()=>{
 const css=fs.readFileSync('packages/core/src/text.css','utf8');
 assert.match(css,/\[data-tone=accent\]\{color:var\(--faye-ui-color-accent-text\)/);
});
test('border width token participates in Button styling',()=>{
 assert.match(fs.readFileSync('packages/controls/src/button.css','utf8'),/border:var\(--faye-ui-border-width\)/);
});
test('disabled opacity is token-driven',()=>{
 assert.match(fs.readFileSync('packages/controls/src/button.css','utf8'),/opacity:var\(--faye-ui-opacity-disabled\)/);
});
test('generated CSS includes token values from every theme context', () => {
    const css = fs.readFileSync('packages/tokens/src/theme.css', 'utf8');
    const declarations = new Set(css.split(/[{};]/));
    for (const scheme of ['light', 'dark']) {
        for (const density of ['comfortable', 'compact']) {
            const bindings = themeBindings(defaultTheme, { scheme, density });
            for (const [name, value] of Object.entries(bindings))
                assert.ok(declarations.has(`${name}:${value}`), `${scheme}/${density} ${name}`);
        }
    }
});
test('brand color on soft surfaces stays readable for bright seeds',()=>{
 const theme=createBrandTheme({id:'bright',accent:'#ffff00'});
 for(const scheme of ['light','dark']){
  const v=resolveTheme(theme,{scheme}).values;
  assert.ok(colorContrast(v['color.accent-text'],v['color.surface'])>=4.5);
  assert.ok(colorContrast(v['color.accent-text'],v['color.accent-soft'])>=4.5);
 }
});
