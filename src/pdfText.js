export const MAX_PDF_BYTES = 5 * 1024 * 1024
export const MAX_PDF_PAGES = 15

export async function extractPdfText(file, loadPdf = () => import('./pdfLoader.js')) {
  if (!/\.pdf$/i.test(file.name)) throw new Error('Choose a PDF file.')
  if (file.size > MAX_PDF_BYTES) throw new Error('Choose a PDF smaller than 5 MB.')
  const { getDocument } = await loadPdf()
  const task = getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    isEvalSupported: false,
  })
  try {
    const document = await task.promise
    if (document.numPages > MAX_PDF_PAGES) throw new Error('Choose a PDF with 15 pages or fewer.')
    const pages = []
    let length = 0
    for (let number = 1; number <= document.numPages; number++) {
      const page = await document.getPage(number)
      const { items } = await page.getTextContent()
      const text = items
        .map((item) => (typeof item.str === 'string' ? item.str + (item.hasEOL ? '\n' : ' ') : ''))
        .join('')
      length += text.length
      if (length > 30_000)
        throw new Error('This PDF contains too much text. Paste the relevant requirements instead.')
      pages.push(text)
    }
    const text = pages.join('\n\n').trim()
    if (!text)
      throw new Error(
        'No readable text found. For scanned PDFs, paste the job description instead.',
      )
    return text
  } catch (error) {
    if (error.name === 'PasswordException')
      throw new Error('This PDF is password protected. Paste its job description instead.')
    if (error.name === 'InvalidPDFException')
      throw new Error('This PDF could not be read. Choose another file or paste the description.')
    throw error
  } finally {
    await task.destroy()
  }
}
