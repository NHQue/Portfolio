import React, { useEffect, useRef, useState } from 'react'
import SiteHeader from '../SiteHeader'
import CarouselWheel from '../CarouselWheel'
import CarouselNav from '../CarouselNav'

// ---- Content ----------------------------------------------------------------

// Logos, round, left of each entry (images in public/logos/). Each sits
// whole inside its circle, on `bg`, the logo's own background colour, so
// the circle reads as part of the logo (cropping them round cut off their
// edges). Without an image (or if it fails to load): the initials on a
// dark circle.
// pad: margin around the logo inside the circle (default 15%, styles.css);
// less for images that already have a wide empty border of their own
const logo = (file, name, bg, pad) => ({ src: `/logos/${file}`, name, bg, pad })
const LOGOS = {
  // Employers
  tragraum: logo('Logo_TR.png', 'TRAGRAUM Ingenieure', '#f7f7f7'),
  spacio: logo(
    'Logo_Spacio.png',
    'Spacio',
    'linear-gradient(to bottom, #edf0f7, #dde8f7)', // its own light gradient
    '0', // the image has a wide border around the mark already
  ),
  bollinger: logo('Logo_BG.png', 'Bollinger+Grohmann', '#f7f7f7'),
  sobek: logo('Logo_WS.png', 'Werner Sobek', '#040204'),
  // Education
  bauhaus: logo('Logo_BUW.png', 'Bauhaus-Universität Weimar', '#0b479d'),
  // The logo's own background is an orange to red gradient
  coburg: logo(
    'Logo_HS_CO.png',
    'Hochschule Coburg',
    'linear-gradient(135deg, #f76100, #f7002b)',
  ),
  // Awards
  aufItGebaut: logo('Logo_AITG.png', 'Auf IT gebaut', '#000000'),
  outsideTheBox: logo('Logo_BOTB.png', 'Building Outside the Box', '#000000'),
  kurbasik: logo('Logo_JKP.png', 'Joachim Kurbasik Preis', '#f4f2ef'),
  stipendium: logo('Logo_DS.png', 'Deutschland Stipendium', '#ffffff'),
  // Publications
  nbau: logo('Logo_NBAU.png', 'nbau. Nachhaltig Bauen', '#ffffff'),
  dms: logo('Logo_DMS.png', 'Design Modelling Symposium Berlin', '#ffffff'),
}

const experience = [
  {
    period: '04 2024 – today',
    title: 'Structural Engineer',
    org: 'TRAGRAUM Ingenieure PartmbB, Nürnberg',
    logo: LOGOS.tragraum,
    tasks: ['Structural analysis (LP1–LP5)'],
  },
  {
    period: '01 2023 – 03 2024',
    title: 'Structural Engineer and Developer',
    org: 'Spacio AS, Oslo',
    logo: LOGOS.spacio,
    tasks: ['Developing Spacio, a web-based design and simulation platform'],
  },
  {
    period: '06 2022 – 01 2023',
    title: 'Structural Engineer',
    org: 'Bollinger+Grohmann, Frankfurt am Main',
    logo: LOGOS.bollinger,
    tasks: [
      'Structural analysis (LP1–LP4) in the timber department',
      'Member of the digitalization group',
    ],
  },
  {
    period: '10 2021 – 05 2022',
    title: "Master's Candidate",
    org: 'Bollinger+Grohmann, Frankfurt am Main',
    logo: LOGOS.bollinger,
    tasks: [],
  },
  {
    period: '10 2019 – 03 2020',
    title: 'Structural Engineer',
    org: 'TRAGRAUM Ingenieure PartmbB, Nürnberg',
    logo: LOGOS.tragraum,
    tasks: ['Structural analysis (LP1–LP4)'],
  },
  {
    period: '03 2019 – 09 2019',
    title: 'Engineering Working Student',
    org: 'TRAGRAUM Ingenieure PartmbB, Bamberg',
    logo: LOGOS.tragraum,
    tasks: ['Structural analysis (LP1–LP4)'],
  },
  {
    period: '09 2017 – 02 2018',
    title: 'Engineering Intern',
    org: 'Werner Sobek AG, Stuttgart',
    logo: LOGOS.sobek,
    tasks: ['Structural analysis of single members', 'Drafting / 3D modelling'],
  },
]

const education = [
  {
    period: '2020 – 2022',
    title: 'M.Sc. Structural Engineering',
    org: 'Bauhaus University Weimar',
    logo: LOGOS.bauhaus,
    detail: 'Thesis: Data Based Decisions in Early Design Stages',
  },
  {
    period: '2015 – 2019',
    title: 'B.Eng. Structural Engineering',
    org: 'University of Applied Sciences Coburg',
    logo: LOGOS.coburg,
    detail:
      'Thesis: Topology Optimization in Construction Design – Comparison of SIMP and BESO-Method',
  },
  {
    period: '2014 – 2015',
    title: 'Bachelor Studies Architecture',
    org: 'University of Applied Sciences Coburg',
    logo: LOGOS.coburg,
  },
]

const awards = [
  {
    year: '2023',
    title: 'Auf IT gebaut Award',
    rank: '1st',
    org: 'RKW Kompetenzzentrum',
    logo: LOGOS.aufItGebaut,
  },
  {
    year: '2022',
    title: 'Building Outside the Box Award',
    rank: '2nd',
    org: 'Bayerische Ingenieurkammer Bau',
    logo: LOGOS.outsideTheBox,
  },
  {
    year: '2021',
    title: 'Joachim Kurbasik Award',
    rank: '1st',
    org: 'University of Applied Sciences Coburg',
    logo: LOGOS.kurbasik,
  },
  {
    year: '2019',
    title: 'Golden medal for special achievements',
    org: 'University of Applied Sciences Coburg',
    logo: LOGOS.coburg,
  },
  {
    year: '2018',
    title: 'Deutschland Stipendium',
    org: 'Bundesministerium für Forschung, Technologie und Raumfahrt',
    logo: LOGOS.stipendium,
  },
]

const publications = [
  {
    year: '2023',
    title: 'Implementierung von Ökobilanzen in frühen Entwurfsphasen',
    org: 'Haschke & Gengnagel · nbau. Nachhaltig Bauen, 01',
    logo: LOGOS.nbau,
  },
  {
    year: '2022',
    title: 'Data Based Decisions in Early Design Stages',
    org: 'Haschke, Hofbeck, Tascheva · DMS 2022, Springer, Cham',
    logo: LOGOS.dms,
  },
]

// ---- Layout -----------------------------------------------------------------

// Round logo (see LOGOS); the initials if there is no image or it fails
function OrgLogo({ src, initials, name, bg, pad }) {
  const [missing, setMissing] = useState(!src)
  const fallback = initials || name.slice(0, 2).toUpperCase()
  return (
    <span
      className="ab-logo"
      title={name}
      style={!missing && bg ? { background: bg } : undefined}
    >
      {missing ? (
        <span className="ab-logo-initials" aria-label={name}>
          {fallback}
        </span>
      ) : (
        <img
          src={src}
          alt={name}
          style={pad !== undefined ? { padding: pad } : undefined}
          onError={() => setMissing(true)}
        />
      )}
    </span>
  )
}

function Entry({ period, title, rank, org, detail, tasks, logo }) {
  return (
    <li className={logo ? 'ab-entry has-logo' : 'ab-entry'}>
      <span className="ab-period">{period}</span>
      {logo && <OrgLogo {...logo} />}
      <div className="ab-entry-body">
        <p className="ab-entry-title">
          {title}
          {rank && <span className="ab-org ab-rank"> – {rank}</span>}
        </p>
        {org && <p className="ab-org">{org}</p>}
        {detail && <p className="ab-org">{detail}</p>}
        {tasks?.length > 0 && (
          <ul className="ab-tasks">
            {tasks.map((t) => (
              <li key={t}>→ {t}</li>
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}

function Section({ label, children }) {
  return (
    <section className="ab-section">
      <span className="ps-chip">{label}</span>
      {children}
    </section>
  )
}

// The CV sections, as lists; on phones one at a time, chosen with the wheel
const SECTIONS = [
  {
    label: 'Experience',
    entries: experience.map((e) => <Entry key={e.period} {...e} />),
  },
  {
    label: 'Education',
    entries: education.map((e) => <Entry key={e.title} {...e} />),
  },
  {
    label: 'Awards',
    entries: awards.map((a) => <Entry key={a.title} period={a.year} {...a} />),
  },
  {
    label: 'Publications',
    entries: publications.map((p) => (
      <Entry key={p.title} period={p.year} {...p} />
    )),
  },
]

// Stacked (phone) layout, as in styles.css
const STACKED = '(max-aspect-ratio: 8/7)'
function useStacked() {
  const [stacked, setStacked] = useState(
    () => window.matchMedia(STACKED).matches,
  )
  useEffect(() => {
    const mq = window.matchMedia(STACKED)
    const update = () => setStacked(mq.matches)
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return stacked
}

function Portrait() {
  return (
    <img
      className="ab-portrait"
      src="/pictures/HN_Niklas_Haschke_web.jpg"
      alt="Portrait of Niklas Haschke"
      width={472}
      height={315}
    />
  )
}

// Phones: built like Work and Expertise. The top part (where they show the
// model or image) holds one CV section as a card, chosen with the dot wheel;
// below it the header, the title and the portrait.
const SWIPE_MIN = 40 // px sideways for a swipe to change section

function AboutStacked({ onLogoClick }) {
  const [index, setIndex] = useState(0)
  const section = SECTIONS[index]
  const prev = () => setIndex((i) => Math.max(0, i - 1))
  const next = () => setIndex((i) => Math.min(SECTIONS.length - 1, i + 1))

  // A swipe sideways over the card changes section, as over the models on
  // Work: finger to the left shows the next one. Up and down still scroll a
  // long card. Not on the dot wheel, which scrolls sideways itself.
  const touch = useRef(null)
  const onTouchStart = (e) => {
    const t = e.touches[0]
    touch.current =
      e.touches.length === 1 && !e.target.closest('.carousel-wheel')
        ? { x: t.clientX, y: t.clientY }
        : null
  }
  const onTouchEnd = (e) => {
    const start = touch.current
    touch.current = null
    if (!start) return
    const t = e.changedTouches[0]
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy)) return
    if (dx < 0) next()
    else prev()
  }

  return (
    <div className="overlay about-page about-stacked">
      <div
        className="ab-stage"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => (touch.current = null)}
      >
        {/* Counter at the top, as on Work and Expertise (its arrows are
            hidden on phones) */}
        <CarouselNav
          index={index}
          total={SECTIONS.length}
          onPrev={prev}
          onNext={next}
          label="section"
        />
        {/* Re-mounts per section: starts at the top and fades in */}
        <section className="ab-card" key={section.label}>
          <span className="ps-chip">{section.label}</span>
          <ul className="ab-list">{section.entries}</ul>
        </section>
        <CarouselWheel
          index={index}
          total={SECTIONS.length}
          onSelect={setIndex}
          label="Section"
        />
      </div>

      <div className="ab-panel">
        <SiteHeader onLogoClick={onLogoClick} />
        <header className="ab-header">
          <div>
            <h1 className="ab-title">About</h1>
            <p className="ps-lead">
              Structural Engineer |
              <br />
              Computational Designer | Developer
            </p>
          </div>
        </header>
        {/* Below the title, filling the room above the footer */}
        <Portrait />
      </div>
    </div>
  )
}

export default function AboutOverlay({ onLogoClick }) {
  const stacked = useStacked()
  if (stacked) return <AboutStacked onLogoClick={onLogoClick} />
  return (
    <div className="overlay about-page">
      <SiteHeader onLogoClick={onLogoClick} />

      <header className="ab-header">
        <div>
          <h1 className="ab-title">About</h1>
          <p className="ps-lead">
            Structural Engineer |
            <br />
            Computational Designer | Developer
          </p>
        </div>
        <Portrait />
      </header>

      {/* Experience on the left, the other sections stacked on the right */}
      <div className="ab-grid">
        <Section label={SECTIONS[0].label}>
          <ul className="ab-list">{SECTIONS[0].entries}</ul>
        </Section>

        <div className="ab-side">
          {SECTIONS.slice(1).map((s) => (
            <Section key={s.label} label={s.label}>
              <ul className="ab-list">{s.entries}</ul>
            </Section>
          ))}
        </div>
      </div>
    </div>
  )
}
