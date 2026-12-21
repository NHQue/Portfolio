import React from 'react'

// Stacked (phone) layout, as in styles.css
const STACKED = '(max-aspect-ratio: 8/7)'
const isStacked = () => window.matchMedia(STACKED).matches

// localStorage can be switched off (private mode in some browsers)
function seen(key) {
  try {
    return window.localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}
function markSeen(key) {
  try {
    window.localStorage.setItem(key, '1')
  } catch {
    // nothing to remember then; the hint shows again next time
  }
}

// "-2": the first version counted any touch as seen, before the hint could
// even be read; with a new name it shows again on those phones
const SWIPE_KEY = 'hint-swipe-seen-2'
const SWIPE_SHOW_MS = 3000 // fades out by itself; same as hint-in in styles.css
const SWIPE_DONE = 0.08 // part of the screen width that counts as a swipe

// Phones: a small hint over the 3D view or image of Work and Expertise, how
// to use it. It goes at the first sideways swipe there and then never comes
// back (remembered in localStorage); other touches (the menu, changing
// section) do not count. Left alone it fades out after a few seconds and
// shows again the next time.
export function SwipeHint({ text }) {
  const [show, setShow] = React.useState(() => isStacked() && !seen(SWIPE_KEY))
  React.useEffect(() => {
    if (!show) return
    let startX = null
    const onStart = (e) => {
      startX = e.target.closest?.('.canvas') ? e.touches[0].clientX : null
    }
    const onMove = (e) => {
      if (startX === null) return
      const moved = Math.abs(e.touches[0].clientX - startX)
      if (moved < SWIPE_DONE * window.innerWidth) return
      markSeen(SWIPE_KEY)
      setShow(false)
    }
    const timer = setTimeout(() => setShow(false), SWIPE_SHOW_MS)
    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchmove', onMove)
    }
  }, [show])
  if (!show) return null
  return (
    <p className="swipe-hint" aria-hidden="true">
      {text}
    </p>
  )
}

// Home: a quiet way on to Work, now that the sculpture no longer leads
// there. Phones: swiping up in the lower half changes section (App.js), so
// it says that; larger screens: a link. Both can be clicked.
export function HomeHint({ onGo }) {
  const [stacked, setStacked] = React.useState(isStacked)
  React.useEffect(() => {
    const mq = window.matchMedia(STACKED)
    const update = () => setStacked(mq.matches)
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return (
    <button type="button" className="home-hint" onClick={onGo}>
      {stacked ? (
        <>
          Swipe up for Work <span className="home-hint-arrow up">↑</span>
        </>
      ) : (
        <>
          Work <span className="home-hint-arrow">→</span>
        </>
      )}
    </button>
  )
}
