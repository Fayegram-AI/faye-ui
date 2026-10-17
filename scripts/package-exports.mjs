/** Derive public exports from this build's files; never retain deleted entrypoints. */
export function packageExports(files) {
    const exports = { './package.json': './package.json' };
    const put = (key, value) => {
        if (Object.hasOwn(exports, key))
            throw new Error(`Duplicate public package entry: ${key}`);
        exports[key] = value;
    };
    for (const input of [...files].sort()) {
        const file = input.replaceAll('\\', '/');
        if (file.startsWith('/') || file.split('/').some(segment => segment === '..' || !segment))
            throw new Error(`Invalid source path: ${input}`);
        const privateFile = file.split('/').some(segment => segment.startsWith('_'));
        if (/\.d\.ts$/.test(file) || privateFile)
            continue;
        if (/\.tsx?$/.test(file) && !file.includes('/')) {
            const name = file.replace(/\.tsx?$/, '');
            put(name === 'index' ? '.' : `./${name}`, {
                types: `./dist/${name}.d.ts`,
                'faye-ui-ssr': `./dist/server/${name}.js`,
                default: `./dist/${name}.js`,
            });
        }
        else if (/\.(?:css|json)$/.test(file))
            put(`./${file}`, `./dist/${file}`);
    }
    return exports;
}
