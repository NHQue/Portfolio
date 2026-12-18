import React from 'react'

const pad = (n) => String(n).padStart(2, '0')

// Counter and arrows for stepping through the Work projects or the
// Expertise items. Sits in the 3D half, above the model or image.
export default function CarouselNav({ index, total, onPrev, onNext, label = 'item' }) {
  if (!total) return null
  return (
    <div className="carousel-nav ps-bar">
      <div className="ps-nav">
        <span className="ps-nav-count">
          {pad(index + 1)} / {pad(total)}
        </span>
        {/* Arrows grouped: on phones they sit in a row under the counter.
            Elsewhere the group does not change the layout (styles.css). */}
        <span className="ps-nav-arrows">
          <button
            aria-label={`Previous ${label}`}
            onClick={onPrev}
            disabled={index === 0}
          >
            ←
          </button>
          <button
            aria-label={`Next ${label}`}
            onClick={onNext}
            disabled={index === total - 1}
          >
            →
          </button>
        </span>
      </div>
    </div>
  )
}
