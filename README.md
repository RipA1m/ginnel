# Ginnel

A field guide to the narrow ways between buildings — one page, hand-written HTML,
CSS and JavaScript. No framework, no accounts, no database.

**Live (automatic, straight from this repo):** <https://ripa1m.github.io/ginnel/>
**Mirror:** <https://ginnel-gk6u8s.freebuff.site>

## How an edit goes live

`main` is the source of truth. A push to it is all that is needed:

1. Edit the files and check the result with `bun run dev`.
2. Commit and push to `main`.
3. `.github/workflows/deploy.yml` runs on GitHub Actions: it installs with Bun,
   builds `dist/`, and publishes it to GitHub Pages. Usually live in about a
   minute; progress is under the repo's **Actions** tab.
4. Confirm the new words are actually served:

   ```sh
   curl -s https://ripa1m.github.io/ginnel/ | grep -c 'your new words'
   ```

No manual build, upload or click is involved. If a run fails, the site keeps
serving the last good deployment.

### The Freebuff mirror

<https://ginnel-gk6u8s.freebuff.site> serves the same source, but Freebuff Sites
has no Git connection, CLI or deploy token, so it cannot watch this repo. That
copy is updated from a Freebuff chat by asking the agent to publish Ginnel,
which builds `dist/` and deploys `deploy.json`. Use it as a spare address, not
as the maintenance path.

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

`vite.config.js` sets `base: './'`, so the same build works at a domain root
(Freebuff) and under the `/ginnel/` path GitHub Pages uses.

## Where things live

- `index.html` — all the copy and markup: hero, the twelve-names explorer, the
  anatomy diagram, the dusk lamp section and the field notes.
- `src/style.css` — the whole look: night palette, brick and cobble textures,
  the perspective alley, responsive rules.
- `src/main.js` — the interactions: regional-name tabs, anatomy hotspots, hero
  parallax, the cursor lamp, menu and scroll reveals. The `PLACES` and
  `FEATURES` objects at the top are the editable content.
- `.github/workflows/deploy.yml` — the build-and-publish job for GitHub Pages.
- `worker/index.js` + `deploy.json` — the Freebuff Sites asset worker.
