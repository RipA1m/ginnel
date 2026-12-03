import './emulator.css'
import { fetchReleases } from './releases.js'

/* ------------------------------------------------------------------ *
 * Mini app emulator
 *
 * A multi-device interface preview inside the page. It keeps its own
 * state, opens no tunnel, and is fully operable with a keyboard.
 * ------------------------------------------------------------------ */

const app = document.querySelector('[data-app]')

if (app) {
  const SERVERS = {
    auto: {
      name: 'Automatic',
      assigned: 'Sydney',
      host: 'Sydney · Oracle Cloud',
      ms: 9,
      ip: '203.0.113.68',
    },
    syd: {
      name: 'Sydney',
      assigned: 'Sydney',
      host: 'Oracle Cloud · Sydney',
      ms: 9,
      ip: '203.0.113.68',
    },
    mel: {
      name: 'Melbourne',
      assigned: 'Melbourne',
      host: 'Oracle Cloud · Melbourne',
      ms: 14,
      ip: '203.0.113.69',
    },
  }

  const MODES = {
    automatic: 'Automatic',
    fastest: 'Fastest',
    stealth: 'Stealth',
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

  let exitKey = 'syd'
  let mode = 'automatic'
  let connected = false
  let connecting = false
  let startedAt = 0
  let ticker = 0
  let pending = 0
  let spoofing = true
  let shielding = true
  let large = false
  let contrast = false
  let calm = reducedMotion.matches
  let deviceTimer = 0
  let deviceMini = false

  const live = app.querySelector('[data-app-live]')
  const dot = app.querySelector('[data-app-dot]')
  const power = app.querySelector('[data-app-power]')
  const powerLabel = app.querySelector('[data-app-power-label]')
  const exitName = app.querySelector('[data-app-exit]')
  const exitMeta = app.querySelector('[data-app-meta]')
  const modeText = app.querySelector('[data-app-mode]')
  const modeSelect = app.querySelector('[data-app-mode-select]')
  const timer = app.querySelector('[data-app-timer]')
  const ip = app.querySelector('[data-app-ip]')
  const spoofToggle = app.querySelector('[data-app-spoof]')
  const shieldToggle = app.querySelector('[data-app-shield]')
  const shieldLabel = app.querySelector('[data-app-shield-label]')
  const checks = [...app.querySelectorAll('[data-app-check]')]
  const exitButtons = [...app.querySelectorAll('[data-app-exit-option]')]
  const largeToggle = app.querySelector('[data-app-large]')
  const contrastToggle = app.querySelector('[data-app-contrast]')
  const calmToggle = app.querySelector('[data-app-calm]')
  const tabs = [...app.querySelectorAll('[data-app-tab]')]
  const panels = [...app.querySelectorAll('[data-app-panel]')]
  const device = document.querySelector('.device[data-device]')
  const deviceFit = document.querySelector('[data-device-fit]')
  const deviceButtons = [...document.querySelectorAll('[data-device-option]')]
  const deviceKeys = deviceButtons.map((button) => button.dataset.deviceOption)
  const deviceLive = document.querySelector('[data-device-live]')
  const deviceNote = document.querySelector('[data-device-note]')
  let lastFitWidth = 0

  const clock = (ms) => {
    const total = Math.max(0, Math.floor(ms / 1000))
    const minutes = String(Math.floor(total / 60)).padStart(2, '0')
    const seconds = String(total % 60).padStart(2, '0')
    return `${minutes}:${seconds}`
  }

  function paint() {
    const server = SERVERS[exitKey]
    const name = server.assigned

    const status = connecting
      ? 'Connecting…'
      : connected
        ? `Connected · ${name}`
        : 'Not connected'

    if (live && live.textContent !== status) live.textContent = status
    if (dot) dot.className = `app__dot${connected ? ' is-on' : ''}`
    app.classList.toggle('is-on', connected)
    app.classList.toggle('is-busy', connecting)

    if (power) {
      power.setAttribute('aria-pressed', String(connected))
      power.setAttribute('aria-busy', String(connecting))
      power.setAttribute(
        'aria-label',
        connected ? 'Disconnect' : connecting ? 'Connecting' : `Connect${exitKey === 'auto' ? '' : ' to ' + server.name}`,
      )
    }
    if (powerLabel) {
      powerLabel.textContent = connected ? 'Disconnect' : connecting ? 'Connecting…' : 'Connect'
    }

    if (exitName) exitName.textContent = server.name
    if (exitMeta) {
      exitMeta.textContent =
        exitKey === 'auto'
          ? `Nearest: ${server.host} · ${server.ms} ms`
          : `${server.host} · ${server.ms} ms`
    }

    if (modeText) modeText.textContent = MODES[mode]
    if (modeSelect) modeSelect.value = mode

    if (timer) timer.textContent = connected ? clock(Date.now() - startedAt) : '—'

    if (ip) ip.textContent = spoofing ? server.ip : '203.0.113.7'
    if (spoofToggle) spoofToggle.setAttribute('aria-pressed', String(spoofing))

    if (shieldToggle) shieldToggle.setAttribute('aria-pressed', String(shielding))
    if (shieldLabel) shieldLabel.textContent = shielding ? 'Filtering DNS' : 'Off'
    for (const check of checks) check.textContent = shielding ? 'Blocked' : 'Allowed'

    for (const button of exitButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.appExitOption === exitKey))
    }

    app.classList.toggle('is-large', large)
    app.classList.toggle('is-contrast', contrast)
    app.classList.toggle('is-calm', calm)
    if (largeToggle) largeToggle.setAttribute('aria-pressed', String(large))
    if (contrastToggle) contrastToggle.setAttribute('aria-pressed', String(contrast))
    if (calmToggle) calmToggle.setAttribute('aria-pressed', String(calm))
    // The calm switch belongs to the app, but the frame fade sits outside it.
    if (device) device.classList.toggle('is-calm', calm)
  }

  function startTicker() {
    window.clearInterval(ticker)
    ticker = window.setInterval(() => {
      if (connected && timer) timer.textContent = clock(Date.now() - startedAt)
    }, 1000)
  }

  function beginConnect() {
    window.clearTimeout(pending)
    window.clearInterval(ticker)
    connecting = true
    connected = false
    paint()
    pending = window.setTimeout(() => {
      connecting = false
      connected = true
      startedAt = Date.now()
      paint()
      startTicker()
    }, 900)
  }

  function disconnect() {
    window.clearTimeout(pending)
    window.clearInterval(ticker)
    connecting = false
    connected = false
    paint()
  }

  power?.addEventListener('click', () => {
    if (connecting) return
    if (connected) disconnect()
    else beginConnect()
  })

  for (const button of exitButtons) {
    button.addEventListener('click', () => {
      const next = button.dataset.appExitOption
      if (!SERVERS[next] || next === exitKey) return
      exitKey = next
      // Changing the exit while connected re-establishes the session, rather
      // than pretending the old session simply changed city.
      if (connected) beginConnect()
      else paint()
    })
  }

  modeSelect?.addEventListener('change', () => {
    if (!MODES[modeSelect.value]) return
    mode = modeSelect.value
    paint()
  })

  spoofToggle?.addEventListener('click', () => {
    spoofing = !spoofing
    paint()
  })

  shieldToggle?.addEventListener('click', () => {
    shielding = !shielding
    paint()
  })

  largeToggle?.addEventListener('click', () => {
    large = !large
    paint()
  })

  contrastToggle?.addEventListener('click', () => {
    contrast = !contrast
    paint()
  })

  calmToggle?.addEventListener('click', () => {
    calm = !calm
    paint()
  })

  /* Tabs: automatic activation, arrows move between them, Home/End jump. */
  function showTab(key, moveFocus = false) {
    for (const tab of tabs) {
      const selected = tab.dataset.appTab === key
      tab.setAttribute('aria-selected', String(selected))
      tab.tabIndex = selected ? 0 : -1
      if (selected && moveFocus) tab.focus()
    }
    for (const panel of panels) {
      panel.hidden = panel.dataset.appPanel !== key
    }
  }

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => showTab(tab.dataset.appTab))
    tab.addEventListener('keydown', (event) => {
      let next = null
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length
      else if (event.key === 'Home') next = 0
      else if (event.key === 'End') next = tabs.length - 1
      if (next === null) return
      event.preventDefault()
      showTab(tabs[next].dataset.appTab, true)
    })
  }

  /* Keep keyboard focus visible: both the page and the panel can scroll. */
  app.addEventListener('focusin', (event) => {
    const target = event.target
    if (!(target instanceof HTMLElement)) return
    if (!target.closest('[data-app-panel]') || !target.matches(':focus-visible')) return
    // Instant, not the page's smooth default: a focused control must never be
    // left under the sticky header while a scroll animation runs.
    target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
  })

  paint()

  /* ------------------------------------------------------------------ *
   * Device switcher: one app, four frames. The app state is untouched, so a
   * session started on the phone is still there on the desktop.
   * ------------------------------------------------------------------ */

  /* The phone reflows to the column. The larger frames are laid out at their
     design width and scaled down, so no panel gets squeezed into a short
     landscape window on a phone-sized screen. */
  function announceDevice() {
    if (!deviceLive) return
    const key = device.dataset.device
    const message = deviceMini
      ? `Shown on the ${key} preview, scaled down. Choose Phone to use the controls.`
      : `Shown on the ${key} preview.`
    if (deviceLive.textContent !== message) deviceLive.textContent = message
  }

  function fitDevice(announce = true) {
    if (!device || !deviceFit) return
    const phone = device.dataset.device === 'phone'
    device.classList.toggle('is-fitted', !phone)

    const available = deviceFit.clientWidth || device.offsetWidth
    const width = device.offsetWidth || 1
    const scale = phone ? 1 : Math.min(1, available / width)

    if (phone) device.style.removeProperty('--fit-scale')
    else device.style.setProperty('--fit-scale', scale.toFixed(4))

    deviceFit.style.height = `${Math.ceil(device.offsetHeight * scale)}px`

    // A miniature computer is a picture, not a usable control surface. Keep its
    // app out of the tab order and say where the real controls are.
    const wasMini = deviceMini
    const hadFocus = app.contains(document.activeElement)
    deviceMini = !phone && scale < 0.75
    app.inert = deviceMini
    if (deviceNote) deviceNote.hidden = !deviceMini

    if (wasMini !== deviceMini) {
      // Setting inert can strand focus on a control that no longer works.
      if (deviceMini && hadFocus) {
        deviceButtons
          .find((button) => button.getAttribute('aria-checked') === 'true')
          ?.focus()
      }
      // Resizes take this path; a device switch passes announce=false and
      // announces once after its own state is in place.
      if (announce) announceDevice()
    }
  }

  function showDevice(key, moveFocus = false, announce = true, animate = true) {
    if (!device || !deviceKeys.includes(key)) return
    // Pressing the checked device again should not replay the entrance or
    // repeat the announcement. animate is false for the first, silent setup.
    if (device.dataset.device === key && animate) return
    device.dataset.device = key
    device.setAttribute('aria-label', `Ginnel app interface preview on a ${key}`)
    fitDevice(false)

    for (const button of deviceButtons) {
      const selected = button.dataset.deviceOption === key
      button.setAttribute('aria-checked', String(selected))
      button.tabIndex = selected ? 0 : -1
      if (selected && moveFocus) button.focus()
    }

    if (animate) {
      device.classList.remove('is-switching')
      // Reading layout restarts the frame animation on every press.
      void device.offsetWidth
      device.classList.add('is-switching')
      window.clearTimeout(deviceTimer)
      deviceTimer = window.setTimeout(() => device.classList.remove('is-switching'), 360)
    }

    if (announce) announceDevice()
  }

  for (const [index, button] of deviceButtons.entries()) {
    button.addEventListener('click', () => showDevice(button.dataset.deviceOption))
    button.addEventListener('keydown', (event) => {
      let next = null
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        next = (index + 1) % deviceButtons.length
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        next = (index - 1 + deviceButtons.length) % deviceButtons.length
      } else if (event.key === 'Home') {
        next = 0
      } else if (event.key === 'End') {
        next = deviceButtons.length - 1
      }
      if (next === null) return
      event.preventDefault()
      showDevice(deviceButtons[next].dataset.deviceOption, true)
    })
  }

  showDevice('phone', false, false, false)

  // Window resize alone can miss a column that changes without the window
  // (a sidebar opening, a breakpoint reflow). Watch the width, not the height:
  // fitDevice writes the height and would otherwise observe itself.
  if ('ResizeObserver' in window && deviceFit) {
    const fitObserver = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0
      if (Math.abs(width - lastFitWidth) < 0.5) return
      lastFitWidth = width
      fitDevice()
    })
    fitObserver.observe(deviceFit)
  }

  window.addEventListener('resize', fitDevice)

  /* ------------------------------------------------------------------ *
   * Release status: read GitHub when the section approaches the viewport.
   * Nothing is claimed about the beta until a published release exists.
   * ------------------------------------------------------------------ */

  const section = document.querySelector('#preview')
  const releaseState = document.querySelector('[data-app-release-state]')
  const releaseLink = document.querySelector('[data-app-release]')
  async function readRelease() {
    if (!releaseState || !releaseLink) return
    try {
      const releases = (await fetchReleases()).filter((release) => !release.draft)
      if (!releases.length) {
        releaseState.textContent = 'No public build has been published yet.'
        return
      }

      const release =
        releases.find((item) => /beta/i.test(`${item.name ?? ''} ${item.tag_name ?? ''}`)) ??
        releases[0]
      const name = release.name || release.tag_name
      const assets = release.assets?.length ?? 0

      releaseState.textContent = `${name} is live on GitHub${assets ? ` · ${assets} file${assets === 1 ? '' : 's'}` : ''}.`
      releaseLink.textContent = 'View the release ↗'
      if (release.html_url) releaseLink.href = release.html_url
    } catch {
      releaseState.textContent = 'Public builds are listed on GitHub.'
    }
  }

  if (section && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        readRelease()
      },
      { rootMargin: '240px 0px' },
    )
    observer.observe(section)
  } else {
    readRelease()
  }
}
