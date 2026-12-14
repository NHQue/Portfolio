import React from 'react'
import SiteHeader from '../SiteHeader'

// ---- Content ----------------------------------------------------------------

const experience = [
  {
    period: '04 2024 – today',
    title: 'Structural Engineer',
    org: 'TRAGRAUM Ingenieure mbB, Nürnberg',
    tasks: ['Structural analysis (LP1–LP4)'],
  },
  {
    period: '01 2023 – 03 2024',
    title: 'Structural Engineer and Developer',
    org: 'Spacio AS, Oslo',
    tasks: ['Developing Spacio, a web-based design and simulation platform'],
  },
  {
    period: '06 2022 – 01 2023',
    title: 'Structural Engineer',
    org: 'Bollinger+Grohmann, Frankfurt am Main',
    tasks: [
      'Structural analysis (LP1–LP4) in the timber department',
      'Member of the digitalization group',
    ],
  },
  {
    period: '10 2021 – 05 2022',
    title: "Master's Candidate",
    org: 'Bollinger+Grohmann, Frankfurt am Main',
    tasks: [],
  },
  {
    period: '10 2019 – 03 2020',
    title: 'Structural Engineer',
    org: 'TRAGRAUM Ingenieure mbB, Nürnberg',
    tasks: ['Structural analysis (LP1–LP4)'],
  },
  {
    period: '03 2019 – 09 2019',
    title: 'Engineering Working Student',
    org: 'TRAGRAUM Ingenieure mbB, Bamberg',
    tasks: ['Structural analysis (LP1–LP4)'],
  },
  {
    period: '09 2017 – 02 2018',
    title: 'Engineering Intern',
    org: 'Werner Sobek AG, Stuttgart',
    tasks: ['Structural analysis of single members', 'Drafting / 3D modelling'],
  },
]

const education = [
  {
    period: '2022',
    title: 'M.Sc. Structural Engineering',
    org: 'Bauhaus University Weimar',
    detail: 'Thesis: Data Based Decisions in Early Design Stages',
  },
  {
    period: '2015 – 2019',
    title: 'Bachelor Studies Architecture',
    org: 'University of Applied Sciences Coburg',
  },
]

const awards = [
  { year: '2023', title: 'Auf IT gebaut Award' },
  {
    year: '2022',
    title: 'Building Outside the Box Award',
    org: 'Bayerische Ingenieurkammer Bau',
  },
  { year: '2021', title: 'Joachim Kurbasik Award' },
  {
    year: '2019',
    title: 'Golden medal for special achievements',
    org: 'University of Applied Sciences Coburg',
  },
  { year: '2018', title: 'Deutschland Stipendium' },
]

const publications = [
  {
    year: '2023',
    title: 'Implementierung von Ökobilanzen in frühen Entwurfsphasen',
    org: 'Haschke & Gengnagel · nbau. Nachhaltig Bauen, 01',
  },
  {
    year: '2022',
    title: 'Data Based Decisions in Early Design Stages',
    org: 'Haschke, Hofbeck, Tascheva · DMS 2022, Springer, Cham',
  },
]

const interests = ['Art', 'Meditation', 'Skating']

// ---- Layout -----------------------------------------------------------------

function Entry({ period, title, org, detail, tasks }) {
  return (
    <li className="ab-entry">
      <span className="ab-period">{period}</span>
      <div>
        <p className="ab-entry-title">{title}</p>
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

export default function AboutOverlay({ onLogoClick }) {
  return (
    <div className="overlay about-page">
      <SiteHeader onLogoClick={onLogoClick} />

      <header className="ab-header">
        <div>
          <h1 className="ab-title">About</h1>
          <p className="ps-lead">
            Niklas Haschke. Structural engineer and developer.
          </p>
        </div>
        <img
          className="ab-portrait"
          src="/pictures/HN_Niklas_Haschke_web.jpg"
          alt="Portrait of Niklas Haschke"
          width={472}
          height={315}
        />
      </header>

      <div className="ab-grid">
        <Section label="Experience">
          <ul className="ab-list">
            {experience.map((e) => (
              <Entry key={e.period} {...e} />
            ))}
          </ul>
        </Section>

        <div className="ab-side">
          <Section label="Education">
            <ul className="ab-list">
              {education.map((e) => (
                <Entry key={e.title} {...e} />
              ))}
            </ul>
          </Section>

          <Section label="Awards">
            <ul className="ab-list">
              {awards.map((a) => (
                <Entry key={a.title} period={a.year} {...a} />
              ))}
            </ul>
          </Section>

          <Section label="Publications">
            <ul className="ab-list">
              {publications.map((p) => (
                <Entry key={p.title} period={p.year} {...p} />
              ))}
            </ul>
          </Section>

          <Section label="Interests">
            <ul className="ab-tasks">
              {interests.map((i) => (
                <li key={i}>→ {i}</li>
              ))}
            </ul>
          </Section>
        </div>
      </div>
    </div>
  )
}
