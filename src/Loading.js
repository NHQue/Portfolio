import React from 'react'
import { useProgress } from '@react-three/drei'

// While the models are still loading (Models.glb for Work is about 9 MB; it
// starts loading at once, behind Home), Home and Work would show an empty view.
// This says what is happening instead, in the style of the frame titles. App.js
// shows it until the model is there, which is a little after the download ends.
// Its own component, so the progress updates re-render only this line.
export function LoadHint() {
  const active = useProgress((s) => s.active)
  const progress = useProgress((s) => s.progress)
  const failed = useProgress((s) => s.errors.length > 0)
  if (failed && !active) return null // nothing more is coming
  return (
    <p className="load-hint" role="status">
      Loading models · {Math.round(progress)} %
    </p>
  )
}

const WAIT_MS = 1500 // let the page settle (and the models' download start) first
const IMAGE = /\.(webp|png|jpe?g|gif)$/i

// Loads the given files ahead into the browser's cache, quietly: once the 3D
// models are done (they come first) and the browser is idle, at low
// priority. Not on a slow connection or with data saving switched on.
export function PreloadMedia({ urls }) {
  const active = useProgress((s) => s.active)
  const [ready, setReady] = React.useState(false)
  const done = React.useRef(false)

  React.useEffect(() => {
    const timer = setTimeout(() => setReady(true), WAIT_MS)
    return () => clearTimeout(timer)
  }, [])

  React.useEffect(() => {
    if (!ready || active || done.current) return
    done.current = true
    const net = navigator.connection
    if (net?.saveData || /2g/.test(net?.effectiveType || '')) return
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200))
    idle(() => {
      for (const url of urls) {
        if (IMAGE.test(url)) new Image().src = url
        else fetch(url, { priority: 'low' }).catch(() => {})
      }
    })
  }, [ready, active, urls])

  return null
}
