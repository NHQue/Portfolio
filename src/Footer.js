import React from 'react'

export default function Footer({ onNavigate, activeSection, fill }) {
  const [hovered, setHovered] = React.useState(null)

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
            onClick={() => handleMenuClick(item)}
            onMouseEnter={() => setHovered(item)}
            onMouseLeave={() => setHovered(null)}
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
        {[
          {
            label: 'LI',
            href: 'https://www.linkedin.com/in/niklas-haschke-245062185/',
          },
          { label: 'IG', href: 'https://www.instagram.com/hque_/' },
          { label: 'GH', href: 'https://github.com/NHQue' },
        ].map(({ label, href }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noreferrer"
            onMouseEnter={() => setHovered(label)}
            onMouseLeave={() => setHovered(null)}
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '14px',
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: hovered === label ? '#E8B059' : baseColor,
              opacity: hovered === label ? 1 : 0.45,
              padding: '0 24px',
              transition: 'color 0.25s ease, opacity 0.25s ease',
              textDecoration: 'none',
              userSelect: 'none',
            }}
          >
            {label}
          </a>
        ))}
      </div>
    </footer>
  )
}
