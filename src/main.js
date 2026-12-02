import './style.css'

/* ------------------------------------------------------------------ *
 * Regional names
 * ------------------------------------------------------------------ */

const PLACES = [
  {
    term: 'ginnel',
    where: 'West Yorkshire · Lancashire · Greater Manchester',
    gloss:
      'The passage between terraced houses: flagged, walled, and damp in the way only northern damp manages.',
    eg: '“Cut through the ginnel — you’ll be back before the kettle boils.”',
  },
  {
    term: 'gennel',
    where: 'Sheffield · South Yorkshire',
    gloss: 'The same word, spelled the way it comes out of the mouth.',
    eg: '“There’s a gennel between the chippy and the off-licence.”',
  },
  {
    term: 'snicket',
    where: 'Bradford · West Yorkshire',
    gloss:
      'A passage squeezed between walls or hedges, often wide enough for exactly one person.',
    eg: '“Mind the snicket, it’s mucky after rain.”',
  },
  {
    term: 'jitty',
    where: 'Derbyshire · Leicestershire · Nottinghamshire',
    gloss: 'A footpath with a high wall or fence on both sides and no view out of either end.',
    eg: '“They scarpered down the jitty.”',
  },
  {
    term: 'entry',
    where: 'Merseyside · Cheshire · West Midlands',
    gloss:
      'The covered way between houses or under the first floor. A back entry runs along the rear of the terrace.',
    eg: '“It’s down the entry, by the pub.”',
  },
  {
    term: 'cut',
    where: 'Northumberland · Durham · Tyneside',
    gloss: 'A way through between two streets — the plainest of the plain words.',
    eg: '“Go down the cut, it’s quicker than the road.”',
  },
  {
    term: 'tenfoot',
    where: 'Hull · East Riding of Yorkshire',
    gloss:
      'Named for its width. Ten feet was enough to squeeze a car down, which was rather the point.',
    eg: '“Park it on the tenfoot, nobody’ll mind.”',
  },
  {
    term: 'twitten',
    where: 'Sussex · especially Brighton',
    gloss: 'An old Sussex word for a narrow walkway between buildings or garden walls.',
    eg: '“Follow the twitten down to the seafront.”',
  },
  {
    term: 'vennel',
    where: 'Scotland · historically the North East',
    gloss: 'A narrow lane or passage — from the same root as avenue.',
    eg: '“The vennel runs along the back of the close.”',
  },
  {
    term: 'chare',
    where: 'Newcastle upon Tyne',
    gloss: 'A medieval lane or alley, once packed with merchants’ stalls and now mostly quiet.',
    eg: '“Armourer’s Chare — the old name for it.”',
  },
  {
    term: 'ope',
    where: 'Cornwall · Plymouth',
    gloss: 'A gap between buildings, usually leading off a harbour street to the back lanes.',
    eg: '“There’s an ope through to the back.”',
  },
  {
    term: 'shut',
    where: 'Shropshire · especially Shrewsbury',
    gloss: 'A short cut between two streets. The town is threaded with them.',
    eg: '“Take the shut past the church.”',
  },
]

const chipBox = document.querySelector('[data-lex-chips]')
const readout = document.querySelector('[data-lex-readout]')

if (chipBox && readout) {
  const termEl = readout.querySelector('.lex__term')
  const whereEl = readout.querySelector('.lex__where')
  const glossEl = readout.querySelector('.lex__gloss')
  const egEl = readout.querySelector('.lex__eg')

  const chips = PLACES.map((place, index) => {
    const chip = document.createElement('button')
    chip.type = 'button'
    chip.className = 'lex__chip'
    chip.textContent = place.term
    chip.id = `lex-${place.term}`
    chip.setAttribute('role', 'tab')
    chip.setAttribute('aria-selected', String(index === 0))
    chip.setAttribute('aria-controls', 'lex-readout')
    chip.tabIndex = index === 0 ? 0 : -1
    chip.addEventListener('click', () => select(index))
    chip.addEventListener('keydown', onChipKey)
    return chip
  })

  chips.forEach((chip) => chipBox.append(chip))

  function select(index) {
    const place = PLACES[index]
    if (!place) return

    chips.forEach((chip, i) => {
      const active = i === index
      chip.setAttribute('aria-selected', String(active))
      chip.tabIndex = active ? 0 : -1
    })

    termEl.textContent = place.term
    whereEl.textContent = place.where
    glossEl.textContent = place.gloss
    egEl.textContent = place.eg
  }

  function onChipKey(event) {
    const current = chips.findIndex((chip) => chip.getAttribute('aria-selected') === 'true')
    let next = null

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (current + 1) % chips.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (current - 1 + chips.length) % chips.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = chips.length - 1

    if (next === null) return
    event.preventDefault()
    select(next)
    chips[next].focus()
  }
}

/* ------------------------------------------------------------------ *
 * Anatomy hotspots
 * ------------------------------------------------------------------ */

const FEATURES = {
  coping: {
    num: '01',
    title: 'Coping stones',
    body: 'The rounded caps laid along the top of the wall. Without them the weather gets into the brick; with them, the wall quietly becomes a bench for cats.',
  },
  gable: {
    num: '02',
    title: 'Gable end',
    body: 'The blank side of a terrace, facing down the gap because nobody expected anyone to look at it. A hundred years of chimney smoke, one coat of paint.',
  },
  dogleg: {
    num: '03',
    title: 'Dog-leg',
    body: 'The bend that stops you seeing both ends at once. Most ginnels have one, which is exactly why they feel like a secret.',
  },
  gate: {
    num: '04',
    title: 'Snicket gate',
    body: 'A waist-high iron gate at the mouth, usually added to keep cars out. Left open by everyone, forever, because the gap is a shortcut and that is the whole point.',
  },
  lamp: {
    num: '05',
    title: 'Lamp bracket',
    body: 'If there is one, it has been broken since 1998 and somebody has cable-tied a solar light to it. In winter it is the only thing in the passage worth stopping for.',
  },
  gully: {
    num: '06',
    title: 'Gully',
    body: 'The channel of setts running down the middle, doing the job the drains were meant to. On a wet evening it holds a faint stripe of every light at either end.',
  },
}

const hotReadout = document.querySelector('[data-hot-readout]')
const hotButtons = Array.from(document.querySelectorAll('[data-hot]'))

if (hotReadout && hotButtons.length) {
  const numEl = hotReadout.querySelector('[data-hot-num]')
  const titleEl = hotReadout.querySelector('[data-hot-title]')
  const bodyEl = hotReadout.querySelector('[data-hot-body]')

  function pickFeature(key) {
    const feature = FEATURES[key]
    if (!feature) return

    numEl.textContent = feature.num
    titleEl.textContent = feature.title
    bodyEl.textContent = feature.body

    hotButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.hot === key))
    })
  }

  hotButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.hot === 'coping'))
    button.addEventListener('click', () => pickFeature(button.dataset.hot))
    button.addEventListener('focus', () => pickFeature(button.dataset.hot))
    button.addEventListener('mouseenter', () => pickFeature(button.dataset.hot))
  })
}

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
 * Cursor lamp
 * ------------------------------------------------------------------ */

const dusk = document.querySelector('[data-lantern]')

if (dusk) {
  let pending = null

  const moveLamp = (event) => {
    const rect = dusk.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    dusk.style.setProperty('--lx', `${Math.round(x)}px`)
    dusk.style.setProperty('--ly', `${Math.round(y)}px`)
  }

  dusk.addEventListener('pointermove', (event) => {
    if (pending) return
    pending = requestAnimationFrame(() => {
      pending = null
      moveLamp(event)
    })
  })

  dusk.addEventListener('pointerleave', () => {
    const rect = dusk.getBoundingClientRect()
    dusk.style.setProperty('--lx', `${Math.round(rect.width * 0.68)}px`)
    dusk.style.setProperty('--ly', `${Math.round(rect.height * 0.4)}px`)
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
