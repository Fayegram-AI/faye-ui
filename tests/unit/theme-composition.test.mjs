import test from 'node:test';import assert from 'node:assert/strict';
import {createBrandTheme} from '../../packages/theme/dist/brand.js';import {auditThemeContrast} from '../../packages/theme/dist/audit.js';
import {createThemeAssetController} from '../../packages/theme/dist/asset-controller.js';
test('bright brand text meets neutral canvas and surface contrast, not only its soft fill',()=>{const r=auditThemeContrast(createBrandTheme({id:'bright-audit',accent:'#ffff00',secondary:'#00ffff',success:'#00ff00',warning:'#ffffff',danger:'#ff00ff',info:'#00aaff'}));assert.equal(r.failed,0,JSON.stringify(r.checks.filter(c=>c.status==='failed')));});
test('asset activation cannot dispose its own controller reentrantly and still report success',async()=>{let disposed=0;const c=createThemeAssetController({initialId:'original',prepare:async()=>({activate:()=>c.dispose(),dispose:()=>disposed++})});await assert.rejects(c.load({id:'new',href:'/new.css'}),/activation|commit/);assert.equal(c.getSnapshot(),'original');assert.equal(disposed,1);c.dispose();});
test('asset activation rejects nested load before it can supersede the committing asset',async()=>{let nested;const c=createThemeAssetController({initialId:'original',prepare:async(asset)=>({activate:()=>{if(asset.id!=='first')return;nested=c.load({id:'nested',href:'/nested.css'});nested.catch(()=>{});},dispose:()=>{}})});assert.equal(await c.load({id:'first',href:'/first.css'}),'first');await assert.rejects(nested,/activation|commit/);assert.equal(c.getSnapshot(),'first');c.dispose();});

import {mergeVariantValues} from '../../packages/provider/dist/profiles.js';
test('omitted local variants inherit explicit parent and profile values',()=>{
  assert.deepEqual(mergeVariantValues({tone:'accent',size:'md'},{tone:'danger'},{tone:undefined,size:undefined}),{tone:'danger',size:'md'});
});
test('variant composition uses the last explicit value without mutating its inputs',()=>{
  const parent={tone:'danger',size:'md'}, instance={tone:'neutral'};
  const merged=mergeVariantValues(parent,undefined,instance);
  assert.deepEqual(merged,{tone:'neutral',size:'md'});assert.deepEqual(parent,{tone:'danger',size:'md'});assert.deepEqual(instance,{tone:'neutral'});assert.ok(Object.isFrozen(merged));assert.ok(!Object.isFrozen(parent));
});
test('variant composition copies only own entries and does not mutate object prototypes',()=>{
  const source=Object.create({tone:'danger'});source.size='lg';
  assert.deepEqual(mergeVariantValues(source),{size:'lg'});
  const result=mergeVariantValues(JSON.parse('{"__proto__":"literal","tone":"neutral"}'));
  assert.equal(Object.getPrototypeOf(result),Object.prototype);assert.equal(Object.getOwnPropertyDescriptor(result,'__proto__').value,'literal');
});
