import { WhatsAppIcon } from './BrandIcons'
import { whatsappUrl } from '../config/site'

export function FloatingWhatsAppButton() {
  return (
    <a
      className="floating-whatsapp"
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Consultar por WhatsApp"
    >
      <WhatsAppIcon size={21} />
      <span>Consultar por WhatsApp</span>
    </a>
  )
}
