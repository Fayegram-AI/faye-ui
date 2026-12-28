import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {buildDistribution, distributionImports} from '../../scripts/distribution.mjs';

test('a single artifact resolves module dependencies and retains server conditions', async () => {
    const root=await fs.mkdtemp(path.join(os.tmpdir(),'faye-ui-single-distribution-'));
    try {
        await fs.mkdir(path.join(root,'packages/faye-ui'),{recursive:true});
        await fs.writeFile(path.join(root,'packages/faye-ui/package.json'),JSON.stringify({name:'@fayegram-ai/faye-ui',type:'module'}));
        for(const name of ['alpha','beta']){
            const dir=path.join(root,'packages',name);await fs.mkdir(path.join(dir,'dist/server'),{recursive:true});
            await fs.writeFile(path.join(dir,'package.json'),JSON.stringify({name:'@fayegram-ai/'+name,private:true,exports:{'.':{types:'./dist/index.d.ts','faye-ui-ssr':'./dist/server/index.js',default:'./dist/index.js'}},dependencies:name==='beta'?{'@fayegram-ai/alpha':'1.0.0'}:{},sideEffects:[]}));
            const source=name==='alpha'?'export const value=2;':"import {value} from '@fayegram-ai/alpha';export const result=value+3;";
            await fs.writeFile(path.join(dir,'dist/index.js'),source);
            await fs.writeFile(path.join(dir,'dist/server/index.js'),name==='alpha'?'export const value=4;':source);
            await fs.writeFile(path.join(dir,'dist/index.d.ts'),name==='alpha'?'export declare const value:number;':"import type {value} from '@fayegram-ai/alpha';export declare const result:typeof value;");
        }
        const manifest=await buildDistribution(root,['alpha','beta']);
        assert.deepEqual(manifest.dependencies,{});
        assert.deepEqual(Object.keys(manifest.exports).sort(),['./alpha','./beta','./package.json']);
        const file=path.join(root,'packages/faye-ui/dist/beta/index.js');
        assert.equal((await import(pathToFileURL(file))).result,5);
        const run=execFileSync(process.execPath,['--conditions=faye-ui-ssr','--input-type=module','-e',`import {result} from ${JSON.stringify(pathToFileURL(path.join(root,'packages/faye-ui/dist/beta/server/index.js')).href)};if(result!==7)throw Error('Wrong server dependency condition');`],{encoding:'utf8'});
        assert.equal(run,'');
        assert.match(await fs.readFile(path.join(root,'packages/faye-ui/dist/beta/index.d.ts'),'utf8'),/@fayegram-ai\/faye-ui\/alpha/);
        await fs.writeFile(path.join(root,'packages/faye-ui/dist/stale.js'),'stale');
        await buildDistribution(root,['alpha']);
        await assert.rejects(fs.access(path.join(root,'packages/faye-ui/dist/beta')));
        await assert.rejects(fs.access(path.join(root,'packages/faye-ui/dist/stale.js')));
    } finally {await fs.rm(root,{recursive:true,force:true});}
});

test('distribution rewriting leaves other packages intact',()=>{
    assert.equal(distributionImports("import '@fayegram-ai/controls/button';import '@fayegram-ai/another-product';import 'react';",['controls']),"import '@fayegram-ai/faye-ui/controls/button';import '@fayegram-ai/another-product';import 'react';");
});

test('inferred declaration imports resolve the generated extensionless public export',()=>{
    assert.equal(distributionImports('type V = import("@fayegram-ai/contracts/visual-variants.js").VisualVariant;import "@fayegram-ai/controls/button.css";import "./local.js";import "@other/package/file.js";', ['contracts','controls']), 'type V = import("@fayegram-ai/faye-ui/contracts/visual-variants").VisualVariant;import "@fayegram-ai/faye-ui/controls/button.css";import "./local.js";import "@other/package/file.js";');
});
