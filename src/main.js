import './style.css'
import './features.js'

/* ------------------------------------------------------------------ *
 * Data
 * ------------------------------------------------------------------ */

const SERVERS = [
  { id: 'auto', name: 'Automatic', region: 'Nearest healthy node', code: 'AUTO', ms: null, ip: 'Assigned on connect', host: 'Nearest healthy node' },
  { id: 'syd', name: 'Sydney', region: 'Australia', code: 'SYD', ms: 9, ip: '203.0.113.68', host: 'Oracle Cloud · Sydney', provider: 'Oracle Cloud' },
  { id: 'mel', name: 'Melbourne', region: 'Australia', code: 'MEL', ms: 14, ip: '203.0.113.69', host: 'Oracle Cloud · Melbourne', provider: 'Oracle Cloud' },
  { id: 'sin', name: 'Singapore', region: 'Singapore', code: 'SIN', ms: 92, ip: '203.0.113.78', host: 'Ginnel edge · Singapore', soon: true },
  { id: 'nyc', name: 'New York', region: 'United States', code: 'NYC', ms: 210, ip: '203.0.113.77', host: 'Ginnel edge · New York', soon: true },
  { id: 'lon', name: 'London', region: 'United Kingdom', code: 'LON', ms: 245, ip: '203.0.113.71', host: 'Ginnel edge · London', soon: true },
  { id: 'ams', name: 'Amsterdam', region: 'Netherlands', code: 'AMS', ms: 250, ip: '203.0.113.72', host: 'Ginnel edge · Amsterdam', soon: true },
  { id: 'fra', name: 'Frankfurt', region: 'Germany', code: 'FRA', ms: 255, ip: '203.0.113.73', host: 'Ginnel edge · Frankfurt', soon: true },
  { id: 'zrh', name: 'Zurich', region: 'Switzerland', code: 'ZRH', ms: 260, ip: '203.0.113.74', host: 'Ginnel edge · Zurich', soon: true },
  { id: 'sto', name: 'Stockholm', region: 'Sweden', code: 'STO', ms: 270, ip: '203.0.113.75', host: 'Ginnel edge · Stockholm', soon: true },
  { id: 'lis', name: 'Lisbon', region: 'Portugal', code: 'LIS', ms: 280, ip: '203.0.113.76', host: 'Ginnel edge · Lisbon', soon: true },
]

const MODES = {
  automatic: {
    title: 'Automatic',
    body: 'The default. Ginnel measures the network on connect and takes the nearest healthy node, then leaves you alone.',
  },
  fastest: {
    title: 'Fastest',
    body: 'Latency wins every argument. Good for calls and games: the closest node with headroom takes the traffic, and the rest of the list is ignored.',
  },
  stealth: {
    title: 'Stealth',
    body: 'For networks that dislike tunnels. Traffic is shaped to look ordinary and the handshake is slowed down slightly, at the cost of a little speed.',
  },
}

/* ------------------------------------------------------------------ *
 * Connection panel
 * ------------------------------------------------------------------ */

const conn = document.querySelector('[data-conn]')

if (conn) {
  const dot = conn.querySelector('[data-conn-dot]')
  const stateEl = conn.querySelector('[data-conn-state]')
  const placeEl = conn.querySelector('[data-conn-place]')
  const serverEl = conn.querySelector('[data-conn-server]')
  const modeEl = conn.querySelector('[data-conn-mode]')
  const timerEl = conn.querySelector('[data-conn-timer]')
  const button = conn.querySelector('[data-conn-btn]')
  const routeArt = document.querySelector('[data-route-art]')
  const routeLabel = document.querySelector('[data-route-label]')

  const netCity = document.querySelector('[data-net-city]')
  const netRegion = document.querySelector('[data-net-region]')
  const netMode = document.querySelector('[data-net-mode]')
  const netNode = document.querySelector('[data-net-node]')
  const netStatus = document.querySelector('[data-net-status]')
  const netExit = document.querySelector('[data-net-exit]')

  let selected = SERVERS.find((server) => server.id === 'syd') ?? SERVERS[0]
  let mode = 'automatic'
  let status = 'off'
  let startedAt = 0
  let ticker = 0
  let pending = 0
  let lastSignal = ''

  const clock = (ms) => {
    const total = Math.max(0, Math.floor(ms / 1000))
    const minutes = String(Math.floor(total / 60)).padStart(2, '0')
    const seconds = String(total % 60).padStart(2, '0')
    return `${minutes}:${seconds}`
  }

  function paint() {
    const connected = status === 'on'
    const busy = status === 'connecting'

    if (dot) dot.className = `conn__dot${connected ? ' is-on' : ''}${busy ? ' is-busy' : ''}`
    if (stateEl) stateEl.textContent = connected ? 'Connected' : busy ? 'Connecting…' : 'Not connected'
    if (placeEl) placeEl.textContent = selected.region
    if (serverEl) serverEl.textContent = selected.name
    if (modeEl) modeEl.textContent = MODES[mode].title
    if (timerEl) timerEl.textContent = connected ? clock(Date.now() - startedAt) : '—'
    if (button) {
      button.textContent = connected ? 'Disconnect' : busy ? 'Connecting…' : 'Connect'
      // Keep the button focusable while the tunnel is coming up: disabling it
      // would drop keyboard focus to the document body mid-interaction.
      button.setAttribute('aria-busy', String(busy))
      button.setAttribute('aria-disabled', String(busy))
    }
    if (routeArt) routeArt.classList.toggle('is-live', connected)
    if (routeLabel) routeLabel.textContent = selected.code

    if (netCity) netCity.textContent = selected.name
    if (netRegion) netRegion.textContent = selected.ms ? `${selected.region} · ${selected.ms} ms` : selected.region
    if (netNode) netNode.textContent = selected.host
    if (netMode) netMode.textContent = MODES[mode].title
    if (netStatus) netStatus.textContent = connected ? 'Connected' : busy ? 'Connecting…' : 'Ready to connect'
    if (netExit) netExit.textContent = connected ? selected.name : '—'

    // The spoofing card lives outside this panel; tell it what the exit is.
    const signal = `${selected.id}|${mode}|${status}`
    if (signal !== lastSignal) {
      lastSignal = signal
      window.dispatchEvent(
        new CustomEvent('ginnel:server', { detail: { ...selected, mode: MODES[mode].title } }),
      )
    }
  }

  function startTicker() {
    window.clearInterval(ticker)
    ticker = window.setInterval(() => {
      if (status === 'on') paint()
    }, 1000)
  }

  function connect() {
    window.clearTimeout(pending)
    status = 'connecting'
    paint()
    pending = window.setTimeout(() => {
      status = 'on'
      startedAt = Date.now()
      paint()
      startTicker()
    }, 1100)
  }

  function disconnect() {
    window.clearTimeout(pending)
    window.clearInterval(ticker)
    status = 'off'
    paint()
  }

  button?.addEventListener('click', () => {
    if (status === 'connecting') return
    if (status === 'on') disconnect()
    else connect()
  })

  /* server list */
  const list = document.querySelector('[data-servers]')

  if (list) {
    const buttons = SERVERS.map((server) => {
      const item = document.createElement('button')
      item.type = 'button'
      item.className = `server${server.soon ? ' is-soon' : ''}`
      item.disabled = Boolean(server.soon)
      item.setAttribute('aria-pressed', String(server.id === selected.id))
      const badge = server.provider ? `<span class="server__badge">${server.provider}</span>` : ''
      item.innerHTML = `
        <span class="server__name">${server.name}${badge}</span>
        <span class="server__region">${server.region}</span>
        <span class="server__ms${server.soon ? ' server__soon' : ''}">${
          server.soon ? 'Coming soon' : server.ms ? server.ms + ' ms' : 'auto'
        }</span>
      `
      item.addEventListener('click', () => {
        if (server.soon) return
        selected = server
        buttons.forEach((other, index) => {
          other.setAttribute('aria-pressed', String(SERVERS[index].id === server.id))
        })
        paint()
      })
      list.append(item)
      return item
    })
  }

  /* route modes */
  const modeBox = document.querySelector('[data-modes]')
  const modeTitle = document.querySelector('[data-mode-title]')
  const modeBody = document.querySelector('[data-mode-body]')

  if (modeBox) {
    const tabs = Array.from(modeBox.querySelectorAll('[data-mode]'))

    const chooseMode = (key) => {
      if (!MODES[key]) return
      mode = key
      tabs.forEach((tab) => {
        tab.setAttribute('aria-pressed', String(tab.dataset.mode === key))
      })
      if (modeTitle) modeTitle.textContent = MODES[key].title
      if (modeBody) modeBody.textContent = MODES[key].body
      paint()
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => chooseMode(tab.dataset.mode))
      tab.addEventListener('keydown', (event) => {
        const index = tabs.indexOf(tab)
        let next = null
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length
        else if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = tabs.length - 1
        if (next === null) return
        event.preventDefault()
        chooseMode(tabs[next].dataset.mode)
        tabs[next].focus()
      })
    })
  }

  paint()
}

/* ------------------------------------------------------------------ *
 * FAQ
 * ------------------------------------------------------------------ */

document.querySelectorAll('[data-faq] .faq__q').forEach((question) => {
  question.addEventListener('click', () => {
    const answer = question.nextElementSibling
    const open = question.getAttribute('aria-expanded') === 'true'
    question.setAttribute('aria-expanded', String(!open))
    if (answer) answer.hidden = open
  })
})

/* ------------------------------------------------------------------ *
 * Hero parallax
 * ------------------------------------------------------------------ */

const hero = document.querySelector('[data-hero]')
const alley = document.querySelector('[data-alley]')
const calm = window.matchMedia('(prefers-reduced-motion: reduce)')

if (hero && alley && !calm.matches && window.matchMedia('(pointer: fine)').matches) {
  let frame = 0
  let targetX = 0
  let targetY = 0

  hero.addEventListener('pointermove', (event) => {
    const rect = hero.getBoundingClientRect()
    targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2
    targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2

    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      alley.style.setProperty('--mx', targetX.toFixed(3))
      alley.style.setProperty('--my', targetY.toFixed(3))
    })
  })

  hero.addEventListener('pointerleave', () => {
    alley.style.setProperty('--mx', '0')
    alley.style.setProperty('--my', '0')
  })
}

/* ------------------------------------------------------------------ *
 * Chrome: menu, header state, reveals
 * ------------------------------------------------------------------ */

const nav = document.querySelector('[data-nav]')
const navToggle = document.querySelector('[data-nav-toggle]')

function setNav(open) {
  if (!nav || !navToggle) return
  nav.classList.toggle('is-open', open)
  navToggle.setAttribute('aria-expanded', String(open))
  if (!open) window.dispatchEvent(new Event('ginnel:close-menus'))
}

navToggle?.addEventListener('click', () => {
  setNav(navToggle.getAttribute('aria-expanded') !== 'true')
})

nav?.addEventListener('click', (event) => {
  if (event.target instanceof HTMLAnchorElement) setNav(false)
})

const header = document.querySelector('[data-header]')
const updateHeader = () => {
  header?.toggleAttribute('data-scrolled', window.scrollY > 8)
}
updateHeader()
window.addEventListener('scroll', updateHeader, { passive: true })

const revealItems = document.querySelectorAll('[data-reveal]')

if (calm.matches || !('IntersectionObserver' in window)) {
  revealItems.forEach((item) => item.classList.add('is-visible'))
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
  )

  revealItems.forEach((item) => observer.observe(item))
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setNav(false)
})

// Tells the inline guard in index.html that the module ran to completion, so
// the scroll-reveal content is never left hidden by a failed script.
window.__ginnelReady = true
