// Ícones em SVG inline (traço), herdam a cor do texto via currentColor.
const base = {
  className: 'icon',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

export const SearchIcon = (props) => (
  <svg {...base} {...props}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
)

export const CloseIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
)

export const HeartIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.6 8.2 3.4 5 6.6 5c2 0 3.5 1.1 5.4 3.2C13.9 6.1 15.4 5 17.4 5c3.2 0 5 3.2 3.9 6.3-1.8 4.6-9.3 9.2-9.3 9.2Z" />
  </svg>
)

export const ChevronLeftIcon = (props) => (
  <svg {...base} {...props}>
    <path d="m15 18-6-6 6-6" />
  </svg>
)

export const ChevronRightIcon = (props) => (
  <svg {...base} {...props}>
    <path d="m9 18 6-6-6-6" />
  </svg>
)

export const ExternalIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
)

export const SunIcon = (props) => (
  <svg {...base} {...props}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
)

export const MoonIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
  </svg>
)

export const SparkIcon = (props) => (
  <svg {...base} strokeWidth={2.4} {...props}>
    <path d="m13 2-9 12h7l-1 8 9-12h-7l1-8Z" />
  </svg>
)

export const ArrowLeftIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M19 12H5M11 18l-6-6 6-6" />
  </svg>
)

/** Marca do app: uma etiqueta de preço com furo e barbante. */
export function BrandMark({ className = 'brand__mark' }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 3c-2 0-3.6 1-4.4 2.6L9.4 17.8c-.6 1.2-.4 2.6.6 3.5l9.5 9.9c1.4 1.5 3.8 1.5 5.2 0l8.5-8.9c1.4-1.5 1.4-3.8 0-5.2L23.2 4.2C22.4 3.4 21.4 3 20 3Z" fill="#ffd23f" transform="rotate(-18 20 20)" />
      <circle cx="19" cy="12.5" r="2.6" fill="#1b1535" />
      <path d="M14.5 21.5h9M14.5 26h5.5" stroke="#1b1535" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

/** Ilustração para estados vazios: etiqueta de preço vazia. */
export function TagArt({ className = 'state__art' }) {
  return (
    <svg className={className} viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <path d="M52 12H80a4 4 0 0 1 4 4v28a4 4 0 0 1-1.2 2.8L47 82.6a4 4 0 0 1-5.6 0L13.4 54.6a4 4 0 0 1 0-5.6L49.2 13.2A4 4 0 0 1 52 12Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" strokeDasharray="2 9" strokeLinecap="round" />
      <circle cx="68" cy="28" r="6" stroke="currentColor" strokeWidth="4" />
    </svg>
  )
}

export function AlertArt({ className = 'state__art' }) {
  return (
    <svg className={className} viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <path d="M48 14 86 80H10L48 14Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
      <path d="M48 40v22" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <circle cx="48" cy="71" r="3.2" fill="currentColor" />
    </svg>
  )
}
