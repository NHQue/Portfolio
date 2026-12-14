import React, { useEffect } from 'react'
import SiteHeader from '../SiteHeader'

export const expertise = [
  {
    id: 'structural',
    title: 'Structural Analysis',
    tools: ['FEA', 'Load Calculation', 'Steel & Concrete'],
    details: 'Advanced simulation and safety verification.',
  },
  {
    id: 'parametric',
    title: 'Parametric Design',
    tools: ['Grasshopper', 'Rhino', 'Geometry Optimization'],
    details: 'Algorithmic approaches to complex forms.',
  },
  {
    id: 'data_visualization',
    title: 'Data Visualization',
    tools: ['Grasshopper', 'Python', 'FE-Postprocessing'],
    details: 'Transforming complex data into interactive visualizations.',
  },
  {
    id: 'coding',
    title: 'Coding',
    tools: ['React', 'Three.js', 'C#', 'Python'],
    details: 'Building tools for AEC workflows.',
  },
]

const pad = (n) => String(n).padStart(2, '0')

// Text side of the Expertise page, laid out like a Work project slide.
export default function ExpertiseOverlay({ index, onPrev, onNext, onLogoClick }) {
  const item = expertise[index]
  const total = expertise.length

  // Same rule as the Work titles: the longest word always fits the column
  const longestWord = Math.max(...item.title.split(/\s+/).map((w) => w.length))
  const titleSize = `min(7vw, calc((50vw - 96px) / ${(longestWord * 0.58).toFixed(2)}))`

  // Arrow keys step through the expertise, as on the Work page
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') onNext()
      if (e.key === 'ArrowLeft') onPrev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onPrev, onNext])

  return (
    <div className="overlay project-slide">
      <SiteHeader onLogoClick={onLogoClick} />

      <div className="ps-bar">
        <span className="ps-link">Expertise</span>
        <div className="ps-nav">
          <span>
            {pad(index + 1)} / {pad(total)}
          </span>
          <button aria-label="Previous" onClick={onPrev} disabled={index === 0}>
            ←
          </button>
          <button
            aria-label="Next"
            onClick={onNext}
            disabled={index === total - 1}
          >
            →
          </button>
        </div>
      </div>

      {/* Re-mounts on every step so the fade-in replays */}
      <div className="ps-content" key={item.id}>
        <h1 className="ps-title" style={{ fontSize: titleSize }} lang="en">
          {item.title}
        </h1>

        <p className="ps-lead">{item.details}</p>

        <div className="ps-lists">
          <div>
            <span className="ps-chip">Tools</span>
            <ul>
              {item.tools.map((t) => (
                <li key={t}>→ {t}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
