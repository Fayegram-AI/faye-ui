# Contributing to Faye UI

## Set up

Use Node.js 24 for local development. The test tools also support Node.js 22.13 or newer on the 22.x line and Node.js 26 or later. From the repository root, run the following commands.

```sh
npm ci
npm run check
```

The checks build the library and its declarations, verify generated files, type-check package usage, and run the unit and React tests. After the build, use `npm run test:unit` or `npm run test:react` for a focused change.

## Work on a component

Edit the source in `packages/<module>/src`. Component styles control the space inside a component. Layouts control the space between siblings. Keep keyboard navigation, focus, text direction and reduced motion in mind when changing behavior.

Add a focused test that demonstrates the behavior people will see. Describe how to try the change and include a short example when adding an API. Preserve the license notices for any artwork.

Use `npm run generate` to update generated CSS, token definitions, visual variant types and module documentation. Regenerate the control glyphs from the pinned Lucide dependency with the same command. Review the resulting diff and run `npm run check` again.

## Test in a browser

Install the Playwright browsers before the first run.

```sh
npx playwright install chromium firefox webkit
npm run test:browser
npm run test:rsc
```

Browser tests exercise components with and without a global reset, and check interaction before and after server-rendered markup hydrates. Pass a file or a project to narrow the run, for example `npm run test:browser -- picker-attachment --project=chromium`. The separate Next.js test checks a server-rendered page with a client dialog.

## Try the package in an application

Run `npm run archive` to build an installable archive in `dist/`. Install the resulting `.tgz` file in a React project and follow the [installation guide](https://faye-ui.fayegram.com/docs/installation/). Use the package imports shown in the [README](README.md).
