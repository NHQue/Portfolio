import React from 'react'
import { projects } from '../Projects'
import SiteHeader from '../SiteHeader'
import { DetailsList } from './ProjectSlide'

// Full list of projects, built like the About page: header, big title, and
// a list in the site's type (monospace years, bold names). Clicking a row
// opens its details, in the same layout as the Work card.
export default function ProjectOverlay({
  onProjectClick,
  selectedProject,
  onClose,
  onLogoClick,
}) {
  const projectsList = Object.entries(projects)
    .map(([id, data]) => ({ id, ...data }))
    .sort((a, b) => b.year - a.year)

  return (
    <div className="overlay about-page all-projects">
      <SiteHeader onLogoClick={onLogoClick} />

      <div className="ps-bar ap-bar">
        <button className="ps-link" onClick={onClose}>
          ← Selected projects
        </button>
      </div>

      <h1 className="ab-title">All Projects</h1>

      <ul className="ap-list">
        {projectsList.map((p) => {
          const isOpen = selectedProject === p.id
          return (
            <li key={p.id} className={`ap-item${isOpen ? ' is-open' : ''}`}>
              <button
                className="ap-row"
                onClick={() => onProjectClick(p.id)}
                aria-expanded={isOpen}
              >
                <span className="ab-period">{p.year}</span>

                <span className="ap-picto">
                  <img
                    src={`/pictos/${p.id}.png`}
                    alt=""
                    onError={(e) => (e.target.style.visibility = 'hidden')}
                  />
                </span>

                <span className="ap-main">
                  <span className="ab-entry-title">{p.name}</span>
                  <span className="ab-org">
                    {[p.location, p.architect || p.artist].filter(Boolean).join(' · ')}
                  </span>
                </span>

                <span className="ap-role">{p.role}</span>
              </button>

              {isOpen && (
                <div className="ap-details">
                  <DetailsList project={p} />
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
