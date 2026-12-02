import './features.css'

/* ------------------------------------------------------------------ *
 * Spoofing card
 * ------------------------------------------------------------------ */

const spoofCard = document.querySelector('[data-spoof]')
const spoofToggle = spoofCard?.querySelector('[data-spoof-toggle]')
const spoofLabel = spoofCard?.querySelector('[data-spoof-label]')
const spoofFields = spoofCard
  ? {
      ip: spoofCard.querySelector('[data-spoof-ip]'),
      place: spoofCard.querySelector('[data-spoof-place]'),
      host: spoofCard.querySelector('[data-spoof-host]'),
    }
  : null

let exit = null
let spoofing = true

function placeFor(server) {
  if (!server || server.id === 'auto') return 'Nearest exit, chosen on connect'
  return `${server.name}, ${server.region}`
}

function paintSpoof() {
  if (!spoofFields) return

  const viewed = spoofing
    ? {
        ip: exit?.ip ?? '203.0.113.68',
        place: exit ? placeFor(exit) : 'Sydney, Australia',
        host: exit?.host ?? 'Oracle Cloud · Sydney',
      }
    : {
        ip: '203.0.113.7',
        place: 'Your city, as your provider lists it',
        host: 'Your own connection',
      }

  if (spoofFields.ip) spoofFields.ip.textContent = viewed.ip
  if (spoofFields.place) spoofFields.place.textContent = viewed.place
  if (spoofFields.host) spoofFields.host.textContent = viewed.host
  if (spoofLabel) spoofLabel.textContent = spoofing ? 'Spoofing on' : 'Spoofing off'
  spoofToggle?.setAttribute('aria-pressed', String(spoofing))
  spoofCard?.classList.toggle('is-off', !spoofing)
}

window.addEventListener('ginnel:server', (event) => {
  exit = event.detail
  paintSpoof()
})

spoofToggle?.addEventListener('click', () => {
  spoofing = !spoofing
  paintSpoof()
})

paintSpoof()

/* ------------------------------------------------------------------ *
 * Threat shield
 * ------------------------------------------------------------------ */

const shieldCard = document.querySelector('[data-shield]')
const shieldToggle = shieldCard?.querySelector('[data-shield-toggle]')
const shieldLabel = shieldCard?.querySelector('[data-shield-label]')
let shielding = true

function paintShield() {
  if (!shieldCard) return
  shieldCard.classList.toggle('is-off', !shielding)
  shieldToggle?.setAttribute('aria-pressed', String(shielding))
  if (shieldLabel) shieldLabel.textContent = shielding ? 'Filtering' : 'Off'
  shieldCard.querySelectorAll('[data-shield-state]').forEach((state) => {
    state.textContent = shielding ? 'Blocked' : 'Allowed'
  })
}

shieldToggle?.addEventListener('click', () => {
  shielding = !shielding
  paintShield()
})

paintShield()

/* ------------------------------------------------------------------ *
 * Download menu, read straight from GitHub Releases
 * ------------------------------------------------------------------ */

const RELEASES_API = 'https://api.github.com/repos/RipA1m/ginnel/releases?per_page=10'
const RELEASES_PAGE = 'https://github.com/RipA1m/ginnel/releases'

const PLATFORMS = [
  { label: 'macOS', pattern: /mac|darwin|\.dmg\b|\.pkg\b/i },
  { label: 'Windows', pattern: /windows|win64|win32|\.exe\b|\.msi\b/i },
  { label: 'Linux', pattern: /linux|\.appimage\b|\.deb\b|\.rpm\b/i },
  { label: 'Android', pattern: /android|\.apk\b/i },
  { label: 'iOS', pattern: /ios|\.ipa\b/i },
]

// Fetched fresh on every open so a newly tagged release shows up without a
// page reload; GitHub allows plenty of unauthenticated reads for one visitor.
function getReleases() {
  return fetch(RELEASES_API, {
    headers: { Accept: 'application/vnd.github+json' },
  }).then((response) => {
    if (!response.ok) throw new Error(`GitHub responded ${response.status}`)
    return response.json()
  })
}

function el(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text) node.textContent = text
  return node
}

function statusNote(className, text) {
  const node = el('p', className, text)
  node.setAttribute('role', 'status')
  return node
}

function link(className, href, text) {
  const node = el('a', className, text)
  node.href = href
  node.target = '_blank'
  node.rel = 'noreferrer noopener'
  return node
}

function humanSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return ''
  const mb = bytes / (1024 * 1024)
  if (mb >= 1) return `${mb.toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function latestRelease(releases) {
  const published = releases.filter((release) => !release.draft)
  const withAssets = published.filter((release) => (release.assets ?? []).length)
  return (
    withAssets.find((release) => !release.prerelease) ??
    withAssets[0] ??
    published.find((release) => !release.prerelease) ??
    published[0] ??
    null
  )
}

function renderMenu(menu, release) {
  menu.replaceChildren()

  if (!release) {
    menu.append(
      statusNote(
        'dl__empty',
        'No builds published yet. Reopen this menu once a release is tagged.',
      ),
    )
    menu.append(link('dl__all', RELEASES_PAGE, 'Releases on GitHub ↗'))
    return
  }

  const kind = release.prerelease ? 'pre-release' : 'release'
  menu.append(el('p', 'dl__head', `Latest ${kind} ${release.tag_name}`))
  if (release.published_at) {
    const when = new Date(release.published_at)
    menu.append(
      el(
        'p',
        'dl__sub',
        when.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }),
      ),
    )
  }

  const groups = PLATFORMS.map((platform) => ({ ...platform, assets: [] }))
  const other = []
  for (const asset of release.assets ?? []) {
    const match = groups.find((group) => group.pattern.test(asset.name))
    if (match) match.assets.push(asset)
    else other.push(asset)
  }

  const sections = groups.filter((group) => group.assets.length)
  if (other.length) sections.push({ label: 'Other files', assets: other })

  if (!sections.length) {
    menu.append(statusNote('dl__empty', 'This release has no files attached yet.'))
  }

  for (const section of sections) {
    menu.append(el('p', 'dl__label', section.label))
    for (const asset of section.assets) {
      const item = link('dl__item', asset.browser_download_url)
      item.title = asset.name
      item.append(el('span', 'dl__name', asset.name))
      const size = humanSize(asset.size)
      if (size) item.append(el('span', 'dl__size', size))
      menu.append(item)
    }
  }

  menu.append(link('dl__all', RELEASES_PAGE, 'All releases on GitHub ↗'))
}

function focusMenu(menu, trigger) {
  if (menu.hidden) return
  if (trigger && document.activeElement !== trigger) return
  menu.querySelector('a')?.focus()
}

// Keep the list inside the viewport: open downwards when there is room, flip
// above when there is not, and cap the height to the side it opens towards.
function placeMenu(entry) {
  const { menu, button } = entry
  if (!menu || !button || menu.hidden) return
  const margin = 10
  const rect = button.getBoundingClientRect()
  const below = window.innerHeight - rect.bottom - margin
  const above = rect.top - margin
  const cap = Math.min(560, window.innerHeight * 0.7)
  const natural = Math.min(menu.scrollHeight, cap)
  const openUp = natural > below && above > below
  menu.classList.toggle('is-up', openUp)
  const room = Math.max(140, openUp ? above : below)
  menu.style.maxHeight = `${Math.min(cap, room)}px`
}

const dropdowns = [...document.querySelectorAll('[data-dl]')].map((root) => ({
  root,
  button: root.querySelector('[data-dl-btn]'),
  menu: root.querySelector('[data-dl-menu]'),
}))

function closeDropdown(entry) {
  entry.menu.hidden = true
  entry.button.setAttribute('aria-expanded', 'false')
}

function closeAll(except) {
  for (const entry of dropdowns) {
    if (entry !== except && entry.button && entry.menu) closeDropdown(entry)
  }
}

async function openDropdown(entry) {
  const { menu } = entry
  if (!menu.hidden) return
  menu.hidden = false
  entry.button.setAttribute('aria-expanded', 'true')

  menu.replaceChildren(statusNote('dl__status', 'Reading GitHub Releases…'))
  placeMenu(entry)

  try {
    const releases = await getReleases()
    renderMenu(menu, latestRelease(releases))
    placeMenu(entry)
  } catch {
    menu.replaceChildren(
      statusNote('dl__status', 'Couldn’t reach GitHub. Try again in a moment.'),
    )
    menu.append(link('dl__all', RELEASES_PAGE, 'Open releases ↗'))
  }

  focusMenu(menu, entry.button)
}

for (const entry of dropdowns) {
  const { root, button, menu } = entry
  if (!button || !menu) continue

  entry.button.addEventListener('click', () => {
    if (menu.hidden) {
      closeAll(entry)
      openDropdown(entry)
    } else {
      closeDropdown(entry)
    }
  })

  root.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || menu.hidden) return
    closeDropdown(entry)
    button.focus()
    // Keep the header menu (and the focused trigger) where they are on mobile.
    event.stopPropagation()
  })

  menu.addEventListener('click', (event) => {
    if (!event.target.closest('a')) return
    closeDropdown(entry)
    // The link opens in a new tab; return focus to the visible trigger.
    button.focus()
  })
}

document.addEventListener('click', (event) => {
  for (const entry of dropdowns) {
    if (!entry.button || !entry.menu) continue
    if (!entry.root.contains(event.target) && !entry.menu.hidden) closeDropdown(entry)
  }
})

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return
  closeAll()
})

// The header menu can be closed without touching the download button; drop any
// open release list with it so it is not waiting open next time.
window.addEventListener('ginnel:close-menus', () => closeAll())

window.addEventListener('resize', () => {
  for (const entry of dropdowns) placeMenu(entry)
})
