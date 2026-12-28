import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultTheme } from '../../packages/tokens/dist/default-theme.js';
import { resolveTheme } from '../../packages/theme/dist/index.js';
import { createDesignExchange } from '../../packages/devtools/dist/design-exchange.js';
import { createFigmaPlan, exportFigmaVariables, readFigmaVariables, importFigmaVariables } from '../../packages/devtools/dist/figma.js';
function host(fault) {
    let sequence = 0;
    const collections = [], variables = [], removed = [];
    const data = () => { const values = new Map(); return { getPluginData:k=>values.get(k)??'', setPluginData(k,v){ if(new TextEncoder().encode(v).length>100000)throw Error('metadata too big'); values.set(k,v); } }; };
    return {
        collections, variables, removed,
        async getLocalVariableCollectionsAsync(){return collections.filter(c=>!c.removed);}, async getLocalVariablesAsync(){return variables.filter(v=>!v.removed);},
        createVariableCollection(name){const c={...data(),id:'c'+sequence++,name,defaultModeId:'mode0',modes:[{modeId:'mode0',name:'Default'}],hiddenFromPublishing:false,addMode(name){const id='mode'+this.modes.length;this.modes.push({modeId:id,name});return id;},renameMode(id,name){this.modes.find(m=>m.modeId===id).name=name;},remove(){this.removed=true;removed.push(this.id);}};collections.push(c);return c;},
        createVariable(name,collection,resolvedType){const v={...data(),id:'v'+sequence++,name,variableCollectionId:collection.id,resolvedType,description:'',hiddenFromPublishing:false,valuesByMode:{},setValueForMode(mode,value){if(fault?.write)throw Error('host write failed');this.valuesByMode[mode]=fault?.nativeColors&&resolvedType==='COLOR'&&value.type!=='VARIABLE_ALIAS'?Object.fromEntries(Object.entries(value).map(([key,component])=>[key,Math.fround(component)])):structuredClone(value);},remove(){this.removed=true;removed.push(this.id);if(fault?.cleanup&&variables.indexOf(this)===0)throw Error('host cleanup failed');}};variables.push(v);return v;},
    };
}
const contexts=[{scheme:'light',density:'comfortable'},{scheme:'dark',density:'comfortable'},{scheme:'light',density:'compact'},{scheme:'dark',density:'compact'}];
const options={contexts,remPixels:16,maxModes:4};
test('full default theme projects to Figma Variables and round trips every context with aliases intact', async () => {
    const exchange=await createDesignExchange(defaultTheme,'fixture-revision'), plan=await createFigmaPlan(exchange,'Faye fixture',options), api=host();
    assert.deepEqual(plan.variables.map(variable=>variable.token).sort(),Object.keys(exchange.theme.tokens).sort());assert.equal(plan.modes.length,4);
    const id=await exportFigmaVariables(plan,api), snapshot=await readFigmaVariables(api,id), result=await importFigmaVariables(exchange,snapshot,options);
    assert.deepEqual(result.changed,[]);assert.deepEqual(result.exchange.theme,exchange.theme);
    assert.ok(api.collections[0].hiddenFromPublishing);assert.ok(api.variables.every(v=>v.hiddenFromPublishing));
    assert.ok(api.variables.some(v=>Object.values(v.valuesByMode).some(x=>x.type==='VARIABLE_ALIAS')));
});
test('Figma changes use explicit rem conversion and preserve other contexts', async () => {
    const exchange=await createDesignExchange(defaultTheme,'fixture'), plan=await createFigmaPlan(exchange,'Faye',options), api=host();
    const id=await exportFigmaVariables(plan,api), snapshot=JSON.parse(JSON.stringify(await readFigmaVariables(api,id)));
    const token=snapshot.variables.find(v=>v.token==='space.4'), mode=snapshot.modes[plan.modes[0].key]; token.values[mode]=32;
    const result=await importFigmaVariables(exchange,snapshot,options);
    assert.equal(resolveTheme(result.exchange.theme,contexts[0]).values['space.4'],'2rem');
    assert.equal(resolveTheme(result.exchange.theme,contexts[1]).values['space.4'],'1rem');
    assert.equal(result.changed.length,1);
});
test('native float32 color storage preserves an untouched theme but retains real color edits', async () => {
    const exchange=await createDesignExchange(defaultTheme,'native-color-regression'),plan=await createFigmaPlan(exchange,'Native colors',options),api=host({nativeColors:true});
    const id=await exportFigmaVariables(plan,api),snapshot=await readFigmaVariables(api,id),untouched=await importFigmaVariables(exchange,snapshot,options);
    assert.deepEqual(untouched.changed,[]);assert.deepEqual(untouched.exchange.theme,exchange.theme);
    const edited=JSON.parse(JSON.stringify(snapshot)),mode=edited.modes[plan.modes[0].key],accent=edited.variables.find(v=>v.token==='color.accent');
    accent.values[mode]={r:0.125,g:0.25,b:0.5,a:1};
    const result=await importFigmaVariables(exchange,edited,options);
    assert.deepEqual(result.changed,['color.accent @ light / comfortable']);
    assert.equal(resolveTheme(result.exchange.theme,contexts[0]).values['color.accent'],'rgb(31.875 63.75 127.5 / 1)');
    assert.equal(resolveTheme(result.exchange.theme,contexts[1]).values['color.accent'],resolveTheme(exchange.theme,contexts[1]).values['color.accent']);
});
test('Figma preflight rejects mode limits, duplicate contexts, source conflicts and foreign aliases', async () => {
    const exchange=await createDesignExchange(defaultTheme,'fixture');
    await assert.rejects(createFigmaPlan(exchange,'Faye',{...options,maxModes:1}),/capacity/);
    await assert.rejects(createFigmaPlan(exchange,'Faye',{...options,contexts:[{},{}]}),/duplicate/);
    const plan=await createFigmaPlan(exchange,'Faye',options), api=host(), id=await exportFigmaVariables(plan,api);
    await assert.rejects(exportFigmaVariables(plan,api),/conflict/);
    const snapshot=JSON.parse(JSON.stringify(await readFigmaVariables(api,id)));
    snapshot.variables[0].values[Object.values(snapshot.modes)[0]]={type:'VARIABLE_ALIAS',id:'foreign'};
    await assert.rejects(importFigmaVariables(exchange,snapshot,options),/external/);
    await assert.rejects(importFigmaVariables(exchange,{...snapshot,plan:{...plan,sourceRevision:'other'}},options),/conflict/);
});
test('Figma host failures attempt every cleanup and retain aggregate failure details', async () => {
    const exchange=await createDesignExchange(defaultTheme,'fixture'), plan=await createFigmaPlan(exchange,'Faye',options), api=host({write:true,cleanup:true});
    await assert.rejects(exportFigmaVariables(plan,api),error=>error instanceof AggregateError&&error.errors.length===2);
    assert.equal(api.removed.length,plan.variables.length+1);assert.ok(api.variables.every(v=>v.removed));assert.ok(api.collections[0].removed);
});
test('invalid Figma plans cannot acquire a collection before complete preflight', async () => {
    const exchange=await createDesignExchange(defaultTheme,'fixture'), plan=await createFigmaPlan(exchange,'Faye',options), api=host();
    const invalid=JSON.parse(JSON.stringify(plan));invalid.variables[0].values[invalid.modes[0].key].aliasStableId='missing';
    await assert.rejects(exportFigmaVariables(invalid,api),/alias/);assert.equal(api.collections.length,0);
});
