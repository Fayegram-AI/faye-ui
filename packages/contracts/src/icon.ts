/** Portable icon data. Structurally accepts upstream Lucide data without React. */
export type IconAttribute = string | number | boolean;
export type IconAttributes = Readonly<Record<string, IconAttribute>>;
export type IconNode = readonly [tag: string, attributes: IconAttributes, children?: readonly IconNode[]];
export interface IconDefinition {
    readonly name?: string;
    readonly aliases?: readonly string[];
    readonly node: readonly IconNode[];
    readonly size?: number;
    readonly width?: number;
    readonly height?: number;
    readonly viewBox?: readonly [number, number, number, number];
    readonly defaults?: IconAttributes;
    readonly rtl?: 'none' | 'mirror';
}

const tags = new Set(['g', 'path', 'circle', 'rect', 'line', 'ellipse', 'polyline', 'polygon']);
const drawing = ['fill', 'stroke', 'strokeWidth', 'strokeLinecap', 'strokeLinejoin', 'fillRule', 'clipRule', 'opacity', 'fillOpacity', 'strokeOpacity', 'strokeDasharray', 'strokeDashoffset', 'vectorEffect'];
const attributes = new Set(['key', 'd', 'cx', 'cy', 'r', 'x', 'y', 'width', 'height', 'rx', 'ry', 'x1', 'x2', 'y1', 'y2', 'points', 'transform', 'className', ...drawing]);
const rootProperties = new Set(['name', 'aliases', 'node', 'size', 'width', 'height', 'viewBox', 'defaults', 'rtl']);
/** Converts ordinary SVG attribute spellings to their React equivalents. */
export function iconAttributeName(name: string): string {
    return name === 'class' ? 'className' : name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
}
/** Validate authored/imported definitions. No XML, event handlers or resource references. */
export function validateIconDefinition<T extends IconDefinition>(icon: T): T {
    const fail = (path: string): never => { throw new TypeError(`Invalid icon definition: ${path}`); };
    const checkData = (value: unknown, path: string, array = false) => {
        if (!value || typeof value !== 'object') return fail(path);
        const prototype = Object.getPrototypeOf(value);
        const native = array ? Array : Object;
        let plain = prototype === native.prototype || !array && prototype === null;
        if (!plain && prototype) {
            const constructor = Object.getOwnPropertyDescriptor(prototype, 'constructor')?.value;
            plain = typeof constructor === 'function' && Function.prototype.toString.call(constructor) === Function.prototype.toString.call(native) && constructor.prototype === prototype;
        }
        if (Array.isArray(value) !== array || !plain) fail(`nonplain ${path}`);
        const keys = Reflect.ownKeys(value);
        if (Array.isArray(value) && keys.length !== value.length + 1) fail(`sparse or decorated ${path}`);
        for (const key of keys) {
            if (array && key === 'length') continue;
            const property = Object.getOwnPropertyDescriptor(value, key)!;
            if (typeof key !== 'string' || array && !/^(0|[1-9]\d*)$/.test(key) || !property.enumerable || !('value' in property)) fail(`nonportable ${path}`);
        }
    };
    checkData(icon, 'expected a plain object');
    if (Object.keys(icon).some(key => !rootProperties.has(key))) fail('unknown root property');
    if (icon.name !== undefined && (typeof icon.name !== 'string' || !icon.name.length)) fail('name');
    if (icon.aliases !== undefined) {
        checkData(icon.aliases, 'aliases', true);
        if (icon.aliases.some(alias => typeof alias !== 'string')) fail('aliases');
    }
    for (const key of ['size', 'width', 'height'] as const)
        if (icon[key] !== undefined && (!Number.isFinite(icon[key]) || icon[key]! <= 0)) fail(key);
    if (icon.size !== undefined && (icon.width !== undefined || icon.height !== undefined)) fail('use size or width/height');
    if ((icon.width === undefined) !== (icon.height === undefined)) fail('width/height must be paired');
    if (icon.viewBox !== undefined) {
        checkData(icon.viewBox, 'viewBox', true);
        if (icon.viewBox.length !== 4 || icon.viewBox.some(n => !Number.isFinite(n)) || icon.viewBox[2] <= 0 || icon.viewBox[3] <= 0) fail('viewBox');
    }
    if (icon.rtl !== undefined && !['none', 'mirror'].includes(icon.rtl)) fail('rtl');
    const checkAttributes = (value: IconAttributes, root: boolean) => {
        checkData(value, 'attributes');
        for (const [name, entry] of Object.entries(value)) {
            const normalized = iconAttributeName(name);
            if (!(root ? drawing.includes(normalized) : attributes.has(normalized))) fail(`unsupported attribute ${name}`);
            if (!['string', 'number', 'boolean'].includes(typeof entry) || typeof entry === 'number' && !Number.isFinite(entry)) fail(`nonportable attribute ${name}`);
            if (typeof entry === 'string' && (entry.length > 65536 || /url\s*\(/i.test(entry))) fail(`resource reference or oversized attribute ${name}`);
        }
    };
    if (icon.defaults !== undefined) checkAttributes(icon.defaults, true);
    let count = 0;
    const visit = (nodes: readonly IconNode[], depth: number) => {
        checkData(nodes, 'node list', true);
        if (!nodes.length || depth > 16) fail('node list');
        for (const node of nodes) {
            checkData(node, 'node', true);
            if (++count > 512 || node.length < 2 || node.length > 3 || !tags.has(node[0])) fail('unsupported node');
            checkAttributes(node[1], false);
            if (node[2] !== undefined) {
                if (node[0] !== 'g') fail('only groups accept children');
                visit(node[2], depth + 1);
            }
        }
    };
    visit(icon.node, 0);
    return icon;
}
