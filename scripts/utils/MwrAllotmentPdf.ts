import html2pdf from "html2pdf.js"
import { jsPDF } from "jspdf"
import { PaperOrientation, PaperSize } from "../constants/Paper"
import { PdfPaperUtil } from "./PdfPaper"

export class MwrAllotmentPdf {
  static async create(pages: HTMLElement[], filename: string): Promise<jsPDF> {
    if (pages.length === 0) {
      throw new Error("No MWR pages were found.")
    }

    const margin = 19
    const pdf = new jsPDF({
      unit: "mm",
      format: PaperSize.A4,
      orientation: PaperOrientation.Portrait,
    })

    const width = pdf.internal.pageSize.getWidth() - margin * 2
    const height = pdf.internal.pageSize.getHeight() - margin * 2
    const options = {
      ...PdfPaperUtil.getHtml2PdfOptions(margin, filename, PaperSize.A4, PaperOrientation.Portrait),
      filename,
      pagebreak: { mode: [] },
    }

    await document.fonts.ready

    // Capture each print copy separately so a page cut cannot split the next header.
    for (const [index, paper] of pages.entries()) {
      paper.style.setProperty("box-sizing", "border-box", "important")
      paper.style.setProperty("width", width + "mm", "important")
      paper.style.setProperty("min-width", "0", "important")
      paper.style.setProperty("height", "auto", "important")
      paper.style.setProperty("min-height", height + "mm", "important")
      paper.style.setProperty("max-height", "none", "important")
      paper.style.setProperty("margin", "0", "important")
      paper.style.setProperty("padding", "0", "important")

      const canvas: HTMLCanvasElement = await html2pdf().set(options).from(paper).toCanvas().get("canvas")
      try {
        if (!canvas.width || !canvas.height) {
          throw new Error("Unable to render MWR page " + (index + 1))
        }

        if (index > 0) {
          pdf.addPage()
        }

        const scale = Math.min(width / canvas.width, height / canvas.height)
        const imageWidth = canvas.width * scale
        const left = margin + (width - imageWidth) / 2
        pdf.addImage(canvas.toDataURL("image/jpeg", 1), "JPEG", left, margin, imageWidth, canvas.height * scale)
      } finally {
        canvas.width = 0
        canvas.height = 0
      }
    }

    return pdf
  }
}
