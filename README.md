# Ginnel

A field guide to the narrow ways between buildings — one page, hand-written HTML,
CSS and JavaScript. No framework, no accounts, no database.

Live: <https://ginnel-gk6u8s.freebuff.site>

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

## How an edit gets published

`main` on [RipA1m/ginnel](https://github.com/RipA1m/ginnel) is the source of
truth; <https://ginnel-gk6u8s.freebuff.site> serves the built copy of it.

1. Edit the files and check the result locally with `bun run dev`.
2. Run `bun run build` — it should exit cleanly and rewrite `dist/`.
3. Commit and push to `main`.
4. Publish: in Freebuff, ask the agent to publish Ginnel, or press Publish in
   the Sites panel. That builds `dist/` and deploys `deploy.json` to the
   production environment.
5. Confirm the new words are live, not cached old ones:

   ```sh
   curl -s https://ginnel-gk6u8s.freebuff.site/ | grep -c 'your new words'
   ```

**A push on its own does not update the live site.** Freebuff Sites has no Git
connection, no CLI, no deploy token and no headless mode: publication only
happens through the Freebuff agent or the Publish button, which upload a local
build. Step 4 is therefore one extra message per change — not a manual build,
and not a manual upload.

The repo stays in step with the deployment because production is a build of the
committed source: nothing is edited in the browser or in the hosting panel.

## Where things live

- `index.html` — all the copy and markup: hero, the twelve-names explorer, the
  anatomy diagram, the dusk lamp section and the field notes.
- `src/style.css` — the whole look: night palette, brick and cobble textures,
  the perspective alley, responsive rules.
- `src/main.js` — the interactions: regional-name tabs, anatomy hotspots, hero
  parallax, the cursor lamp, menu and scroll reveals. The `PLACES` and
  `FEATURES` objects at the top are the editable content.
