import { Link } from 'react-router-dom'
import { site } from '../config/site'

export function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label={`${site.name}, inicio`}>
          <span className="brand-mark" aria-hidden="true">PF</span>
          <span className="brand-copy">
            <strong>{site.name}</strong>
            <span>{site.title}</span>
          </span>
        </Link>
        <Link className="button button-small" to="/reservar">Agendar consulta sin costo</Link>
      </div>
    </header>
  )
}
