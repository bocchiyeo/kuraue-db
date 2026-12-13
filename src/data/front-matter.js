// Parses a profile file: a JSON-valued front matter block between "---" lines,
// followed by a Markdown body. Each front matter line is `key: <JSON value>`,
// except `order`, which is a bare number.

export const parseFrontMatter = (source, path, kind = 'profile') => {
  source = source.replace(/^\uFEFF/, '')
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)

  if (!match) {
    throw new Error(`${kind} is missing front matter: ${path}`)
  }

  const [, frontMatter, content] = match
  const metadata = Object.fromEntries(
    frontMatter.split(/\r?\n/).map((line) => {
      const field = line.match(/^([a-zA-Z]+):\s*(.*)$/)

      if (!field) {
        throw new Error(`Invalid front matter in ${kind.toLowerCase()}: ${path}`)
      }

      try {
        return [field[1], field[1] === 'order' ? Number(field[2]) : JSON.parse(field[2])]
      } catch (error) {
        throw new Error(`Invalid ${field[1]} value in ${kind.toLowerCase()}: ${path}`, {
          cause: error,
        })
      }
    }),
  )

  return { metadata, content: content.trim() }
}

export const requireFields = (metadata, fields, path, kind = 'profile') => {
  for (const field of fields) {
    if (typeof metadata[field] !== 'string' || !metadata[field]) {
      throw new Error(`${kind} requires a non-empty ${field}: ${path}`)
    }
  }

  if (!Number.isInteger(metadata.order)) {
    throw new Error(`${kind} requires an integer order: ${path}`)
  }
}
