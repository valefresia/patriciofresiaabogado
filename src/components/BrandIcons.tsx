import { FaInstagram, FaWhatsapp } from 'react-icons/fa6'

interface BrandIconProps {
  size?: number
}

export function WhatsAppIcon({ size = 18 }: BrandIconProps) {
  return <FaWhatsapp size={size} aria-hidden="true" focusable="false" />
}

export function InstagramIcon({ size = 18 }: BrandIconProps) {
  return <FaInstagram size={size} aria-hidden="true" focusable="false" />
}
