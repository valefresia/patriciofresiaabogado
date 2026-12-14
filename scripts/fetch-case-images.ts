import { access, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'

const caseSources = [
  {
    id: 'el-ocho',
    url: 'https://www.elocho.tv/locales/dictaron-45-dias-de-arresto-domiciliario-para-el-hombre-que-atropello-y-mato-a-una-mujer-104684.html',
  },
  {
    id: 'la-gaceta',
    url: 'https://www.lagaceta.com.ar/nota/988717/seguridad/accidente-mortal-san-miguel-marcos-paz-familia-taxista-reclamo-justicia.html',
  },
  {
    id: 'contexto-tucuman',
    url: 'https://www.contextotucuman.com/nota/401916/una-amante-podria-favorecer-al-medico-tucumano-acusado-de-homicidio-en-santiago-del-estero.html',
  },
  {
    id: 'tucuman-a-las-7',
    url: 'https://tucumanalas7.com.ar/policiales/estafa-por-187-mil-millones-a-tucumanos-soy-un-empresario-de-bien-no-quise-hacer-dano/',
  },
  {
    id: 'el-poligrafo',
    url: 'https://diarioelpoligrafo.com/persecucion-disparos-y-choques-en-tucuman-secuestraron-1-200-kilos-de-hojas-de-coca/',
  },
] as const

const outputDirectory = join(process.cwd(), 'src', 'assets', 'cases')
const maxImageBytes = 12 * 1024 * 1024
const userAgent = 'PatricioFresiaCaseThumbnailBuilder/1.0'
const forceRefresh = process.argv.includes('--refresh')

function getAttribute(tag: string, name: string): string | undefined {
  const expression = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')
  const match = expression.exec(tag)
  return match?.[1] ?? match?.[2] ?? match?.[3]
}

function getOpenGraphImage(html: string, pageUrl: string): string | undefined {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? []
  for (const tag of tags) {
    const property = getAttribute(tag, 'property')?.toLowerCase()
      ?? getAttribute(tag, 'name')?.toLowerCase()
    if (property !== 'og:image') continue
    const content = getAttribute(tag, 'content')?.replace(/&amp;/gi, '&')
    if (!content) continue
    try {
      const imageUrl = new URL(content, pageUrl)
      if (imageUrl.protocol === 'https:' || imageUrl.protocol === 'http:') return imageUrl.toString()
    } catch {
      return undefined
    }
  }
  return undefined
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
}

async function fetchThumbnail(pageUrl: string, outputPath: string): Promise<void> {
  const pageResponse = await fetch(pageUrl, {
    headers: { 'User-Agent': userAgent, Accept: 'text/html,application/xhtml+xml' },
    signal: AbortSignal.timeout(20_000),
  })
  if (!pageResponse.ok) throw new Error(`La nota respondió HTTP ${pageResponse.status}.`)

  const imageUrl = getOpenGraphImage(await pageResponse.text(), pageUrl)
  if (!imageUrl) throw new Error('La nota no publica una imagen og:image válida.')

  const imageResponse = await fetch(imageUrl, {
    headers: { 'User-Agent': userAgent, Accept: 'image/*' },
    signal: AbortSignal.timeout(20_000),
  })
  if (!imageResponse.ok) throw new Error(`La imagen respondió HTTP ${imageResponse.status}.`)

  const contentLength = Number(imageResponse.headers.get('content-length') ?? 0)
  if (contentLength > maxImageBytes) throw new Error('La imagen supera el límite de descarga de 12 MB.')
  const imageBytes = Buffer.from(await imageResponse.arrayBuffer())
  if (imageBytes.length > maxImageBytes) throw new Error('La imagen descargada supera el límite de 12 MB.')

  const webp = await sharp(imageBytes, { limitInputPixels: 40_000_000 })
    .rotate()
    .resize({ width: 400, height: 400, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 74, effort: 5 })
    .toBuffer()
  await writeFile(outputPath, webp)
}

async function main(): Promise<void> {
  await mkdir(outputDirectory, { recursive: true })
  let downloadedCount = 0

  for (const item of caseSources) {
    const outputPath = join(outputDirectory, `${item.id}.webp`)
    if (!forceRefresh && await exists(outputPath)) {
      console.log(`Usando miniatura local existente: ${item.id}.webp`)
      continue
    }

    try {
      await fetchThumbnail(item.url, outputPath)
      downloadedCount += 1
      console.log(`Miniatura WebP guardada: ${item.id}.webp`)
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Error desconocido.'
      console.warn(`Sin miniatura para ${item.id}; se mostrará el placeholder. ${reason}`)
    }
  }

  console.log(`Miniaturas nuevas: ${downloadedCount}/${caseSources.length}.`)
}

await main()
