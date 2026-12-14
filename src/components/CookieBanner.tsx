import { useEffect, useState } from 'react'

const preferenceKey = 'patricio-fresia-cookie-preferences'

export function CookieBanner() {
  const [visible, setVisible] = useState(() => localStorage.getItem(preferenceKey) === null)

  useEffect(() => {
    function openPreferences() {
      setVisible(true)
    }
    window.addEventListener('open-cookie-preferences', openPreferences)
    return () => window.removeEventListener('open-cookie-preferences', openPreferences)
  }, [])

  function savePreferences() {
    localStorage.setItem(preferenceKey, 'necessary-only')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <aside className="cookie-banner" aria-label="Preferencias de cookies">
      <div>
        <strong>Preferencias de cookies</strong>
        <p>Este sitio solo utiliza almacenamiento local necesario para recordar esta preferencia. No usamos cookies de seguimiento.</p>
      </div>
      <button className="button button-small" onClick={savePreferences}>Aceptar y continuar</button>
    </aside>
  )
}
