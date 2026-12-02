# Ginnel

A field guide to the narrow ways between buildings — one page, hand-written HTML,
CSS and JavaScript. No framework, no accounts, no database.

## Run it

```sh
bun install
bun run dev
```

Vite prints the local URL. The server binds to `0.0.0.0` so it also works inside
a hosted preview.

## Build

```sh
bun run build     # writes dist/
bun run preview   # serves the built output
```

`deploy.json` deploys `dist/` to Freebuff Sites through the tiny asset worker in
`worker/index.js`, which serves everything via the platform `ASSETS` binding.

## Where things live

- `index.html` — all the copy and markup: hero, the twelve-names explorer, the
  anatomy diagram, the dusk lamp section and the field notes.
- `src/style.css` — the whole look: night palette, brick and cobble textures,
  the perspective alley, responsive rules.
- `src/main.js` — the interactions: regional-name tabs, anatomy hotspots, hero
  parallax, the cursor lamp, menu and scroll reveals. The `PLACES` and
  `FEATURES` objects at the top are the editable content.
