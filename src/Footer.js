import React from 'react'

// Brand icons, drawn in the current text colour so hover tints them too
const ICON_SIZE = 20

const svgProps = {
  width: ICON_SIZE,
  height: ICON_SIZE,
  viewBox: '0 0 24 24',
  'aria-hidden': true,
  // Inline size: the stacked (mobile) layout has a CSS rule that stretches
  // every <svg> to full width, meant for Home's drawing
  style: { display: 'block', width: ICON_SIZE, height: ICON_SIZE, flexShrink: 0 },
}

function LinkedInIcon() {
  return (
    <svg {...svgProps} fill="currentColor">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  )
}

function InstagramIcon() {
  return (
    <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth={2}>
      <rect x="2" y="2" width="20" height="20" rx="5.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  )
}

function GitHubIcon() {
  return (
    <svg {...svgProps} fill="currentColor">
      <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.62-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.69.82.57A12 12 0 0 0 12 .3" />
    </svg>
  )
}

const SOCIAL_LINKS = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/niklas-haschke-245062185/',
    Icon: LinkedInIcon,
  },
  { label: 'Instagram', href: 'https://www.instagram.com/hque_/', Icon: InstagramIcon },
  { label: 'GitHub', href: 'https://github.com/NHQue', Icon: GitHubIcon },
]

export default function Footer({ onNavigate, activeSection, fill }) {
  const [hovered, setHovered] = React.useState(null)
  // Only a real mouse: on phones a tap counts as entering but never as leaving,
  // so the tapped item kept the hover colour after moving on to another section
  const hoverWithMouse = (e, name) => {
    if (e.pointerType === 'mouse') setHovered(name)
  }

  const handleMenuClick = (item) => {
    if (activeSection === item) {
      onNavigate(null)
    } else {
      onNavigate(item)
    }
  }

  const baseColor = fill?.get ? fill.get() : fill || '#202020'

  return (
    <footer
      className="site-footer"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        width: '100%',
        height: '68px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 40px',
        pointerEvents: 'none',
        zIndex: 10,
        boxSizing: 'border-box',
      }}
    >
      {/* Nav items */}
      <nav
        style={{
          display: 'flex',
          flexDirection: 'row',
          gap: '0px',
          alignItems: 'center',
          pointerEvents: 'auto',
        }}
      >
        {['Work', 'Expertise', 'About'].map((item) => (
          <div
            key={item}
            className={activeSection === item ? 'is-active' : undefined}
            onClick={() => handleMenuClick(item)}
            onPointerEnter={(e) => hoverWithMouse(e, item)}
            onPointerLeave={() => setHovered(null)}
            style={{
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
              fontSize: '15px',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color:
                hovered === item || activeSection === item
                  ? '#E8B059'
                  : baseColor,
              padding: '0 24px',
              transition: 'color 0.25s ease',
              userSelect: 'none',
              // Subtle active indicator on bottom
              borderBottom:
                activeSection === item
                  ? '2px solid #E8B059'
                  : '2px solid transparent',
              paddingBottom: activeSection === item ? '2px' : '4px',
            }}
          >
            {item}
          </div>
        ))}
      </nav>

      {/* Social links */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          pointerEvents: 'auto',
        }}
      >
        {SOCIAL_LINKS.map(({ label, href, Icon }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={label}
            title={label}
            onPointerEnter={(e) => hoverWithMouse(e, label)}
            onPointerLeave={() => setHovered(null)}
            style={{
              display: 'flex',
              color: hovered === label ? '#E8B059' : baseColor,
              opacity: hovered === label ? 1 : 0.45,
              padding: '0 14px',
              transition:
                'color 0.25s ease, opacity 0.25s ease, translate 0.25s ease',
            }}
          >
            <Icon />
          </a>
        ))}
      </div>
    </footer>
  )
}
