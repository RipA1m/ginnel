# Ginnel

A VPN landing page — one page, hand-written HTML, CSS and JavaScript. No
framework, no accounts, no database.

**Live (automatic, straight from this repo):** <https://ripa1m.github.io/ginnel/>
**Mirror:** <https://ginnel-gk6u8s.freebuff.site>

The connection panel and the app preview are interface previews:
pressing Connect runs a state machine on the page and opens no tunnel. The
preview switches between phone, tablet, laptop and desktop frames; the larger
frames scale to fit their column and hand their controls back to the phone
when they get too small to use. The network latencies and the FAQ are
placeholder copy until the public numbers land — edit `SERVERS` in `src/main.js` and the questions in `index.html` when
they do. The app preview reads the public GitHub Releases feed when it scrolls
into view, so a public beta published in this repository is named there without
a code change; a release kept in a private repository is neither named nor
linked.

## How an edit goes live

`main` is the source of truth. A push to it is all that is needed:

1. Edit the files and check the result with `bun run dev`.
2. Commit and push to `main`.
3. `.github/workflows/deploy.yml` runs on GitHub Actions: it installs with Bun,
   builds `dist/`, publishes it to GitHub Pages, then checks the live page for
   its title. Usually live in about a minute; progress is under the repo's
   **Actions** tab.
4. Confirm the new words are actually served:

   ```sh
   curl -s https://ripa1m.github.io/ginnel/ | grep -c 'your new words'
   ```

No manual build, upload or click is involved. A failed build or a failed live
check leaves the previous deployment serving.

### The Freebuff mirror

<https://ginnel-gk6u8s.freebuff.site> serves the same source, but Freebuff Sites
has no Git connection, CLI or deploy token, so it cannot watch this repo. That
copy is updated from a Freebuff chat by asking the agent to publish Ginnel,
which builds `dist/` and deploys `deploy.json`.

## Run it

```sh
bun install
bun run dev
```

Vite prints the local URL; the server binds to `127.0.0.1`.

## Build

```sh
bun run build     # writes dist/
bun run preview   # serves the built output
```

`vite.config.js` sets `base: './'`, so the same build works at a domain root
(Freebuff) and under the `/ginnel/` path GitHub Pages uses. The Bun version is
pinned in the workflow, Vite is pinned exactly in `package.json`, and
`bun.lock` is committed, so CI installs the same dependency tree every time
(`bun install --frozen-lockfile`).

## Where things live

- `index.html` — hero and connection panel, how it works, the app-preview
  stage, network list, spoofing and threat-shield cards, privacy cards, route
  modes, FAQ, call to action and the header download menu.
- `src/style.css` — the whole look: night palette, the brick alley, the
  connection panel, responsive rules.
- `src/main.js` — `SERVERS` and `MODES` data plus the connection state machine,
  server picker, route-mode tabs, FAQ accordion, hero parallax and menu.
- `src/features.js` — spoofing and shield toggles, plus the GitHub Releases
  download menu (the header and call-to-action menus share it).
- `src/features.css` — styles for the download menu, Oracle Cloud badges and
  the two protection cards.
- `src/releases.js` — the public GitHub Releases reader shared by the download
  menu and the app preview.
- `src/emulator.js` — the app preview: device switcher, connection state,
  tabs, AU-only exits, accessibility switches and the GitHub Releases status
  line.
- `src/emulator.css` — the phone, tablet, laptop and desktop frames; the app's
  compact and sidebar layouts; and its responsive, large text, high-contrast
  and reduced-motion states.
- `.github/workflows/deploy.yml` — build, publish and live check.
- `worker/index.js` + `deploy.json` — the Freebuff Sites asset worker.
