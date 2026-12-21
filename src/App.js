import React from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
// GERBERETTE: import { Leva } from 'leva'
import { useSpring } from '@react-spring/core'
import { a } from '@react-spring/web'

import HomeOverlay from './Overlays/HomeOverlay'
import ProjectSlide from './Overlays/ProjectSlide'
import ExpertiseOverlay, { expertise } from './Overlays/ExpertiseOverlay'
import ProjectOverlay from './Overlays/ProjectOverlay'
import AboutOverlay from './Overlays/AboutOverlay'

import HomeScene from './Scenes/HomeScene'
import WorkScene from './Scenes/WorkScene'
import ExpertiseScene, {
  ExpertiseImage,
  expertiseMediaUrls,
} from './Scenes/ExpertiseScene'

import Footer from './Footer'
import CarouselNav from './CarouselNav'
import CarouselWheel from './CarouselWheel'
import { SwipeHint, HomeHint } from './Hints'
import { LoadHint, PreloadMedia } from './Loading'

// Loaded ahead while Home is open (PreloadMedia)
const EXPERTISE_MEDIA = expertiseMediaUrls()

// In the mobile view, scrolling (a swipe, or the mouse wheel) changes section
// in this order; on larger screens it does not. All Projects is a sub page of
// Work and is left out.
const SECTIONS = [null, 'Work', 'Expertise', 'About']
const SECTION_THRESHOLD = 40 // accumulated wheel delta to change section
const SECTION_COOLDOWN = 800 // ms after arriving before the wheel counts again
const SWIPE_MIN = 60 // px a finger has to move up or down to change section
// Mobile view (as in styles.css): only the lower half of the screen changes
// section; the upper half (the 3D view) keeps its own dragging and scrolling
const STACKED = '(max-aspect-ratio: 8/7)'
const inUpperHalf = (y) =>
  window.matchMedia(STACKED).matches && y < window.innerHeight / 2

// Whether something under the pointer can still scroll itself that way (the
// About page, a long card): then it scrolls and the section stays
function canScroll(el, dir) {
  for (; el && el !== document.body; el = el.parentElement) {
    const { overflowY } = getComputedStyle(el)
    if (overflowY !== 'auto' && overflowY !== 'scroll') continue
    if (el.scrollHeight <= el.clientHeight + 1) continue
    if (dir > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true
    if (dir < 0 && el.scrollTop > 0) return true
  }
  return false
}

// ---- Address bar --------------------------------------------------------
// What is shown is kept in the address, so it can be linked to and the
// browser's back button works: #work/<project>, #expertise/<id>, #about,
// #projects; Home has none.
const HASH_SECTIONS = {
  work: 'Work',
  expertise: 'Expertise',
  about: 'About',
  projects: 'Projects',
}
function readHash() {
  const [name, sub] = window.location.hash.replace(/^#\/?/, '').split('/')
  return {
    section: HASH_SECTIONS[name.toLowerCase()] ?? null,
    sub: sub ? decodeURIComponent(sub) : null,
  }
}
const expertiseFromHash = (sub) =>
  Math.max(
    0,
    expertise.findIndex((x) => x.id === sub),
  )

export default function App() {
  const [activeSection, setActiveSection] = React.useState(
    () => readHash().section,
  )
  const [selectedProject, setSelectedProject] = React.useState(null)
  const [expertiseIndex, setExpertiseIndex] = React.useState(() => {
    const { section, sub } = readHash()
    return section === 'Expertise' ? expertiseFromHash(sub) : 0
  })
  // { meta, slug, index, total } of the project centred in the Work carousel
  const [activeSlide, setActiveSlide] = React.useState(null)
  // Whether Home's model is on screen (until then LoadHint shows)
  const [homeReady, setHomeReady] = React.useState(false)
  // The Work project to start at when a link names one (#work/<project>);
  // otherwise, and whenever Work is opened again, the first
  const workSlug = React.useRef(
    readHash().section === 'Work' ? readHash().sub : null,
  )

  // Every section starts from its first item when it is opened again: forget
  // the place as soon as it is left. All Projects belongs to Work, so closing
  // it goes back to the same project. (About forgets by itself.)
  React.useEffect(() => {
    if (activeSection !== 'Work' && activeSection !== 'Projects')
      workSlug.current = null
    if (activeSection !== 'Expertise') setExpertiseIndex(0)
  }, [activeSection])

  // Write what is shown into the address. Another section is a new entry
  // in the browser's history (the back button goes back to it); another
  // project or expertise in the same section only replaces the address.
  React.useEffect(() => {
    let hash = ''
    if (activeSection === 'Work')
      hash = '#work' + (activeSlide ? `/${activeSlide.slug}` : '')
    else if (activeSection === 'Expertise')
      hash = `#expertise/${expertise[expertiseIndex].id}`
    else if (activeSection === 'About') hash = '#about'
    else if (activeSection === 'Projects') hash = '#projects'
    // `visited` marks entries made here, see onPop below
    if (hash === window.location.hash && window.history.state?.visited) return
    const url = hash || window.location.pathname + window.location.search
    if (readHash().section === activeSection)
      window.history.replaceState({ visited: true }, '', url)
    else window.history.pushState({ visited: true }, '', url)
  }, [activeSection, expertiseIndex, activeSlide])

  // Hover styles (styles.css, .has-mouse) only while a real mouse is used. The
  // browser's own answer (@media hover) is wrong on some touchscreen laptops,
  // which report no mouse.
  React.useEffect(() => {
    const onPointer = (e) =>
      document.documentElement.classList.toggle(
        'has-mouse',
        e.pointerType === 'mouse',
      )
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerdown', onPointer, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [])

  // Back and forward buttons: show that section, from its first item. A link
  // changing the address (not a `visited` entry): show the item it names.
  React.useEffect(() => {
    const onPop = (e) => {
      const { section, sub } = readHash()
      if (!e.state?.visited) {
        if (section === 'Expertise' && sub)
          setExpertiseIndex(expertiseFromHash(sub))
        if (section === 'Work' && sub) workSlug.current = sub
      }
      setActiveSection(section)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const [{ background, fill }, set] = useSpring(
    { background: '#f0f0f0', fill: '#202020' },
    [],
  )

  const handleProjectClick = (projectId) => {
    setSelectedProject((prev) => (prev === projectId ? null : projectId))
  }

  // Expertise steps through one item at a time, like the Work projects
  const lastExpertise = expertise.length - 1
  const prevExpertise = React.useCallback(
    () => setExpertiseIndex((i) => Math.max(0, i - 1)),
    [],
  )
  const nextExpertise = React.useCallback(
    () => setExpertiseIndex((i) => Math.min(lastExpertise, i + 1)),
    [lastExpertise],
  )
  // Clicking the laptop: next, and back to the first after the last
  const nextExpertiseWrapping = React.useCallback(
    () => setExpertiseIndex((i) => (i + 1) % expertise.length),
    [],
  )

  // { prev, next } set by WorkScene, used by the panel's arrow buttons
  const carouselNav = React.useRef(null)

  // About used a darker background (#e0e0e0). Switched off: iPhone Safari
  // keeps the colour it started with (#f0f0f0) behind the status bar and
  // toolbar, which showed as strips at the top and bottom of About. About now
  // has the same background as Work and Expertise.
  // React.useEffect(() => {
  //   if (activeSection === 'About') set({ background: '#e0e0e0' })
  // }, [activeSection, set])

  // The page and the phone browser's bars (status bar, toolbars) take the
  // same background as the app, so no white shows around it
  React.useEffect(() => {
    let frame
    const sync = () => {
      const color = background.get()
      document.documentElement.style.background = color
      document.body.style.background = color
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', color)
    }
    // Follow the colour while it animates, then stop
    const start = performance.now()
    const tick = () => {
      sync()
      if (performance.now() - start < 1500) frame = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [activeSection, background])

  // Scrolling down goes to the next section, up to the one before. Wheel
  // events a part of the page uses itself (the Work carousel, the dot wheel)
  // are marked with preventDefault and left alone here.
  React.useEffect(() => {
    const at = SECTIONS.indexOf(activeSection)
    if (at === -1) return
    let sum = 0
    let last = 0
    // A trackpad keeps sending wheel events after a flick: wait until they
    // stop, so one flick changes one section
    let armedAt = performance.now() + SECTION_COOLDOWN

    const go = (dir) => {
      const to = at + dir
      if (to < 0 || to >= SECTIONS.length) return
      setActiveSection(SECTIONS[to])
    }

    const onWheel = (e) => {
      if (e.defaultPrevented || e.ctrlKey) return // ctrl + wheel: zoom
      // Desktop and larger screens: scrolling never changes section, only
      // the menu does. Mobile view: only in the lower half of the screen.
      if (!window.matchMedia(STACKED).matches) return
      if (inUpperHalf(e.clientY)) return
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY // lines → px
      const dir = Math.sign(dy)
      if (!dir || canScroll(e.target, dir)) {
        sum = 0
        return
      }
      const now = performance.now()
      if (now < armedAt) {
        armedAt = Math.max(armedAt, now + 200)
        return
      }
      if (now - last > 300) sum = 0 // a new gesture
      last = now
      sum += dy
      if (Math.abs(sum) < SECTION_THRESHOLD) return
      sum = 0
      go(dir)
    }

    // Phones: a swipe up or down that starts in the lower half of the
    // screen. Whether a list there could still scroll is checked where the
    // finger lands: by the end of the swipe it may have scrolled to its end.
    let touch = null
    const onTouchStart = (e) => {
      const t = e.touches[0]
      if (e.touches.length !== 1 || inUpperHalf(t.clientY)) {
        touch = null
        return
      }
      touch = {
        x: t.clientX,
        y: t.clientY,
        down: canScroll(e.target, 1),
        up: canScroll(e.target, -1),
      }
    }
    const onTouchEnd = (e) => {
      const start = touch
      touch = null
      if (!start || e.touches.length) return
      const t = e.changedTouches[0]
      const dx = t.clientX - start.x
      const dy = start.y - t.clientY // > 0: finger moved up, page goes down
      if (Math.abs(dy) < SWIPE_MIN || Math.abs(dy) < 1.5 * Math.abs(dx)) return
      const dir = Math.sign(dy)
      if ((dir > 0 && start.down) || (dir < 0 && start.up)) return
      if (performance.now() < armedAt) return
      go(dir)
    }
    const onTouchCancel = () => {
      touch = null
    }

    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('touchcancel', onTouchCancel, { passive: true })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchCancel)
    }
  }, [activeSection])

  // Determine which 3D scene to render
  const renderScene = () => {
    if (activeSection === 'Work' || activeSection === 'Projects') {
      return (
        <WorkScene
          onActiveChange={setActiveSlide}
          navRef={carouselNav}
          initialSlug={workSlug.current}
        />
      )
    } else if (activeSection === 'Expertise') {
      return (
        <ExpertiseScene
          selectedExpertise={expertise[expertiseIndex].id}
          onLaptopClick={nextExpertiseWrapping}
        />
      )
    } else if (activeSection === 'About') {
      return null
    } else {
      return <HomeScene setBg={set} onReadyChange={setHomeReady} />
    }
  }

  const showOrbitControls =
    activeSection !== 'Work' &&
    activeSection !== 'Projects' &&
    activeSection !== 'Expertise' &&
    activeSection !== 'About'

  return (
    <a.main
      style={{ background }}
      // About and All Projects are full pages without a 3D view
      className={
        activeSection === 'About' || activeSection === 'Projects'
          ? 'is-about'
          : undefined
      }
    >
      {/* GERBERETTE: settings panel ("Home view" in HomeScene); dev server only
      <Leva hidden={!import.meta.env.DEV} /> */}
      <div className="canvas" style={{ position: 'relative' }}>
        <Canvas
          shadows // soft shadow maps; only lights with castShadow use them
          dpr={[1, 2]}
          style={{ position: 'absolute', inset: 0 }}
        >
          {renderScene()}
          {showOrbitControls && (
            <OrbitControls enableZoom={false} enablePan={false} />
          )}
        </Canvas>

        {activeSection === 'Expertise' && (
          <ExpertiseImage
            selectedExpertise={expertise[expertiseIndex].id}
            onClick={nextExpertiseWrapping}
            onPrev={prevExpertise}
            onNext={nextExpertise}
          />
        )}

        {/* Home or Work opened before its models have arrived */}
        {((!activeSection && !homeReady) ||
          (activeSection === 'Work' && !activeSlide)) && <LoadHint />}

        {/* Counter above the model / image, dot wheel below it. The arrows
            in CarouselNav are hidden (styles.css, .ps-nav-arrows). */}
        {activeSection === 'Work' && activeSlide && (
          <>
            <CarouselNav
              index={activeSlide.index}
              total={activeSlide.total}
              onPrev={() => carouselNav.current?.prev()}
              onNext={() => carouselNav.current?.next()}
              label="project"
            />
            <CarouselWheel
              index={activeSlide.index}
              total={activeSlide.total}
              onSelect={(i) => carouselNav.current?.goTo(i)}
              label="Project"
            />
            <SwipeHint text="← Swipe →" />
          </>
        )}
        {activeSection === 'Expertise' && (
          <>
            <CarouselNav
              index={expertiseIndex}
              total={expertise.length}
              onPrev={prevExpertise}
              onNext={nextExpertise}
              label="expertise"
            />
            <CarouselWheel
              index={expertiseIndex}
              total={expertise.length}
              onSelect={setExpertiseIndex}
              label="Expertise"
            />
            <SwipeHint text="← Swipe →" />
          </>
        )}
      </div>

      {!activeSection && (
        <>
          <HomeOverlay />
          <HomeHint onGo={() => setActiveSection('Work')} />
        </>
      )}

      {activeSection === 'Work' && (
        <ProjectSlide
          slide={activeSlide}
          onShowAll={() => setActiveSection('Projects')}
          onLogoClick={() => setActiveSection(null)}
        />
      )}

      {activeSection === 'Projects' && (
        <ProjectOverlay
          onProjectClick={handleProjectClick}
          selectedProject={selectedProject}
          onClose={() => setActiveSection('Work')}
          onLogoClick={() => setActiveSection(null)}
        />
      )}

      {activeSection === 'Expertise' && (
        <ExpertiseOverlay
          index={expertiseIndex}
          onPrev={prevExpertise}
          onNext={nextExpertise}
          onLogoClick={() => setActiveSection(null)}
        />
      )}

      {activeSection === 'About' && (
        <AboutOverlay onLogoClick={() => setActiveSection(null)} />
      )}

      <PreloadMedia urls={EXPERTISE_MEDIA} />

      <Footer
        onNavigate={setActiveSection}
        activeSection={activeSection}
        fill={fill}
      />
    </a.main>
  )
}
