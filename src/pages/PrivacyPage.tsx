import { Link } from 'react-router-dom'
import { SectionHeading } from '../components/SectionHeading'
import { site } from '../config/site'

export function PrivacyPage() {
  return (
    <main className="section privacy-page">
      <div className="container privacy-container">
        <Link className="back-link" to="/">← Volver al inicio</Link>
        <SectionHeading level="h1" eyebrow="Información legal" title="Política de privacidad" description="Texto base editable. Revisar y completar antes de publicar el sitio." />
        <div className="privacy-content">
          <p><strong>Responsable.</strong> Patricio Fresia, abogado penalista, con domicilio profesional en {site.location}. Para consultas sobre privacidad: <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
          <h2>Datos que se solicitan</h2>
          <p>El formulario de reserva solicita nombre y apellido, correo electrónico, teléfono y un motivo breve de consulta. No incluyas datos sensibles ni información confidencial del caso en ese campo.</p>
          <h2>Finalidad y conservación</h2>
          <p>Los datos se utilizarán para responder consultas, coordinar una entrevista y, cuando el calendario esté conectado, gestionar la invitación a una videollamada. El plazo de conservación y el procedimiento de eliminación deben ser definidos por el responsable antes de habilitar reservas reales.</p>
          <h2>Calendario y videollamadas</h2>
          <p>La integración con Google Calendar y Google Meet está pendiente de configuración. Antes de activar el servicio, se debe revisar la información que se comparte con esos proveedores y actualizar esta política.</p>
          <h2>Cookies y almacenamiento local</h2>
          <p>Actualmente no se utilizan cookies de seguimiento ni herramientas publicitarias. El sitio guarda en el almacenamiento local del navegador la preferencia del aviso de cookies. Esta preferencia puede borrarse desde la configuración del navegador.</p>
          <h2>Tus derechos y contacto</h2>
          <p>Para consultar, actualizar o solicitar la eliminación de tus datos, escribí a <a href={`mailto:${site.email}`}>{site.email}</a>. Agregar aquí el procedimiento y los plazos definitivos antes del lanzamiento.</p>
          <div className="todo-callout"><strong>TODO antes de publicar:</strong> validar este texto con el profesional, completar domicilio y plazos de retención, y documentar el tratamiento de datos del calendario.</div>
        </div>
      </div>
    </main>
  )
}
