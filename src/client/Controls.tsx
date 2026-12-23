import type { PointerEvent } from 'react'
import { shoreLocation, walkKeys, type Position } from './runtime/shore'

export function MiniMap({
  position,
  heading,
}: {
  position: Position
  heading: number
}) {
  const spot = shoreLocation(position)
  const degrees = (position.angle * 180) / Math.PI
  return (
    <svg
      className="minimap"
      viewBox="-56 -56 112 112"
      role="img"
      aria-label={'Vị trí câu · ' + spot.name}
    >
      <defs>
        <linearGradient id="pond" x2="0" y2="1">
          <stop stopColor="#195761" />
          <stop offset="1" stopColor="#6fc9b8" />
        </linearGradient>
        <linearGradient id="rim" x2="0" y2="1">
          <stop stopColor="#fff9a6" />
          <stop offset=".46" stopColor="#dbaa57" />
          <stop offset="1" stopColor="#a9652f" />
        </linearGradient>
      </defs>
      <circle r="54" fill="url(#rim)" stroke="#69391d" strokeWidth="3" />
      <circle r="48" fill="#8bca38" stroke="#763b1c" strokeWidth="2.5" />
      <circle r="37" fill="url(#pond)" stroke="#ffdc78" strokeWidth="6" />
      <circle r="33" fill="none" stroke="#b2ffd7" strokeWidth="2" />
      {Array.from({ length: 19 }, (_, i) => (
        <g key={i} transform={`rotate(${(i * 360) / 19}) translate(0 -43)`}>
          <circle r="5.3" fill="#137559" />
          <circle r="4.3" cy="1" fill={i % 4 ? '#82c42c' : '#ff7a92'} />
          <circle r="2.6" cy="2" fill={i % 4 ? '#cef644' : '#ffdda3'} />
        </g>
      ))}
      {[-62, 22, 128].map((angle) => (
        <g
          key={angle}
          transform={`rotate(${angle}) translate(0 -42) rotate(${-angle})`}
          stroke="#78351d"
          strokeWidth="1.6"
          strokeLinejoin="round"
        >
          <path d="M-5 -1h10v6H-5z" fill="#ffed98" />
          <path fill="#ff6831" d="M-8 0l8-7 8 7z" />
        </g>
      ))}
      <path
        d="M-19 -10h10m-7 4h4m21 15h11m-8 4h3"
        stroke="#a3ffff"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <g
        transform={`translate(${spot.x * 1.33} ${spot.z * 1.33}) rotate(${heading - degrees})`}
      >
        <path d="M0 -3L-12 -27Q0 -32 12 -27Z" fill="#fff885" opacity=".56" />
        <path
          d="M0 -11L7 5 0 2 -7 5Z"
          fill="#f5333b"
          stroke="#68302b"
          strokeLinejoin="round"
          strokeWidth="5"
        />
        <path
          d="M0 -11L7 5 0 2 -7 5Z"
          fill="#ff4c3c"
          stroke="white"
          strokeLinejoin="round"
          strokeWidth="2.5"
        />
      </g>
    </svg>
  )
}

const directions = [
  'Tiến ra mép cầu',
  'Đi dọc bờ sang trái',
  'Lùi lại',
  'Đi dọc bờ sang phải',
]
export function WalkPad({
  move,
  release,
  focus,
  disabled,
}: {
  move: (source: string | number, code: string) => void
  release: (source: string) => void
  focus: () => void
  disabled: boolean
}) {
  return (
    <section className="walk-pad" aria-label="Di chuyển quanh ao">
      {walkKeys.map((key, i) => (
        <button
          key={key}
          data-code={key}
          aria-label={directions[i] + ' ' + key.slice(-1)}
          disabled={disabled}
          onPointerDown={(event: PointerEvent<HTMLButtonElement>) => {
            if (event.button !== 0) return
            event.preventDefault()
            event.currentTarget.setPointerCapture(event.pointerId)
            focus()
            move(event.pointerId, key)
          }}
          onClick={(event) => {
            if (!event.detail) {
              move('tap', key)
              release('tap')
            }
            focus()
          }}
        >
          <svg
            viewBox="0 0 32 32"
            width="30"
            height="30"
            style={{ transform: 'rotate(' + -90 * i + 'deg)' }}
            aria-hidden="true"
          >
            <path
              d="M16 3L29 19 20 17 20 27 12 27 12 17 3 19Z"
              fill="currentColor"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </svg>
          <kbd>{key.slice(-1)}</kbd>
        </button>
      ))}
      <span>Di chuyển</span>
    </section>
  )
}
