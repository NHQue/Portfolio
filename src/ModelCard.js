import { jobs } from './Overlays/WorkOverlay'

const companyNames = Object.fromEntries(jobs.map((j) => [j.code, j.name]))

const pad = (n) => String(n).padStart(2, '0')

const arrowStyle = (disabled) => ({
  background: 'none',
  border: 'none',
  padding: '0 2px',
  fontSize: '14px',
  lineHeight: 1,
  color: '#202020',
  cursor: disabled ? 'default' : 'pointer',
  opacity: disabled ? 0.15 : 0.6,
})

export default function ModelCard({ slide, onPrev, onNext }) {
  if (!slide) return null
  const { meta: model, index, total } = slide
  const isFirst = index === 0
  const isLast = index === total - 1

  return (
    <div
      style={{
        position: 'absolute', // ← not fixed
        top: '24px', // ← on the OUTER div
        right: '24px', // ← on the OUTER div
        zIndex: 20,
        fontFamily: 'Inter, sans-serif',
        pointerEvents: 'auto',
      }}
    >
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Amber top rule + counter + arrows */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          marginBottom: '12px',
          gap: '12px',
        }}
      >
        <div style={{ flex: 1, height: '2px', background: '#E8B059' }} />
        <span
          style={{
            fontSize: '9px',
            fontWeight: 700,
            letterSpacing: '0.12em',
            color: '#202020',
            opacity: 0.6,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {pad(index + 1)} / {pad(total)}
        </span>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            aria-label="Previous project"
            onClick={onPrev}
            disabled={isFirst}
            style={arrowStyle(isFirst)}
          >
            ←
          </button>
          <button
            aria-label="Next project"
            onClick={onNext}
            disabled={isLast}
            style={arrowStyle(isLast)}
          >
            →
          </button>
        </div>
      </div>

      {/* Project name */}
      <div
        style={{
          fontSize: '22px',
          fontWeight: 700,
          letterSpacing: '-0.02em',
          color: '#202020',
          marginBottom: '16px',
          lineHeight: 1.1,
        }}
      >
        {model.name}
      </div>

      {[
        {
          label: 'COMPANY',
          value: companyNames[model.company] || model.company,
        },
        { label: 'YEAR', value: model.year },
        { label: 'MATERIAL', value: model.structure },
        { label: 'TYPOLOGY', value: model.typology },
      ].map(({ label, value }) => (
        <div
          key={label}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            gap: '32px',
            marginBottom: '6px',
          }}
        >
          <span
            style={{
              fontSize: '7px',
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: '#202020',
              opacity: 0.4,
            }}
          >
            {label}
          </span>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 600,
              letterSpacing: '0.01em',
              color: '#202020',
            }}
          >
            {value}
          </span>
        </div>
      ))}

      <div
        style={{
          width: '100%',
          height: '0.5px',
          background: '#E8B059',
          marginTop: '12px',
          opacity: 0.4,
        }}
      />
    </div>
  )
}
