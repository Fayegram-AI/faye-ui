import fs from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const definition = JSON.parse(await fs.readFile(new URL('packages/tokens/src/tokens.json',root),'utf8'));
const specs = JSON.parse(await fs.readFile(new URL('packages/tokens/src/token-specs.json',root),'utf8'));
if(JSON.stringify(Object.keys(definition.tokens).sort())!==JSON.stringify(Object.keys(specs).sort())) throw Error('Token values and specs have different keys');
for(const [key,spec] of Object.entries(specs)) if(definition.tokens[key].$type!==spec.type) throw Error(`Token type mismatch: ${key}`);
const outputs={
 'packages/tokens/src/contract.ts':`// Generated from token-specs.json; run tokens:build.\nimport type {TokenContract} from '@fayegram-ai/contracts';\nexport const contract=${JSON.stringify(specs,null,2)} as const satisfies TokenContract;\nexport type TokenName = keyof typeof contract;\n`,
 'packages/tokens/src/default-theme.ts':`// Generated from tokens.json; run tokens:build.\nimport type {ThemeDefinition} from '@fayegram-ai/contracts';\nexport const defaultTheme=${JSON.stringify(definition,null,2)} as const satisfies ThemeDefinition;\n`,
};
for(const [path,content] of Object.entries(outputs)) {
 if(process.argv.includes('--check')) {if(await fs.readFile(new URL(path,root),'utf8')!==content)throw Error(`Stale generated token source: ${path}`);}
 else await fs.writeFile(new URL(path,root),content);
}
console.log(`${process.argv.includes('--check')?'Checked':'Generated'} ${Object.keys(specs).length} token definitions.`);
