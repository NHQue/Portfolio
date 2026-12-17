import React from 'react'
import { a } from '@react-spring/web'
import { HeaderMarks } from '../SiteHeader'

// Stacked (phone) layout, as in styles.css
const STACKED = '(max-aspect-ratio: 8/7)'

// On phones, how far (in the drawing's units) the header marks move down so
// they sit where Work and Expertise have them. Those pages: header top at
// 44% of the screen height (48% image area, lifted 4%). Home: 3D view 40%,
// then this drawing (583 x 720 units) in a box 60% high, scaled by s and
// centred vertically. Solving for the same screen position gives the shift.
function headerShift() {
  if (!window.matchMedia(STACKED).matches) return 0
  const w = window.innerWidth
  const h = window.innerHeight
  const s = Math.min(w / 583, (0.6 * h) / 720)
  return 360 - (0.26 * h) / s
}

export default function HomeOverlay() {
  const [shift, setShift] = React.useState(headerShift)
  React.useEffect(() => {
    const update = () => setShift(headerShift())
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  // Just a Figma export, the fill is animated
  return (
    <div className="overlay">
      <a.svg viewBox="0 0 583 720" xmlns="http://www.w3.org/2000/svg">
        {/* <path
          fill="#E8B059"
          d="M50.5 61h9v9h-9zM50.5 50.5h9v9h-9zM40 50.5h9v9h-9z"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M61 40H50.5v9H61v10.5h9V40h-9z"
          fill="#E8B059"
        /> */}

        {/* On phones moved down to where Work and Expertise have it */}
        <g className="home-header" transform={`translate(0 ${shift})`}>
          <HeaderMarks />
        </g>
        <text
          style={{ whiteSpace: 'pre' }}
          fontFamily="Inter"
          fontSize={10.5}
          fontWeight={500}
          letterSpacing="0em"
        >
          {/* <tspan x={40} y={175.318} children="PORTFOLIO " /> */}
          <tspan
            x={40}
            y={188.318}
            children="NIKLAS HASCHKE - PORTFOLIO WEBSITE"
          />
        </text>
        <text
          fill="#E8B059"
          style={{ whiteSpace: 'pre' }}
          fontFamily="Inter"
          fontSize={52}
          fontWeight="bold"
          letterSpacing="0em"
        >
          <tspan x={40} y={257.909} children={'The Invocation \u2014'} />
        </text>
        <text
          style={{ whiteSpace: 'pre' }}
          fontFamily="Inter"
          fontSize={12}
          fontWeight="bold"
          letterSpacing="0em"
        >
          <tspan x={40} y={270.909} />
        </text>
        <text
          style={{ whiteSpace: 'pre' }}
          fontFamily="Inter"
          fontSize={48}
          fontWeight="bold"
          letterSpacing="0em"
        >
          <tspan x={40} y={321.909} children="Behold the sign and " />
          <tspan x={40} y={372.909} children="the very Hallowed " />
          <tspan x={40} y={423.909} children="Names of God full of " />
          <tspan x={40} y={474.909} children="power. Obey the " />
          <tspan x={40} y={525.909} children="power of this our " />
          <tspan x={40} y={576.909} children="pentacle;" />
        </text>
        <text
          style={{ whiteSpace: 'pre' }}
          fontFamily="Inter"
          fontSize={10.5}
          fontWeight={500}
          letterSpacing="0em"
        >
          <tspan x={326} y={640.318} children="An Engineer Imagines" />
        </text>
      </a.svg>
    </div>
  )
}

// export default function Overlay({ fill }) {
//   return (
//     <div
//       className="overlay"
//       style={{
//         border: "1px solid black", // ✅ valid border
//         display: "inline-block",
//         padding: "8px",
//         position: "relative", // ✅ required for absolute children
//       }}
//     >
//       {/* Absolutely positioned child */}
//        {/* First phrase - elegant positioning */}
//       <div
//         style={{
//           position: "absolute",
//           top: "60%", // ✅ must go inside style
//           left: "50%",
//           fontFamily: "Georgia, serif",
//           fontSize: "72px",
//           fontWeight: "400",
//           fontStyle: "italic",
//           color: "#1a1a1a",
//           letterSpacing: "0.5px",
//           marginBottom: "12px",
//           opacity: 0.85,
//           textShadow: "0 1px 2px rgba(255, 255, 255, 0.8)",
//         }}
//       >
//         À la recherche de
//       </div>

//       {/* Second phrase - offset and styled */}
//       <div
//         style={{
//           position: "absolute",
//           top: "70%", // ✅ must go inside style
//           left: "70%",
//           fontFamily: "Inter",
//           fontSize: "20px",
//           fontWeight: "400",
//           fontStyle: "italic",
//           color: "#2a2a2a",
//           letterSpacing: "0.3px",
//           marginLeft: "60px",
//           opacity: 0.95,
//           textShadow: "0 1px 2px rgba(255, 255, 255, 0.8)",
//         }}
//       >
//         architektonischer Relevanz
//       </div>
//     </div>
//   );
// }
