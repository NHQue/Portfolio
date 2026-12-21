import React from 'react'
import { a } from '@react-spring/web'
import { HeaderMarks } from '../SiteHeader'

// Stacked (phone) layout, as in styles.css
const STACKED = '(max-aspect-ratio: 8/7)'

// ---- Phones: laid out like Work and Expertise ------------------------------
// There the 3D view takes the top 62% of the screen and the header sits at
// its bottom edge, lifted 4% into it, at the scale s = min(screen width / 583,
// 60% screen height / 720) (--home-s in styles.css). Here this drawing gets
// the 38% below the 3D view (styles.css, .home-overlay), drawn at that same
// scale s, with the header at that same place. The text block below the
// header is scaled down as far as needed to end above the footer.
const WORK_VIEW = 0.62 // share of the screen height (as in styles.css)
const HEADER_LIFT = 0.04 // the header's lift into the 3D view (as in styles.css)
const TEXT_TOP = 176 // drawing units: top of the text block ("PORTFOLIO WEBSITE")
const TEXT_BOTTOM = 552 // bottom of the text block ("An Engineer Imagines")
const TEXT_START = 88 // where the text block starts on phones, just below the header
// px left free above the footer: room for the "Swipe up for Work" hint
// (HomeHint in Hints.js, .home-hint in styles.css); was 16 without it
const FOOTER_GAP = 60

const DESKTOP = { viewBox: '0 0 583 720', textTransform: undefined }

// The viewBox for the 38% box and the text block's transform, from the box
// and the footer as they are on the page
function phoneLayout(svg) {
  if (!svg || !window.matchMedia(STACKED).matches) return DESKTOP
  const box = svg.getBoundingClientRect()
  if (!box.height) return DESKTOP
  const svh = box.height / (1 - WORK_VIEW) // the box is (1 - WORK_VIEW) svh high
  const s = Math.min(box.width / 583, (0.6 * svh) / 720)
  // Box top = 3D view's bottom; the drawing's 0 sits HEADER_LIFT above it
  const top = (HEADER_LIFT * svh) / s
  const height = box.height / s
  // Bottom of the room for the text, in drawing units
  const footer = document.querySelector('.site-footer')
  const footerTop = footer ? footer.getBoundingClientRect().top : box.bottom
  const limit = top + (footerTop - FOOTER_GAP - box.top) / s
  const k = Math.min(1, (limit - TEXT_START) / (TEXT_BOTTOM - TEXT_TOP))
  return {
    viewBox: `0 ${top} 583 ${height}`,
    // Scaled about the text's left edge (x 40), its top moved to TEXT_START
    textTransform: `translate(40 ${TEXT_START}) scale(${k}) translate(-40 ${-TEXT_TOP})`,
  }
}

export default function HomeOverlay() {
  const svg = React.useRef()
  const [layout, setLayout] = React.useState(DESKTOP)
  React.useLayoutEffect(() => {
    const update = () => setLayout(phoneLayout(svg.current))
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  // Just a Figma export, the fill is animated
  return (
    <div className="overlay home-overlay">
      <a.svg
        ref={svg}
        viewBox={layout.viewBox}
        xmlns="http://www.w3.org/2000/svg"
      >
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

        <g className="home-header">
          <HeaderMarks />
        </g>
        {/* On phones moved up under the header and scaled to fit (phoneLayout) */}
        <g transform={layout.textTransform}>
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
            children="PORTFOLIO WEBSITE - NIKLAS HASCHKE"
          />
        </text>
        <text
          // Black like the sentence below; only "Beaubourg" is orange. The
          // previous heading had fill="#E8B059" here, on the whole text.
          style={{ whiteSpace: 'pre' }}
          fontFamily="Inter"
          // Was 52 for the one-line "Beaubourg —"
          fontSize={40}
          fontWeight="bold"
          letterSpacing="0em"
        >
          {/* Previous heading (with fill="#E8B059" on the text):
          <tspan x={40} y={257.909} children={'Beaubourg \u2014'} />
          */}
          <tspan x={40} y={236}>
            {'From '}
            <tspan fill="#E8B059">Beaubourg</tspan>
            {' to'}
          </tspan>
          <tspan x={40} y={278} children="Engineering Ephemera" />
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
          // 48 for the shorter sentences in the comments below, 36 for the
          // previous split of this one
          fontSize={32}
          fontWeight={600} // semibold; was "bold" (700)
          letterSpacing="0em"
        >
          {/* Previous sentence. To bring it back, uncomment these lines and
              comment out the new ones below.
          <tspan x={40} y={321.909} children="Behold the sign and " />
          <tspan x={40} y={372.909} children="the very Hallowed " />
          <tspan x={40} y={423.909} children="Names of God full of " />
          <tspan x={40} y={474.909} children="power. Obey the " />
          <tspan x={40} y={525.909} children="power of this our " />
          <tspan x={40} y={576.909} children="pentacle;" />
          Gradually, as we worked, a philosophy for what we were doing emerged. The piece began to absorb in a very visible way what was happening. Its shape was almost a structural diagram of the forces within. 
          */}

          {/* Previous sentence (at fontSize 48):
          <tspan x={40} y={321.909} children="Beaubourg is for me " />
          <tspan x={40} y={372.909} children="the beginning of my " />
          <tspan x={40} y={423.909} children="real career." />
          */}

          {/* Previous split, at fontSize 36, under the one-line heading:
          <tspan x={40} y={312} children="Gradually, as we worked, " />
          <tspan x={40} y={350} children="a philosophy for what " />
          <tspan x={40} y={388} children="we were doing emerged. " />
          <tspan x={40} y={426} children="The piece began to " />
          <tspan x={40} y={464} children="absorb in a very visible " />
          <tspan x={40} y={502} children="way what was happening." />
          */}

          {/* Split into lines by hand: an SVG does not wrap text */}
          <tspan x={40} y={330} children="Gradually, as we worked, a " />
          <tspan x={40} y={364} children="philosophy for what we " />
          <tspan x={40} y={398} children="were doing emerged. The " />
          <tspan x={40} y={432} children="piece began to absorb in " />
          <tspan x={40} y={466} children="a very visible way what " />
          <tspan x={40} y={500} children="was happening." />
        </text>
        <text
          style={{ whiteSpace: 'pre' }}
          fontFamily="Inter"
          fontSize={10.5}
          fontWeight={500}
          letterSpacing="0em"
        >
          {/* Was at x={326} y={640.318}. Now just below the sentence, its right
              end in line with the end of the sentence's last line (textAnchor
              end: x is where the text ends) */}
          <tspan
            x={494}
            y={548}
            textAnchor="end"
            children="An Engineer Imagines"
          />
        </text>
        </g>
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
