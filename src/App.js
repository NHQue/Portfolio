import React from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useSpring } from '@react-spring/core'
import { a } from '@react-spring/web'

import HomeOverlay from './Overlays/HomeOverlay'
import ProjectSlide from './Overlays/ProjectSlide'
import ExpertiseOverlay, { expertise } from './Overlays/ExpertiseOverlay'
import ProjectOverlay from './Overlays/ProjectOverlay'
import AboutOverlay from './Overlays/AboutOverlay'

import HomeScene from './Scenes/HomeScene'
import WorkScene from './Scenes/WorkScene'
import ExpertiseScene, { ExpertiseImage } from './Scenes/ExpertiseScene'

import Footer from './Footer'
import CarouselNav from './CarouselNav'
import CarouselWheel from './CarouselWheel'

export default function App() {
  const [activeSection, setActiveSection] = React.useState(null)
  const [selectedProject, setSelectedProject] = React.useState(null)
  const [expertiseIndex, setExpertiseIndex] = React.useState(0)
  // { meta, index, total } of the project centred in the Work carousel
  const [activeSlide, setActiveSlide] = React.useState(null)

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

  // Determine which 3D scene to render
  const renderScene = () => {
    if (activeSection === 'Work' || activeSection === 'Projects') {
      return (
        <WorkScene
          onActiveChange={setActiveSlide}
          navRef={carouselNav}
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
      return <HomeScene setBg={set} onEnter={() => setActiveSection('Work')} />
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
          />
        )}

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
          </>
        )}
      </div>

      {!activeSection && <HomeOverlay />}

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

      <Footer
        onNavigate={setActiveSection}
        activeSection={activeSection}
        fill={fill}
      />
    </a.main>
  )
}
