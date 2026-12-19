import React, { useEffect } from 'react'
import SiteHeader from '../SiteHeader'

export const expertise = [
  {
    id: 'structural',
    title: 'Structural Analysis',
    tools: ['FE-Analysis', 'Connection Design', 'Steel | Concrete | Timber'],
    toolsLabel: 'Topics', // the pill above the list; 'Tools' when not set
    details: 'Designing, estimating, and verifying structural systems.',
  },
  {
    id: 'parametric',
    title: 'Parametric Design',
    tools: ['Grasshopper', 'Rhino', 'FE-Modelling'],
    details:
      'Algorithmic approaches to accurate modeling and rule-based design.',
  },
  {
    id: 'coding',
    title: 'Coding',
    tools: ['Grasshopper', 'React', 'Three.js', 'C#', 'Python'],
    details: 'Building tools for AEC workflows.',
  },
  {
    id: 'data_visualization',
    title: 'Data Visualization',
    tools: ['Grasshopper', 'Python', 'FE-Postprocessing'],
    details: 'Transforming complex data into interactive visualizations.',
  },
]

// Text side of the Expertise page, laid out like a Work project slide.
export default function ExpertiseOverlay({
  index,
  onPrev,
  onNext,
  onLogoClick,
}) {
  const item = expertise[index]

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
    <div className="overlay project-slide expertise-slide">
      <SiteHeader onLogoClick={onLogoClick} />

      {/* Empty top bar, keeps the title at the same height as on Work. The
          counter and arrows sit above the image (CarouselNav, in App.js). */}
      <div className="ps-bar">
        <span className="ps-link"></span>
      </div>

      {/* Re-mounts on every step so the fade-in replays */}
      <div className="ps-content" key={item.id}>
        <h1 className="ps-title page-title" lang="en">
          {item.title}
        </h1>

        <p className="ps-lead">{item.details}</p>

        <div className="ps-lists">
          <div>
            <span className="ps-chip">{item.toolsLabel || 'Tools'}</span>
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
