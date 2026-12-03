// ~/scripts/components/legal-documents/CustomDocumentsController.ts
import { ref, watch, nextTick, type Ref } from "vue"
import Html2PdfOptions from "html2pdf.js"
import { PaperOrientation } from "~/scripts/constants/Paper"

export interface CustomDocumentsProps {
  content: string
  paperOrientation: string
}

export interface PaginationOptions {
  safetyBufferPx?: number
}

const ATOMIC_TAGS = new Set(["IMG", "SVG", "CANVAS", "VIDEO", "IFRAME", "HR", "BR"])
const TEXT_CONTAINER_TAGS = new Set(["P", "SPAN", "DIV", "LI", "BLOCKQUOTE", "H1", "H2", "H3", "H4", "H5", "H6"])

export class CustomDocumentsController {
  pages: Ref<string[]> = ref<string[]>([])
  isProcessing: Ref<boolean> = ref<boolean>(false)
  isExporting: Ref<boolean> = ref<boolean>(false)

  private props: CustomDocumentsProps
  private emit: (...args: any[]) => void
  private safetyBufferPx: number

  constructor(props: CustomDocumentsProps, emit: any, options: PaginationOptions = {}) {
    this.props = props
    this.emit = emit
    this.safetyBufferPx = options.safetyBufferPx ?? 4

    watch(
      () => [this.props.content, this.props.paperOrientation],
      async () => {
        await nextTick()
        await this.paginateHtml()
      },
      { immediate: true }
    )
  }

  /**
   * Measures the exact inner width & usable height of `.paper-content`
   * directly from the rendered <Paper> DOM element so letterhead/footer offsets are exact.
   */
  private measurePaperContentBounds(): { widthPx: number; heightPx: number } {
    const paperContentEl = document.querySelector(
      "#legal-documents-custom-documents .paper-content"
    ) as HTMLElement | null

    if (paperContentEl && paperContentEl.clientWidth > 0 && paperContentEl.clientHeight > 0) {
      return {
        widthPx: paperContentEl.clientWidth,
        heightPx: paperContentEl.clientHeight - this.safetyBufferPx,
      }
    }

    // Fallback to standard A4 at 96 DPI if measured before initial mount
    const isLandscape = this.props.paperOrientation === PaperOrientation.Landscape
    const mmToPx = 96 / 25.4
    const widthMm = isLandscape ? 297 : 210
    const heightMm = isLandscape ? 210 : 297
    const defaultMarginMm = 15

    return {
      widthPx: (widthMm - defaultMarginMm * 2) * mmToPx,
      heightPx: (heightMm - defaultMarginMm * 2) * mmToPx - this.safetyBufferPx,
    }
  }

  async paginateHtml(): Promise<string[]> {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return []
    }

    const rawHtml = this.props.content ?? ""
    if (!rawHtml.trim()) {
      this.pages.value = [""]
      return [""]
    }

    this.isProcessing.value = true
    let measurer: HTMLDivElement | null = null

    try {
      if (document.fonts) {
        await document.fonts.ready
      }

      // Ensure at least 1 <Paper> sheet is mounted so `.paper-content` can be measured
      if (this.pages.value.length === 0) {
        this.pages.value = [""]
        await nextTick()
      }

      const { widthPx, heightPx: usableBodyHeightPx } = this.measurePaperContentBounds()

      measurer = this.createHiddenMeasurer(widthPx)
      document.body.appendChild(measurer)

      const sourceContainer = document.createElement("div")
      sourceContainer.innerHTML = rawHtml
      await this.waitForImages(sourceContainer)

      const rawPages: string[] = []
      let currentBody: HTMLElement = document.createElement("div")
      measurer.innerHTML = ""
      measurer.appendChild(currentBody)

      const commitPage = (): void => {
        if (currentBody.innerHTML.trim() !== "") {
          rawPages.push(currentBody.innerHTML)
          currentBody = document.createElement("div")
          measurer!.innerHTML = ""
          measurer!.appendChild(currentBody)
        }
      }

      const splitTable = (tableNode: HTMLTableElement): void => {
        const thead = tableNode.querySelector("thead")
        const rows = Array.from(tableNode.querySelectorAll<HTMLTableRowElement>("tbody > tr, :scope > tr"))

        const createTableShell = () => {
          const tbl = tableNode.cloneNode(false) as HTMLTableElement
          if (thead) tbl.appendChild(thead.cloneNode(true))
          const tbody = document.createElement("tbody")
          tbl.appendChild(tbody)
          return { tbl, tbody }
        }

        let { tbl, tbody } = createTableShell()
        currentBody.appendChild(tbl)

        if (measurer!.offsetHeight > usableBodyHeightPx) {
          currentBody.removeChild(tbl)
          commitPage()
          ;({ tbl, tbody } = createTableShell())
          currentBody.appendChild(tbl)
        }

        rows.forEach((row) => {
          const rowClone = row.cloneNode(true) as HTMLTableRowElement
          tbody.appendChild(rowClone)

          if (measurer!.offsetHeight > usableBodyHeightPx) {
            tbody.removeChild(rowClone)
            if (tbody.children.length === 0) {
              tbody.appendChild(rowClone)
              commitPage()
              ;({ tbl, tbody } = createTableShell())
              currentBody.appendChild(tbl)
            } else {
              commitPage()
              ;({ tbl, tbody } = createTableShell())
              currentBody.appendChild(tbl)
              tbody.appendChild(rowClone)
            }
          }
        })
      }

      const splitTextElementByWords = (el: HTMLElement): void => {
        const words = (el.textContent ?? "").split(/(\s+)/)
        let chunk = ""
        let activeEl = el.cloneNode(false) as HTMLElement
        currentBody.appendChild(activeEl)

        for (let i = 0; i < words.length; i++) {
          const testText = chunk + words[i]
          activeEl.textContent = testText

          if (measurer!.offsetHeight > usableBodyHeightPx && chunk.trim() !== "") {
            activeEl.textContent = chunk
            commitPage()
            activeEl = el.cloneNode(false) as HTMLElement
            currentBody.appendChild(activeEl)
            chunk = words[i].trimStart()
            activeEl.textContent = chunk
          } else {
            chunk = testText
          }
        }
      }

      const processNode = (node: ChildNode): void => {
        if (node.nodeType === Node.TEXT_NODE && !node.textContent?.trim()) return

        const clone = node.cloneNode(true)
        currentBody.appendChild(clone)

        if (measurer!.offsetHeight <= usableBodyHeightPx) return

        currentBody.removeChild(clone)

        if (node.nodeName === "TABLE") {
          splitTable(node as HTMLTableElement)
          return
        }

        const el = node as HTMLElement
        if (node.nodeType === Node.ELEMENT_NODE && el.children.length > 0 && !ATOMIC_TAGS.has(node.nodeName)) {
          const wrapper = el.cloneNode(false) as HTMLElement
          currentBody.appendChild(wrapper)

          if (measurer!.offsetHeight > usableBodyHeightPx) {
            currentBody.removeChild(wrapper)
            commitPage()
            currentBody.appendChild(wrapper)
          }

          const prevBody = currentBody
          currentBody = wrapper
          Array.from(node.childNodes).forEach((child) => processNode(child))
          currentBody = prevBody
          return
        }

        if (currentBody.innerHTML.trim() !== "") {
          commitPage()
          const freshClone = node.cloneNode(true)
          currentBody.appendChild(freshClone)
          if (measurer!.offsetHeight <= usableBodyHeightPx) return
          currentBody.removeChild(freshClone)
        }

        if (node.nodeType === Node.ELEMENT_NODE && TEXT_CONTAINER_TAGS.has(node.nodeName)) {
          splitTextElementByWords(el)
        } else {
          const clamped = node.cloneNode(true) as HTMLElement
          if (clamped.style) {
            clamped.style.maxHeight = `${usableBodyHeightPx}px`
            clamped.style.width = "auto"
          }
          currentBody.appendChild(clamped)
          commitPage()
        }
      }

      Array.from(sourceContainer.childNodes).forEach((node) => processNode(node))
      commitPage()

      this.pages.value = rawPages.length > 0 ? rawPages : [""]
      return this.pages.value
    } finally {
      if (measurer && measurer.parentNode) {
        measurer.parentNode.removeChild(measurer)
      }
      this.isProcessing.value = false
    }
  }

  async exportToPdf(containerEl: HTMLElement | null, filename = "document.pdf"): Promise<void> {
    if (!containerEl || typeof window === "undefined") return

    this.isExporting.value = true
    try {
      const html2pdf = (await import("html2pdf.js")).default
      const isLandscape = this.props.paperOrientation === PaperOrientation.Landscape

      const opt: any = {
        margin: 0,
        filename,
        image: { type: "jpeg" as const, quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          letterRendering: true,
        },
        jsPDF: {
          unit: "mm" as const,
          format: "a4" as const,
          orientation: (isLandscape ? "landscape" : "portrait") as "landscape" | "portrait",
        },
        pagebreak: {
          mode: ["css"] as const,
          after: ".paper-wrapper",
        },
      }

      await html2pdf().set(opt).from(containerEl).save()
    } finally {
      this.isExporting.value = false
    }
  }

  /* --- Private DOM Utilities --- */

  private createHiddenMeasurer(widthPx: number): HTMLDivElement {
    const div = document.createElement("div")
    // Inherit exact .paper-content typography & spacing rules
    div.className = "paper-content"
    Object.assign(div.style, {
      position: "fixed",
      visibility: "hidden",
      pointerEvents: "none",
      left: "-9999px",
      top: "0",
      width: `${widthPx}px`,
      height: "auto",
      maxHeight: "none",
      overflow: "visible",
      boxSizing: "border-box",
    })
    return div
  }

  private waitForImages(container: HTMLElement): Promise<void[]> {
    const imgs = Array.from(container.querySelectorAll("img"))
    return Promise.all(
      imgs.map((img) => {
        if (img.complete) return Promise.resolve()
        return new Promise<void>((resolve) => {
          img.onload = () => resolve()
          img.onerror = () => resolve()
        })
      })
    )
  }
}
