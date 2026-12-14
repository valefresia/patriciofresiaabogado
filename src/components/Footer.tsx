import { Link } from 'react-router-dom'
import { AtSign, Mail, MessageCircle } from 'lucide-react'
import { site, whatsappUrl } from '../config/site'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-main">
          <div>
            <Link to="/" className="footer-brand">{site.name}</Link>
            <p>{site.title} · {site.location}</p>
          </div>
          <div className="footer-links">
            <a href={`mailto:${site.email}`} aria-label={`Enviar correo a ${site.email}`}><Mail size={17} /> Email</a>
            <a href={whatsappUrl} target="_blank" rel="noreferrer" aria-label="Contactar por WhatsApp"><MessageCircle size={17} /> WhatsApp</a>
            <a href={site.instagramUrl} target="_blank" rel="noreferrer" aria-label={`Instagram ${site.instagramHandle}`}><AtSign size={17} /> Instagram</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>Los resultados dependen de las circunstancias de cada caso. La información de este sitio no constituye asesoramiento legal.</p>
          <div className="footer-legal-links">
            <Link to="/privacidad">Política de privacidad</Link>
            <button type="button" onClick={() => window.dispatchEvent(new Event('open-cookie-preferences'))}>Preferencias de cookies</button>
          </div>
        </div>
      </div>
    </footer>
  )
}
