import React from 'react'
import SiteHeader from '../SiteHeader'

const pad = (n) => String(n).padStart(2, '0')

const PAGE_TITLE = 'Selected Projects'

// Font size for a title: at most `vw` viewport widths, and shrunk so its
// longest word always fits the column (same rule as the Expertise titles)
function fitTitle(text, vw) {
  const longestWord = Math.max(...text.split(/\s+/).map((w) => w.length))
  return `min(${vw}vw, calc((50vw - 96px) / ${(longestWord * 0.58).toFixed(2)}))`
}

function years({ year, yearEnd, yearAdditional }) {
  let s = yearEnd ? `${year} – ${yearEnd}` : `${year}`
  if (yearAdditional) s += `, ${yearAdditional}`
  return s
}

// Text side of one Work carousel slide: the page title at the top, and at
// the bottom the project's name above its details (a label / value list).
export default function ProjectSlide({
  slide,
  onPrev,
  onNext,
  onShowAll,
  onLogoClick,
}) {
  if (!slide) return <div className="overlay" />
  const { meta: p, index, total } = slide

  // Label / value rows; empty ones are left out
  const details = [
    ['Location', p.location],
    ['Year', years(p)],
    p.artist && !p.architect ? ['Artist', p.artist] : ['Architect', p.architect],
    ['Structure', p.structure],
    ['Key words', p.keywords?.join(' - ')],
    ['Role', p.role],
    ['Tasks', p.tasks?.join(', ')],
  ].filter(([, value]) => value)

  return (
    <div className="overlay project-slide">
      <SiteHeader onLogoClick={onLogoClick} />

      {/* Top bar: link to the full list, counter, arrows */}
      <div className="ps-bar">
        <button className="ps-link" onClick={onShowAll}>
          All projects ↗
        </button>
        <div className="ps-nav">
          <span>
            {pad(index + 1)} / {pad(total)}
          </span>
          <button aria-label="Previous project" onClick={onPrev} disabled={index === 0}>
            ←
          </button>
          <button
            aria-label="Next project"
            onClick={onNext}
            disabled={index === total - 1}
          >
            →
          </button>
        </div>
      </div>

      <div className="ps-content">
        {/* Page title, same size rule as the Expertise titles */}
        <h1 className="ps-title" style={{ fontSize: fitTitle(PAGE_TITLE, 7) }}>
          {PAGE_TITLE}
        </h1>

        {/* Re-mounts on every slide so the fade-in replays */}
        <div className="ps-project" key={p.name}>
          <h2
            className="ps-title ps-project-name"
            style={{ fontSize: fitTitle(p.name, 4) }}
            lang="de"
          >
            {p.name}
          </h2>

          <dl className="ps-details">
            {details.map(([label, value]) => (
              <React.Fragment key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </React.Fragment>
            ))}
          </dl>
        </div>
      </div>
    </div>
  )
}
