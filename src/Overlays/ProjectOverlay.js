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
  // In reverse of the order they are written in Projects.js: the last entry
  // there comes first here
  const projectsList = Object.entries(projects)
    .map(([id, data]) => ({ id, ...data }))
    .reverse()

  return (
    <div className="overlay about-page all-projects">
      <SiteHeader onLogoClick={onLogoClick} />

      {/* Title with the way back under its right end, as "All projects" sits
          under the title on Work */}
      <div className="ps-title-wrap ap-title-wrap">
        <h1 className="ab-title">All Projects</h1>
        <button className="ps-link ps-title-link" onClick={onClose}>
          <span className="ps-title-link-arrow is-back">←</span>{' '}
          <span className="hover-line">Selected projects</span>
        </button>
      </div>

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
                    {[p.location, p.architect || p.artist]
                      .filter(Boolean)
                      .join(' · ')}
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
