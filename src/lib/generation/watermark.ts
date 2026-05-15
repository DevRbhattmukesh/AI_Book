import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib'

export async function applyWatermark(pdfBytes: Uint8Array): Promise<Uint8Array> {
  const pdf = await PDFDocument.load(pdfBytes)
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const pages = pdf.getPages()

  const watermarkText = 'PREVIEW - StorySnap'

  for (const page of pages) {
    const { width, height } = page.getSize()
    const fontSize = Math.min(width, height) * 0.08
    const textWidth = font.widthOfTextAtSize(watermarkText, fontSize)

    page.drawText(watermarkText, {
      x: (width - textWidth * 0.7) / 2,
      y: height / 2,
      size: fontSize,
      font,
      color: rgb(0.5, 0.5, 0.5),
      opacity: 0.3,
      rotate: degrees(45),
    })
  }

  return pdf.save()
}
