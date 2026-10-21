import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import ts from 'typescript';
import { packageExports } from './package-exports.mjs';
import { buildDistribution, distributionDirectory } from './distribution.mjs';
const root = path.resolve(import.meta.dirname, '..');
const order = JSON.parse(await fs.readFile(path.join(root, 'workspace-order.json'), 'utf8'));
const walk = async (dir) => (await Promise.all((await fs.readdir(dir, { withFileTypes: true })).map(e => e.isDirectory() ? walk(path.join(dir, e.name)) : path.join(dir, e.name)))).flat();
const diagnostics = [];
let count = 0;
let layerOrder;
try {
    // Invalidate the whole output set before visiting sources, including later packages.
    await fs.rm(path.join(root, distributionDirectory, 'dist'), {recursive:true,force:true});
    for (const name of order) await fs.rm(path.join(root, 'packages', name, 'dist'), { recursive: true, force: true });
    await fs.rm(path.join(root, '.declarations'), { recursive: true, force: true });
    for (const name of order) {
        const pkg = path.join(root, 'packages', name);
        const src = path.join(pkg, 'src');
        try {
            await fs.access(src);
        }
        catch {
            throw new Error(`Missing source module: ${name}`);
        }
        await fs.rm(path.join(pkg, 'dist'), { recursive: true, force: true });
        await fs.mkdir(path.join(pkg, 'dist', 'server'), { recursive: true });
        const manifest = JSON.parse(await fs.readFile(path.join(pkg, 'package.json'), 'utf8'));
        const sources = await walk(src);
        const exports = packageExports(sources.map(file => path.relative(src, file)));
        for (const file of sources) {
            const relative = path.relative(src, file);
            if (/\.d\.ts$/.test(file))
                continue;
            if (/\.tsx?$/.test(file)) {
                const source = await fs.readFile(file, 'utf8');
                const result = ts.transpileModule(source, { fileName: file, reportDiagnostics: true, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX, sourceMap: true, inlineSources: true, verbatimModuleSyntax: true, isolatedModules: true } });
                diagnostics.push(...(result.diagnostics ?? []).filter(d => d.category === ts.DiagnosticCategory.Error));
                const out = relative.replace(/\.tsx?$/, '.js');
                for (const folder of ['dist', 'dist/server']) {
                    await fs.mkdir(path.dirname(path.join(pkg, folder, out)), { recursive: true });
                    const output = folder.endsWith('server') ? result.outputText.replace(/^import\s+["'][^"']+\.css["'];?\s*$/gm, '').replace(/^\/\/# sourceMappingURL=.*$/gm, '') : result.outputText;
                    await fs.writeFile(path.join(pkg, folder, out), output);
                    if (result.sourceMapText && !folder.endsWith('server'))
                        await fs.writeFile(path.join(pkg, folder, `${out}.map`), result.sourceMapText);
                }
                count++;
            }
            else if (/\.(css|json)$/.test(file)) {
                const out = path.join(pkg, 'dist', relative);
                await fs.mkdir(path.dirname(out), { recursive: true });
                if (file.endsWith('.css')) {
                    // Frameworks may hoist route CSS ahead of application CSS.
                    // The first loaded asset must establish the full order before
                    // any layer is created; a later prelude cannot reorder it.
                    layerOrder ??= await fs.readFile(path.join(root, 'packages/tokens/src/layers.css'), 'utf8');
                    const css = await fs.readFile(file, 'utf8');
                    await fs.writeFile(out, css.startsWith(layerOrder) ? css : layerOrder + css);
                } else {
                    await fs.copyFile(file, out);
                }
            }
        }
        manifest.exports = exports;
        await fs.writeFile(path.join(pkg, 'package.json'), JSON.stringify(manifest, null, 2) + '\n');
    }
    if (diagnostics.length) {
        console.error(ts.formatDiagnosticsWithColorAndContext(diagnostics, { getCanonicalFileName: f => f, getCurrentDirectory: () => root, getNewLine: () => '\n' }));
        throw new Error(`Source syntax failed with ${diagnostics.length} diagnostic(s)`);
    }
    if (process.argv.includes('--declarations')) {
        await fs.rm(path.join(root, '.declarations'), { recursive: true, force: true });
        execFileSync('tsc', ['-p', 'tsconfig.json', '--emitDeclarationOnly', '--noEmitOnError', '--outDir', '.declarations'], { cwd: root, stdio: 'inherit' });
        for (const name of order) {
            const from = path.join(root, '.declarations', name, 'src');
            // TypeScript can infer packages or the repository directory as the source root.
            let candidate = from;
            try {
                await fs.access(candidate);
            }
            catch {
                candidate = path.join(root, '.declarations', 'packages', name, 'src');
            }
            try {
                for (const file of await walk(candidate)) {
                    const dest = path.join(root, 'packages', name, 'dist', path.relative(candidate, file));
                    await fs.mkdir(path.dirname(dest), { recursive: true });
                    await fs.copyFile(file, dest);
                }
            }
            catch (e) {
                throw new Error(`Declaration output missing for ${name}`, { cause: e });
            }
        }
    }
    await buildDistribution(root, order);
    console.log(`Transpiled ${count} source modules. ${process.argv.includes('--declarations') ? 'Declarations generated.' : 'Use npm run typecheck to check types.'}`);
}
catch (error) {
    await Promise.allSettled([...order.map(name => fs.rm(path.join(root, 'packages', name, 'dist'), { recursive: true, force: true })), fs.rm(path.join(root, distributionDirectory, 'dist'), {recursive:true,force:true}), fs.rm(path.join(root, '.declarations'), { recursive: true, force: true })]);
    console.error(error);
    process.exitCode = 1;
}
