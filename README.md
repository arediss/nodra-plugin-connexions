# nodra-plugin-connexions

A side panel listing every connection in the diagram, with focus/zoom.

It adds a right-side **Connexions** panel that shows a table of every link in the
current diagram (source block → target block, plus its semantic kind). Clicking a
row highlights the link and its two endpoint blocks and frames them in the
viewport, so you can quickly hop between connections.

A plugin for [Nodra](https://github.com/arediss/Nodra).

## Install

In Nodra, open **Settings → Plugins** and add this plugin, or install it from the
plugin registry.

## Build

```sh
npm i && npm run build
```

This produces a self-contained `dist/` and a `plugin.zip` artifact (React,
`@xyflow/react` and `@iconify/react` are provided by the host at runtime and are
not bundled).

## License

MIT — see [LICENSE](./LICENSE).
