export interface PressCase {
  id: string
  title: string
  source: string
  url: string
  thumbnail?: string
  quote?: string
}

const caseImages = import.meta.glob<string>('../assets/cases/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
})

function getThumbnail(id: string): string | undefined {
  return caseImages[`../assets/cases/${id}.webp`]
}

export const pressCases: PressCase[] = [
  {
    id: 'el-ocho',
    title: 'Dictaron 45 días de arresto domiciliario para el hombre que atropelló y mató a una mujer',
    source: 'El Ocho',
    url: 'https://www.elocho.tv/locales/dictaron-45-dias-de-arresto-domiciliario-para-el-hombre-que-atropello-y-mato-a-una-mujer-104684.html',
    thumbnail: getThumbnail('el-ocho'),
  },
  {
    id: 'la-gaceta',
    title: 'Accidente mortal en San Miguel y Marcos Paz: la familia del taxista reclamó justicia',
    source: 'La Gaceta',
    url: 'https://www.lagaceta.com.ar/nota/988717/seguridad/accidente-mortal-san-miguel-marcos-paz-familia-taxista-reclamo-justicia.html',
    thumbnail: getThumbnail('la-gaceta'),
  },
  {
    id: 'contexto-tucuman',
    title: 'Una amante podría favorecer al médico tucumano acusado de homicidio en Santiago del Estero',
    source: 'Contexto Tucumán',
    url: 'https://www.contextotucuman.com/nota/401916/una-amante-podria-favorecer-al-medico-tucumano-acusado-de-homicidio-en-santiago-del-estero.html',
    thumbnail: getThumbnail('contexto-tucuman'),
  },
  {
    id: 'tucuman-a-las-7',
    title: 'Estafa por 187 mil millones a tucumanos: “Soy un empresario de bien, no quise hacer daño”',
    source: 'Tucumán a las 7',
    url: 'https://tucumanalas7.com.ar/policiales/estafa-por-187-mil-millones-a-tucumanos-soy-un-empresario-de-bien-no-quise-hacer-dano/',
    thumbnail: getThumbnail('tucuman-a-las-7'),
  },
  {
    id: 'el-poligrafo',
    title: 'Persecución, disparos y choques en Tucumán: secuestraron 1.200 kilos de hojas de coca',
    source: 'Diario El Polígrafo',
    url: 'https://diarioelpoligrafo.com/persecucion-disparos-y-choques-en-tucuman-secuestraron-1-200-kilos-de-hojas-de-coca/',
    thumbnail: getThumbnail('el-poligrafo'),
  },
]
