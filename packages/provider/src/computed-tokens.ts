/** Read actual scoped CSS-variable values for optional non-CSS renderers. Browser-only, explicit and side-effect free. */
export function readComputedTokens<const Names extends readonly string[]>(element: Element, names: Names): Readonly<Record<Names[number], string>> {
    if (names.length > 512)
        throw new Error('A token snapshot is limited to 512 named tokens');
    const view = element.ownerDocument.defaultView;
    if (!view)
        throw new Error('A live owner document is required');
    const style = view.getComputedStyle(element);
    const values: Record<string, string> = {};
    for (const name of names) {
        if (!/^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/.test(name))
            throw new Error(`Invalid token name: ${name}`);
        values[name] = style.getPropertyValue('--faye-ui-' + name.replaceAll('.', '-')).trim();
    }
    return Object.freeze(values) as Readonly<Record<Names[number], string>>;
}
