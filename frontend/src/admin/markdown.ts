// ![alt](src) or ![alt](<src with spaces>); group 1 or 2 is the src.
const IMAGE = /!\[[^\]]*\]\(\s*(?:<([^>]+)>|([^)\s]+))[^)]*\)/g

function fileName(src: string) {
  const name = src.split(/[\\/]/).pop()!
  try {
    return decodeURIComponent(name)
  } catch {
    return name
  }
}

// Names of the images that still point at a file on someone's computer.
export const localImages = (content: string) =>
  [...content.matchAll(IMAGE)]
    .map((m) => m[1] ?? m[2])
    .filter((src) => !/^(https?:|data:|\/)/i.test(src))
    .map(fileName)

// Points every image with this local file name at its uploaded URL.
export const replaceLocalImage = (content: string, name: string, url: string) =>
  content.replace(IMAGE, (image, a, b) => {
    const src = a ?? b
    return localImages(image).includes(name) ? image.replace(src, () => url) : image
  })

// Front matter fills in the title, description and category. Without a title
// there, a leading "# heading" becomes the title and leaves the body.
export function parseMarkdownFile(raw: string) {
  let content = raw.replace(/\r\n/g, '\n')
  const meta: { title?: string; description?: string; category?: string } = {}

  const front = content.match(/^---\n([\s\S]*?)\n---(?:\n|$)/)
  if (front) {
    content = content.slice(front[0].length)
    for (const [, key, value] of front[1].matchAll(/^(title|description|category):[ \t]*(.+)$/gim)) {
      meta[key.toLowerCase() as keyof typeof meta] = value.trim().replace(/^(['"])(.*)\1$/, '$2')
    }
  }

  const heading = content.match(/^\s*#[ \t]+(.+?)[ \t]*(?:\n|$)/)
  if (heading && (!meta.title || meta.title === heading[1])) {
    meta.title = heading[1]
    content = content.slice(heading[0].length)
  }
  return { ...meta, content: content.trimStart() }
}
