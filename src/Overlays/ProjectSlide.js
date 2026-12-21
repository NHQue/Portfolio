import React from 'react'
import { jobs } from './WorkOverlay'
import SiteHeader from '../SiteHeader'

// Company codes in Projects.js (e.g. 'WS') → full employer names
const companyNames = Object.fromEntries(jobs.map((j) => [j.code, j.name]))

const PAGE_TITLE = 'Selected Projects'

// Font size for a title: at most `vw` viewport widths, and shrunk so its
// longest word always fits the column (same rule as the Expertise titles)
function fitTitle(text, vw) {
  const longestWord = Math.max(...text.split(/\s+/).map((w) => w.length))
  return `min(${vw}vw, calc((50vw - 96px) / ${(longestWord * 0.58).toFixed(2)}))`
}

export function years({ year, yearEnd, yearAdditional }) {
  if (!year) return null // no year: the row is left out
  let s = yearEnd ? `${year} – ${yearEnd}` : `${year}`
  if (yearAdditional) s += `, ${yearAdditional}`
  return s
}

// A project's details as [label, value] rows; empty ones are left out.
// Shared by the Work card and the All Projects list.
export function projectDetails(p) {
  return [
    ['Employer', companyNames[p.company] || p.company],
    ['Location', p.location],
    ['Year', years(p)],
    p.artist && !p.architect ? ['Artist', p.artist] : ['Architect', p.architect],
    ['Structure', p.structure],
    ['Key words', p.keywords?.join(' - ')],
    ['Role', p.role],
    ['Tasks', p.tasks?.join(', ')],
  ].filter(([, value]) => value)
}

// The rows above as a label / value list
export function DetailsList({ project }) {
  return (
    <dl className="ps-details">
      {projectDetails(project).map(([label, value]) => (
        <React.Fragment key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </React.Fragment>
      ))}
    </dl>
  )
}

// Text side of one Work carousel slide: the page title at the top, and at
// the bottom the project's name above its details (a label / value list).
export default function ProjectSlide({ slide, onShowAll, onLogoClick }) {
  if (!slide) return <div className="overlay" />
  const { meta: p } = slide


  return (
    <div className="overlay project-slide">
      <SiteHeader onLogoClick={onLogoClick} />

      {/* Empty top bar, as on Expertise, so both titles sit at the same
          height. The counter and arrows sit above the model (CarouselNav,
          in App.js). */}
      <div className="ps-bar">
        <span className="ps-link"></span>
      </div>

      <div className="ps-content">
        {/* Page title, same size on every page, with the link to the full
            list under its right end */}
        <div className="ps-title-wrap">
          <h1 className="ps-title page-title">{PAGE_TITLE}</h1>
          <button className="ps-link ps-title-link" onClick={onShowAll}>
            <span className="hover-line">All projects</span>{' '}
            <span className="ps-title-link-arrow">↗</span>
          </button>
        </div>

        {/* Re-mounts on every slide so the fade-in replays */}
        <div className="ps-project" key={p.name}>
          <h2
            className="ps-title ps-project-name"
            style={{ fontSize: fitTitle(p.name, 2.2) }}
            lang="de"
          >
            {p.name}
          </h2>

          <DetailsList project={p} />
        </div>
      </div>
    </div>
  )
}
