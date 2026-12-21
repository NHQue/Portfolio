import React, { useEffect, useRef } from 'react'


// A row of dots, one per Work project or Expertise item, swiped sideways like
// a scroll wheel (on a computer: the mouse wheel over it). The dot in the
// middle is the one shown; it snaps there when the swipe ends. Tapping or
// clicking a dot goes straight to it.
export default function CarouselWheel({ index, total, onSelect, label = 'item' }) {
  const strip = useRef()
  const settle = useRef()
  // Dot the wheel is turning itself to; its own scrolling is not a swipe
  const target = useRef(null)

  // Distance between the dots, in px: --wheel-step in styles.css (smaller on
  // phones), measured from a dot
  const step = () => strip.current.querySelector('.wheel-dot').offsetWidth

  // The dot in the middle, from how far the row is scrolled. The row's side
  // padding puts dot i in the middle at scrollLeft = i * step().
  const centred = () =>
    Math.max(0, Math.min(total - 1, Math.round(strip.current.scrollLeft / step())))

  // Follow changes from elsewhere (dragging the model, keys, a tapped dot):
  // turn the wheel to the active dot. Not while it already shows it, so a
  // swipe in progress is not fought (but if it is still turning to another
  // dot, it has to turn back).
  const first = useRef(true)
  useEffect(() => {
    const el = strip.current
    if (!el || (centred() === index && target.current === null)) {
      first.current = false
      return
    }
    target.current = index
    el.scrollTo({ left: index * step(), behavior: first.current ? 'auto' : 'smooth' })
    first.current = false
  }, [index, total]) // eslint-disable-line react-hooks/exhaustive-deps

  // While swiping: show the dot passing the middle at once, like a wheel
  const onScroll = () => {
    if (target.current !== null) {
      // Turning itself: done once it arrives
      if (Math.abs(strip.current.scrollLeft - target.current * step()) < 2)
        target.current = null
      return
    }
    const i = centred()
    if (i !== index) onSelect(i)
    clearTimeout(settle.current)
    settle.current = setTimeout(() => {
      // Some browsers stop a fling between two dots: snap to the nearer one
      const el = strip.current
      if (drag.current) return // still held by the mouse: snaps on release
      if (el && Math.abs(el.scrollLeft - centred() * step()) > 1)
        el.scrollTo({ left: centred() * step(), behavior: 'smooth' })
    }, 150)
  }
  useEffect(() => () => clearTimeout(settle.current), [])

  // Mouse wheel (up/down) over the row: one dot per notch. A trackpad's
  // sideways swipe scrolls the row by itself and is left to onScroll.
  // Not passive, so the page does not scroll as well.
  const latest = useRef({ index, total, onSelect })
  latest.current = { index, total, onSelect }
  const lastStep = useRef(0)
  useEffect(() => {
    const el = strip.current
    if (!el) return
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
      e.preventDefault()
      // A trackpad sends many small events: one step per 250ms at most
      const now = performance.now()
      if (now - lastStep.current < 250) return
      lastStep.current = now
      const { index: i, total: n, onSelect: select } = latest.current
      const next = Math.max(0, Math.min(n - 1, i + Math.sign(e.deltaY)))
      if (next !== i) select(next)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [total])

  // Mouse: click and drag the row sideways, like a finger. Snapping is off
  // while dragging (it would hold the row on a dot) and snaps to the nearest
  // dot on release. A drag is not also a click on the dot it ends on.
  const drag = useRef(null)
  const dragged = useRef(false)
  const onPointerDown = (e) => {
    target.current = null // the user takes over from the wheel's own turning
    dragged.current = false
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    drag.current = { x: e.clientX, left: strip.current.scrollLeft, id: e.pointerId }
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (!dragged.current) {
      if (Math.abs(dx) < 4) return // still a click
      dragged.current = true
      strip.current.setPointerCapture(d.id)
      strip.current.style.scrollSnapType = 'none'
    }
    strip.current.scrollLeft = d.left - dx
  }
  const endDrag = () => {
    if (!drag.current) return
    drag.current = null
    if (!dragged.current) return
    const el = strip.current
    el.style.scrollSnapType = ''
    el.scrollTo({ left: centred() * step(), behavior: 'smooth' })
  }

  if (!total) return null
  return (
    <div
      className="carousel-wheel"
      ref={strip}
      onScroll={onScroll}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      // A finger on the wheel takes over from its own turning
      onTouchStart={() => (target.current = null)}
    >
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i}
          className={i === index ? 'wheel-dot is-active' : 'wheel-dot'}
          aria-label={`${label} ${i + 1}`}
          aria-current={i === index ? 'true' : undefined}
          onClick={() => !dragged.current && onSelect(i)}
          draggable={false}
        />
      ))}
    </div>
  )
}
