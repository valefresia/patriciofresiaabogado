import { useState } from 'react'

interface CaseThumbnailProps {
  title: string
  source: string
  thumbnail?: string
}

export function CaseThumbnail({ title, source, thumbnail }: CaseThumbnailProps) {
  const [failed, setFailed] = useState(false)

  return (
    <div className="case-thumbnail">
      {thumbnail && !failed ? (
        <img
          src={thumbnail}
          alt={`Miniatura de la nota “${title}”, publicada por ${source}`}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <div
          className="case-thumbnail-placeholder"
          role="img"
          aria-label={`Miniatura no disponible. ${source}`}
        >
          <span>{source}</span>
        </div>
      )}
    </div>
  )
}
