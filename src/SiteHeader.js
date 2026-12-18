import React, { useEffect, useRef } from 'react'
import Logo from './Logo'

const pad = (n, len = 2) => String(n).padStart(len, '0')

// Current time as HH:MM:SS.mm (first two digits of the milliseconds)
function formatTime(d) {
  const ms = pad(d.getMilliseconds(), 3).slice(0, 2)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${ms}`
}

// Live clock, redrawn every frame by writing to the text node directly, so
// React does not re-render 60 times a second
function Clock(props) {
  const ref = useRef()
  useEffect(() => {
    let frame
    const tick = () => {
      if (ref.current) ref.current.textContent = formatTime(new Date())
      frame = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [])
  return <tspan ref={ref} {...props} />
}

// Logo, date and tagline from the top of the Home page, in Home's SVG
// coordinates (viewBox 0 0 583 720). Used inside Home's SVG and, through
// <SiteHeader>, on the other pages.
export function HeaderMarks({ onLogoClick }) {
  return (
    <g>
      <Logo onClick={onLogoClick} />
      {/* Running clock, ending just left of the date */}
      <text
        style={{ whiteSpace: 'pre', fontVariantNumeric: 'tabular-nums' }}
        fontFamily="Inter"
        fontSize={6}
        fontWeight="bold"
        letterSpacing="-.02em"
        textAnchor="end"
      >
        <Clock x={318} y={46.182} />
      </text>
      <text
        style={{ whiteSpace: 'pre' }}
        fontFamily="Inter"
        fontSize={6}
        fontWeight="bold"
        letterSpacing="-.02em"
      >
        <tspan x={328} y={46.182} children="18/12/26" />
      </text>
      <text
        style={{ whiteSpace: 'pre' }}
        fontFamily="Inter"
        fontSize={6}
        fontWeight="bold"
        letterSpacing="-.02em"
      >
        <tspan x={392} y={46.182} children="AUF DER SUCHE " />
        <tspan x={392} y={54.182} children="NACH ARCHITEKT-" />
        <tspan x={392} y={62.182} children="ONISCHER RELEVANZ" />
      </text>
    </g>
  )
}

// The same header as a strip of its own: the top 80 units of Home's SVG.
// Give it the width Home's SVG has (the left half of the screen) and it
// appears at exactly the same size and position.
export default function SiteHeader({ onLogoClick }) {
  return (
    <svg
      className="site-header"
      viewBox="0 0 583 80"
      preserveAspectRatio="xMinYMin meet"
      xmlns="http://www.w3.org/2000/svg"
    >
      <HeaderMarks onLogoClick={onLogoClick} />
    </svg>
  )
}
