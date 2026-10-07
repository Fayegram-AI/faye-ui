import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const root=path.resolve(import.meta.dirname,'..');
const registry={};
for(const pkg of JSON.parse(await fs.readFile(path.join(root,'workspace-order.json'),'utf8'))){
 const dir=path.join(root,'packages',pkg,'dist');
 for(const file of (await fs.readdir(dir)).filter(name=>name.endsWith('.descriptor.js')).sort()){
  const module=await import(pathToFileURL(path.join(dir,file)).href);
  for(const value of Object.values(module))if(value&&typeof value==='object'&&'schemaVersion'in value&&'name'in value&&'parts'in value){
   if(registry[value.name])throw Error(`Duplicate component descriptor ${value.name}`);
   registry[value.name]=value.variants??{};
  }
 }
}
let output=`// Generated from component descriptors; type-only, with no runtime imports.\n/** Augment keys such as 'button.tone' with a union of additional string values. */\nexport interface ComponentVariantOverrides {}\nexport interface BuiltinVisualVariants {\n`;
for(const name of Object.keys(registry).sort())output+=`  '${name}': {${Object.entries(registry[name]).map(([key,values])=>`'${key}':${values.map(JSON.stringify).join('|')}`).join(';')}};\n`;
output+=`}
type BuiltinValue<C extends string,A extends string>=C extends keyof BuiltinVisualVariants?A extends keyof BuiltinVisualVariants[C]?BuiltinVisualVariants[C][A]:never:never;
type AddedValue<C extends string,A extends string>=\`\${C}.\${A}\` extends keyof ComponentVariantOverrides?ComponentVariantOverrides[\`\${C}.\${A}\`]:never;
export type VisualVariant<C extends string,A extends string>=Extract<BuiltinValue<C,A>|AddedValue<C,A>,string>;
type AddedAxis<C extends string,K=keyof ComponentVariantOverrides>=K extends \`\${C}.\${infer A}\`?A:never;
export type VisualVariants<C extends string>=C extends keyof BuiltinVisualVariants?{readonly [A in Extract<keyof BuiltinVisualVariants[C]|AddedAxis<C>,string>]?:VisualVariant<C,A>}:Readonly<Record<string,string>>;
`;
const target=path.join(root,'packages/contracts/src/visual-variants.ts');
if(process.argv.includes('--check')){if(await fs.readFile(target,'utf8')!==output)throw Error('Visual variant types are stale');}
else await fs.writeFile(target,output);
console.log(`Generated/checked typed visual variants for ${Object.keys(registry).length} component descriptors.`);
