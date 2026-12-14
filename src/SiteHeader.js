import React from 'react'
import Logo from './Logo'

// Logo, date and tagline from the top of the Home page, in Home's SVG
// coordinates (viewBox 0 0 583 720). Used inside Home's SVG and, through
// <SiteHeader>, on the other pages.
export function HeaderMarks({ onLogoClick }) {
  return (
    <g>
      <Logo onClick={onLogoClick} />
      <text
        style={{ whiteSpace: 'pre' }}
        fontFamily="Inter"
        fontSize={6}
        fontWeight="bold"
        letterSpacing="-.02em"
      >
        <tspan x={328} y={46.182} children="08/03/26" />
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
