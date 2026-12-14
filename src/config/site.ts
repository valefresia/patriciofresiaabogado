export const site = {
  name: 'Patricio Fresia',
  title: 'Abogado Penalista',
  email: 'cacofresia12@gmail.com',
  whatsappNumber: '5493816975501',
  whatsappDisplay: '+54 9 3816 97-5501',
  whatsappMessage: 'Hola, vengo de la web y quiero hacer una consulta sobre mi caso.',
  instagramHandle: '@abogado.patriciofresia',
  instagramUrl: 'https://www.instagram.com/abogado.patriciofresia/',
  location: 'San Miguel de Tucumán',
  timezone: 'America/Argentina/Tucuman',
  consultationMessage: 'Consulta inicial sin costo',
} as const

export const whatsappUrl = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(site.whatsappMessage)}`
