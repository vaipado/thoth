import { useState } from 'react'

function initials(text = '') {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

/**
 * Imagem com cadeia de alternativas (`sources`), carregamento tardio e um fundo
 * desfocado da própria arte (ambient) que preenche as laterais quando a proporção difere.
 * Se tudo falhar, mostra as iniciais do jogo.
 */
export default function SafeImage({ sources = [], alt, className, eager = false }) {
  const [stage, setStage] = useState(0)
  const key = sources.join('|')
  const [lastKey, setLastKey] = useState(key)

  if (key !== lastKey) {
    setLastKey(key)
    setStage(0)
  }

  const src = sources[stage]

  if (!src) {
    return (
      <div className="img-fallback" role="img" aria-label={alt}>
        {initials(alt) || '🎮'}
      </div>
    )
  }

  return (
    <>
      <span className="ambient" style={{ backgroundImage: `url("${src}")` }} aria-hidden="true" />
      <img
        key={src}
        src={src}
        alt={alt}
        className={className}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setStage((s) => s + 1)}
      />
    </>
  )
}
