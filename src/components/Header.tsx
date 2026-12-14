import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { site } from '../config/site'
import { InstagramIcon } from './BrandIcons'

const navigation = [
  { label: 'Perfil', to: '/#sobre-mi' },
  { label: 'Áreas', to: '/#areas' },
  { label: 'Consulta', to: '/#consulta' },
  { label: 'Agenda', to: '/#agenda' },
  { label: 'Contacto', to: '/#contacto' },
]

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label={`${site.name}, inicio`} onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">PF</span>
          <span className="brand-copy">
            <strong>{site.name}</strong>
            <span>{site.title}</span>
          </span>
        </Link>

        <nav
          className={`primary-navigation${menuOpen ? ' is-open' : ''}`}
          id="primary-navigation"
          aria-label="Navegación principal"
        >
          {navigation.map((item) => (
            <Link key={item.to} to={item.to} onClick={closeMenu}>{item.label}</Link>
          ))}
          <a
            className="nav-social-link"
            href={site.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram ${site.instagramHandle}`}
            onClick={closeMenu}
          >
            <InstagramIcon size={17} />
            Instagram
          </a>
        </nav>

        <div className="header-actions">
          <Link
            className="button button-small header-booking-link"
            to="/reservar"
            aria-label="Agendar consulta sin costo"
          >
            <span className="header-cta-wide">Agendar consulta sin costo</span>
            <span className="header-cta-compact" aria-hidden="true">Agendar</span>
          </Link>
          <button
            className="nav-toggle"
            type="button"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-controls="primary-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
          >
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  )
}
