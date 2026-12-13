// Minimal Markdown renderer for profile bodies: headings (h1–h3), paragraphs,
// "-" lists, blockquotes, fenced code, inline code, bold, italic and links.
// All text is HTML-escaped before inline formatting is applied.

const escapeHtml = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')

const renderInline = (value) =>
  escapeHtml(value)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noreferrer">$1</a>',
    )

export const renderMarkdown = (source, { keepLine = () => true } = {}) => {
  if (!source) return ''

  const lines = source.trim().split(/\n/).filter(keepLine)
  let html = ''
  let paragraph = []
  let listItems = []
  let codeLines = []
  let inCodeBlock = false

  const flushParagraph = () => {
    if (!paragraph.length) return
    html += `<p>${renderInline(paragraph.join(' '))}</p>`
    paragraph = []
  }

  const flushList = () => {
    if (!listItems.length) return
    html += `<ul>${listItems.map((item) => `<li>${item}</li>`).join('')}</ul>`
    listItems = []
  }

  for (const rawLine of lines) {
    const line = rawLine.trimEnd()

    if (line.startsWith('```')) {
      flushParagraph()
      flushList()

      if (inCodeBlock) {
        html += `<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`
        codeLines = []
        inCodeBlock = false
      } else {
        inCodeBlock = true
      }
      continue
    }

    if (inCodeBlock) {
      codeLines.push(line)
      continue
    }

    if (!line.trim()) {
      flushParagraph()
      flushList()
      continue
    }

    if (/^#{1,3}\s+/.test(line)) {
      flushParagraph()
      flushList()
      const level = line.match(/^#+/)[0].length
      const text = line.replace(/^#{1,3}\s+/, '')
      html += `<h${level}>${renderInline(text)}</h${level}>`
      continue
    }

    if (/^>\s+/.test(line)) {
      flushParagraph()
      flushList()
      html += `<blockquote>${renderInline(line.replace(/^>\s+/, ''))}</blockquote>`
      continue
    }

    if (/^-\s+/.test(line)) {
      flushParagraph()
      listItems.push(renderInline(line.replace(/^-\s+/, '')))
      continue
    }

    paragraph.push(line)
  }

  flushParagraph()
  flushList()

  if (inCodeBlock && codeLines.length) {
    html += `<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`
  }

  return html
}
