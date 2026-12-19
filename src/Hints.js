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

const SWIPE_KEY = 'hint-swipe-seen'
const SWIPE_SHOW_MS = 5000 // fades out by itself after this long

// Phones: a small hint over the 3D view or image of Work and Expertise, how
// to use it. It goes at the first touch and, once touched, never comes back
// (remembered in localStorage). Left alone it fades out after a few seconds
// and shows again on the next visit.
export function SwipeHint({ text }) {
  const [show, setShow] = React.useState(() => isStacked() && !seen(SWIPE_KEY))
  React.useEffect(() => {
    if (!show) return
    const onTouch = () => {
      markSeen(SWIPE_KEY)
      setShow(false)
    }
    const timer = setTimeout(() => setShow(false), SWIPE_SHOW_MS)
    window.addEventListener('touchstart', onTouch, { passive: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener('touchstart', onTouch)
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
