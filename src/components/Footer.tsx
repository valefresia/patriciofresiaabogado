import { Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { site, whatsappUrl } from '../config/site'
import { InstagramIcon, WhatsAppIcon } from './BrandIcons'

const footerNavigation = [
  { label: 'Inicio', to: '/' },
  { label: 'Perfil', to: '/#sobre-mi' },
  { label: 'Áreas', to: '/#areas' },
  { label: 'Consulta', to: '/#consulta' },
  { label: 'Agenda', to: '/#agenda' },
  { label: 'Contacto', to: '/#contacto' },
]

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-identity">
            <Link to="/" className="footer-brand">{site.name}</Link>
            <p>{site.title} · {site.location}</p>
          </div>
          <nav className="footer-navigation" aria-label="Navegación del pie de página">
            {footerNavigation.map((item) => (
              <Link key={item.to} to={item.to}>{item.label}</Link>
            ))}
          </nav>
          <div className="footer-links">
            <a href={`mailto:${site.email}`} aria-label={`Enviar correo a ${site.email}`}>
              <Mail size={17} aria-hidden="true" /> Email
            </a>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="Contactar por WhatsApp">
              <WhatsAppIcon size={18} /> WhatsApp
            </a>
            <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label={`Instagram ${site.instagramHandle}`}>
              <InstagramIcon size={17} /> Instagram
            </a>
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
