import { StatusConstants } from "~/scripts/constants/Status"
import { StrikingOffDocument } from "~/scripts/constants/StrikingOff"
export class StrikingOffDocumentsController {
  documentsElement = ref<HTMLElement | null>(null)

  emitEvents: any

  selectedDocumentId = ref<string>(StrikingOffDocument.Section550)

  constructor(emitEvents: any) {
    this.emitEvents = emitEvents
  }

  async onChecklistItemClicked(itemId: string, hasPaid: boolean): Promise<void> {
    const container = this.documentsElement.value

    if (!hasPaid || !container) {
      return
    }

    const isResolution = itemId === "striking-off-dcr" || itemId === "striking-off-mcr"
    const targetId = isResolution ? "striking-off-resolutions" : itemId
    const selector = `[data-checklist-item="${CSS.escape(targetId)}"]`

    this.selectedDocumentId.value = itemId
    await nextTick()

    const documentElement = container.querySelector<HTMLElement>(selector)

    if (!documentElement) {
      return
    }

    const signatureSelector = ".signature-pad .signature-buttons .btn-submit"
    const findSignButton = (): HTMLElement | undefined => {
      const buttons = documentElement.querySelectorAll<HTMLElement>(signatureSelector)

      return Array.from(buttons).find((button) => {
        return button.getClientRects().length > 0 && !button.matches(":disabled, [aria-disabled='true']")
      })
    }

    const scrollToSignature = (): boolean => {
      if (this.selectedDocumentId.value !== itemId || !documentElement.isConnected) {
        return false
      }

      const button = findSignButton()

      if (!button) {
        return false
      }

      button.scrollIntoView({ behavior: "smooth", block: "center" })
      return true
    }

    if (scrollToSignature()) {
      return
    }

    documentElement.scrollIntoView({ behavior: "smooth", block: "start" })

    if (!isResolution && itemId !== "striking-off-section-550" && itemId !== "striking-off-clearance-letter") {
      return
    }

    const observer = new MutationObserver(() => {
      if (this.selectedDocumentId.value !== itemId || scrollToSignature()) {
        observer.disconnect()
      }
    })

    observer.observe(documentElement, { childList: true, subtree: true, attributes: true })
    window.setTimeout(() => observer.disconnect(), 5000)
  }

  setSection550DocumentRef(section550DocumentRef: any): void {
    this.emitEvents("section550DocumentRefChanged", section550DocumentRef)
  }

  isShowSsm4uInputs(status: string, isShowSupportingChecklistItems: boolean): boolean {
    return status === StatusConstants.PAID && isShowSupportingChecklistItems
  }

  isShowEnclosuresDocument(hasPaid: boolean): boolean {
    return !hasPaid || this.selectedDocumentId.value === "striking-off-enclosures-checklist"
  }

  get isShowResolutionDocument(): boolean {
    return this.selectedDocumentId.value === "striking-off-dcr" || this.selectedDocumentId.value === "striking-off-mcr"
  }
}
