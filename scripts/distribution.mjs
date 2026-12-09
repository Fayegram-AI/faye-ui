import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export const distributionName = '@fayegram-ai/faye-ui';
export const distributionDirectory = 'packages/faye-ui';
export const moduleEntry = (name, key = '.') => `${distributionName}/${name}${key === '.' ? '' : key.slice(1)}`;

/** Remove workspace flags and scripts from the installable package. */
export function distributionManifest(manifest) {
    const { private: workspaceOnly, scripts, ...publicManifest } = manifest;
    return publicManifest;
}

/** Pack the compiled modules and consumer documentation in a temporary directory. */
export async function packDistribution(root, destination) {
    const source = path.join(root, distributionDirectory);
    const staging = await fs.mkdtemp(path.join(os.tmpdir(), 'faye-ui-package-'));
    try {
        const manifest = distributionManifest(JSON.parse(await fs.readFile(path.join(source, 'package.json'), 'utf8')));
        await fs.writeFile(path.join(staging, 'package.json'), JSON.stringify(manifest, null, 2) + '\n');
        for (const entry of ['dist', 'README.md', 'LICENSE'])
            await fs.cp(path.join(source, entry), path.join(staging, entry), { recursive: true });
        return JSON.parse(execFileSync('npm', ['pack', staging, '--ignore-scripts', '--pack-destination', destination, '--json'],
            { cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }));
    } finally {
        await fs.rm(staging, { recursive: true, force: true });
    }
}

/** Rewrite workspace references into self-references of the shipped package. */
export function distributionImports(source, modules) {
    const names = new Set(modules);
    // TypeScript can emit inferred import("workspace/subpath.js") references.
    // Generated JS entry keys are extensionless; CSS and relative imports retain
    // their real extensions. Normalize only known workspace references.
    return source.replace(/@fayegram-ai\/([a-z][a-z0-9-]*)(\/[^'"\s]*)?(?=['"])/g, (match, name, subpath = '') => names.has(name) ? `${distributionName}/${name}${subpath.replace(/\.js$/, '')}` : match);
}

const walk = async directory => (await Promise.all((await fs.readdir(directory, {withFileTypes:true})).map(entry => entry.isDirectory() ? walk(path.join(directory,entry.name)) : path.join(directory,entry.name)))).flat();
const relocate = (value, name) => typeof value === 'string'
    ? `./dist/${name}/${value.replace(/^\.\/dist\//, '')}`
    : Object.fromEntries(Object.entries(value).map(([condition,target]) => [condition,relocate(target,name)]));

/** Combine the compiled modules and generate the package export map. */
export async function buildDistribution(root, modules) {
    const directory = path.join(root, distributionDirectory);
    const manifest = JSON.parse(await fs.readFile(path.join(directory,'package.json'),'utf8'));
    const exports = {'./package.json':'./package.json'}, dependencies = {}, peers = {}, sideEffects = new Set(['**/*.css']);
    await fs.rm(path.join(directory,'dist'),{recursive:true,force:true});
    for (const name of modules) {
        const source = path.join(root,'packages',name);
        const module = JSON.parse(await fs.readFile(path.join(source,'package.json'),'utf8'));
        if (!module.private) throw Error(`Distribution module must be private: ${name}`);
        for (const [key,value] of Object.entries(module.exports)) {
            if (key === './package.json') continue;
            exports[`./${name}${key === '.' ? '' : key.slice(1)}`] = relocate(value,name);
        }
        for (const [dependency,version] of Object.entries(module.dependencies ?? {})) {
            if (modules.some(moduleName => dependency === `@fayegram-ai/${moduleName}`)) continue;
            if (dependencies[dependency] && dependencies[dependency] !== version) throw Error(`Conflicting dependency pin: ${dependency}`);
            dependencies[dependency] = version;
        }
        for (const [peer,version] of Object.entries(module.peerDependencies ?? {})) {
            if (peers[peer] && peers[peer] !== version) throw Error(`Conflicting peer range: ${peer}`);
            peers[peer] = version;
        }
        for (const entry of module.sideEffects || []) if (entry.startsWith('./dist/')) sideEffects.add(`./dist/${name}/${entry.slice(7)}`);
        for (const file of await walk(path.join(source,'dist'))) {
            if (file.endsWith('.map')) continue;
            const target = path.join(directory,'dist',name,path.relative(path.join(source,'dist'),file));
            await fs.mkdir(path.dirname(target),{recursive:true});
            if (/\.(?:js|ts|css)$/.test(file)) {
                const text = (await fs.readFile(file, 'utf8')).replace(/\r?\n\/\/# sourceMappingURL=[^\r\n]*(?=\r?\n?$)/, '');
                await fs.writeFile(target, distributionImports(text, modules));
            }
            else await fs.copyFile(file,target);
        }
    }
    Object.assign(manifest,{exports,dependencies,peerDependencies:peers,peerDependenciesMeta:{next:{optional:true}},sideEffects:[...sideEffects]});
    await fs.writeFile(path.join(directory,'package.json'),JSON.stringify(manifest,null,2)+'\n');
    return manifest;
}
