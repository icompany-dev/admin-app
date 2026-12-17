import { ApplicationController } from "./ApplicationController"
import type { IPropsApplication } from "~/scripts/props/PropsApplication"
import { PropsServiceApplicationNode } from "~/scripts/props/PropsServiceApplicationNode"
import { Error } from "~/scripts/library/Error"
import { StatusConstants } from "~/scripts/constants/Status"
import { Toast } from "~/scripts/library/Toast"
import { DocumentTargets } from "~/scripts/constants/DocumentTargets"
import { StringUtil } from "~/scripts/utils/String"
import { ObjectUtil } from "~/scripts/utils/Object"
import { File } from "~/scripts/models/File"
import { PropsUploadDocument } from "~/scripts/props/PropsUploadDocument"
import { CompanyConstants } from "~/scripts/constants/Company"
import { CompanyDocumentRequest } from "~/scripts/models/CompanyDocumentRequest"
import { File as UploadedFile } from "~/scripts/models/File"
import { Filter } from "~/scripts/library/Filter"
import { PaymentOrderItem } from "~/scripts/models/PaymentOrderItem"
import { CtcConstants, DeliveryConstants } from "~/scripts/constants/Payment"
import { CompanyDocumentRequestItem } from "~/scripts/models/CompanyDocumentRequestItem"
import { DownloadFileData } from "~/scripts/types/DownloadFileData"
import { FileZipper } from "~/scripts/utils/FileZipper"
import { PDFDocument, PDFPage } from "pdf-lib"
import { PropsSendEmail } from "~/scripts/props/PropsSendEmail"

export class DocumentRequestApplicationController extends ApplicationController<CompanyDocumentRequest> {
  resolutionsRef: any | null = null

  isDownloading: Ref<boolean> = ref<boolean>(false)
  isPrinting: Ref<boolean> = ref<boolean>(false)
  isUploading: Ref<boolean> = ref<boolean>(false)

  isShowResolutions: Ref<boolean> = ref<boolean>(false)
  isShowShipping: Ref<boolean> = ref<boolean>(false)
  isShowCompleted: Ref<boolean> = ref<boolean>(false)
  isCompleting: Ref<boolean> = ref<boolean>(false)

  documentRequestItemInFocus: Ref<CompanyDocumentRequestItem> = ref<CompanyDocumentRequestItem>(
    new CompanyDocumentRequestItem()
  )

  sendEmailRef: any | null = null

  constructor(props: IPropsApplication, emitEvents: any | null) {
    super(
      props.companyId,
      useCompanyDocumentRequestStore(),
      CompanyDocumentRequest,
      CompanyConstants.TARGET_DOCUMENT_REQUEST,
      emitEvents,
      props.applicationId
    )

    this.minimumMajorityRequired.value = 0
    this.selectedApprovalType.value = "director" // this is fixed for this service
  }

  setResolutionsRef(resolutionsRef: any): void {
    this.resolutionsRef = resolutionsRef
  }

  setSendEmailRef(sendEmailRef: any): void {
    this.sendEmailRef = sendEmailRef
  }

  onPaymentStepClicked(): void {
    this.isShowReceipt.value = true
    this.isShowResolutions.value = false
    this.isShowShipping.value = false
    this.isShowCompleted.value = false

    this.emitEvents("show", "")
    this.emitEvents("documentSelected", DocumentTargets.TARGET_RECEIPT)
  }

  onApplicationDetailsClicked(): void {
    this.isShowReceipt.value = false
    this.isShowResolutions.value = true
    this.isShowShipping.value = false
    this.isShowCompleted.value = false

    let firstItem = this.documents[0] ?? null
    if (firstItem && firstItem.iCompanyFile?.url) {
      this.onDocumentClicked(firstItem.iCompanyFile?.url)
    }
    // this.emitEvents("documentSelected", DocumentTargets.TARGET_DOCUMENT_REQUESTS)
  }

  onShippingClicked(): void {
    this.isShowReceipt.value = false
    this.isShowResolutions.value = false
    this.isShowShipping.value = true
    this.isShowCompleted.value = false

    this.emitEvents("show", "")
    this.emitEvents("documentSelected", DocumentTargets.TARGET_RECEIPT)
  }

  onCompleteApplicationClicked(): void {
    this.isShowReceipt.value = false
    this.isShowResolutions.value = false
    this.isShowShipping.value = false
    this.isShowCompleted.value = true

    let firstItem = this.documents[0] ?? null
    if (firstItem && firstItem.iCompanyFile?.url) {
      this.onDocumentClicked(firstItem.iCompanyFile?.url)
    }
  }

  async onDownloadClicked(): Promise<void> {
    if (this.isDownloading.value || !this.application.value) {
      return
    }
    // download all

    this.isDownloading.value = true

    try {
      let promises: any[] = []
      let files: DownloadFileData[] = []
      let documentsToDownload = this.application.value.items.filter((d: CompanyDocumentRequestItem) => {
        return !StringUtil.isNullOrEmpty(d.iCompanyFile?.url ?? "")
      })

      documentsToDownload.forEach((item: CompanyDocumentRequestItem) => {
        if (!item.iCompanyFile) {
          return
        }

        promises.push(
          fetch(item.iCompanyFile.url).then(async (response: any) => {
            if (!response.ok) {
              return
            }

            let blob = await response.blob()
            files.push(new DownloadFileData(URL.createObjectURL(blob), `${item.documentName}.pdf`))
          })
        )
      })

      await Promise.allSettled(promises)

      await FileZipper.zipAndDownload(files, "Documents Requested.zip")
    } catch (e) {
      console.error(e)
    } finally {
      this.isDownloading.value = false
    }
  }

  async onPrintClicked(): Promise<void> {
    if (this.isPrinting.value || !this.application.value) {
      return
    }

    this.isPrinting.value = true

    try {
      let promises = this.application.value.items
        .filter((d: CompanyDocumentRequestItem) => {
          return !StringUtil.isNullOrEmpty(d.iCompanyFile?.url ?? "")
        })
        .map(async (cd: CompanyDocumentRequestItem) => {
          try {
            let response = await fetch(cd.iCompanyFile?.url ?? "")
            if (!response.ok) {
              return null
            }

            return {
              name: cd.documentName || "Document",
              buffer: await response.arrayBuffer(),
            }
          } catch (e) {
            return null
          }
        })

      const fetchedDocs = (await Promise.all(promises)).filter(Boolean)

      const mergedPdf = await PDFDocument.create()
      const encryptedBuffers: ArrayBuffer[] = []
      let hasMergeablePages = false

      for (const doc of fetchedDocs) {
        if (!doc?.buffer) {
          continue
        }

        try {
          const sourcedPdf = await PDFDocument.load(doc.buffer)

          if (sourcedPdf.isEncrypted) {
            encryptedBuffers.push(doc.buffer)
            continue
          }

          const copiedPages = await mergedPdf.copyPages(sourcedPdf, sourcedPdf.getPageIndices())
          copiedPages.forEach((page: PDFPage) => {
            mergedPdf.addPage(page)
          })
          hasMergeablePages = true
        } catch (e) {
          encryptedBuffers.push(doc.buffer)
        }
      }

      if (hasMergeablePages) {
        const mergedBytes = await mergedPdf.save()
        this.openAndPrintBlob(new Blob([mergedBytes], { type: "application/pdf" }))
      }

      for (const encBuffer of encryptedBuffers) {
        this.openAndPrintBlob(new Blob([encBuffer], { type: "application/pdf" }))
      }
    } catch (e) {
      console.error(e)
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isPrinting.value = false
    }
  }

  private openAndPrintBlob(blob: Blob): void {
    const blobUrl = URL.createObjectURL(blob)

    const printWindow = window.open(blobUrl, "_blank")
    if (!printWindow) {
      throw "Fail to open new window"
    }

    printWindow.onload = () => {
      printWindow.focus()
      printWindow.print()
    }
  }

  async onShippedClicked(): Promise<void> {
    if (this.shipApplicationRef) {
      this.shipApplicationRef.show()
    }
  }

  onUploadClicked(): void {
    if (this.uploadDocumentRef) {
      this.uploadDocumentRef.show()

      return
    }
  }

  async onPostUploadDocuments(): Promise<void> {
    // Trigger document ready??
  }

  async onCompleteClicked(): Promise<void> {
    if (this.isCompleting.value || !this.application.value) {
      return
    }

    try {
      this.isCompleting.value = true

      let repository = useCompanyDocumentRequestStore()
      this.application.value.status = StatusConstants.COMPLETED

      await repository.complete(this.application.value.id, true)

      let toastTitle = this.language.isMalay() ? "Permohonan ini selesai" : "You have completed this application"
      let toastMessage = this.language.isMalay()
        ? "Pengarah telah diberitahu melalui emel dan WhatsApp."
        : "The Directors have been informed via email and WhatsApp."
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()

      let router = useRouter()
      router.push(`/services/document-requests`)
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isCompleting.value = false
    }
  }

  onDocumentClicked(url: string): void {
    if (StringUtil.isNullOrEmpty(url)) {
      return
    }

    this.emitEvents("documentSelected", "")
    this.emitEvents("show", url)
  }

  canShowDocument(item: CompanyDocumentRequestItem): boolean {
    return !StringUtil.isNullOrEmpty(item.iCompanyFile?.url ?? "")
  }

  async onDownloadDocument(item: CompanyDocumentRequestItem): Promise<void> {
    if (this.isDownloading.value || !this.canDownloadDocument(item)) {
      return
    }

    this.isDownloading.value = true

    try {
      this.documentRequestItemInFocus.value = new CompanyDocumentRequestItem(item)

      let url = this.documentRequestItemInFocus.value.iCompanyFile?.url ?? null

      if (!url || StringUtil.isNullOrEmpty(url)) {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForDocumentDownload()
        throw error
      }

      let response = await fetch(url)
      if (!response.ok) {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForDocumentDownload()
        throw error
      }

      let filename = this.documentRequestItemInFocus.value.documentName
      if (!StringUtil.contains(filename, "pdf")) {
        filename = `${filename}.pdf`
      }

      let blob = await response.blob()
      const blobUrl = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = blobUrl
      link.setAttribute("download", filename)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(blobUrl)
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForDocumentDownload()
        error.handle()
      }
    } finally {
      this.documentRequestItemInFocus.value = new CompanyDocumentRequestItem()
      this.isDownloading.value = false
    }
  }

  isDownloadingDocument(item: CompanyDocumentRequestItem): boolean {
    return this.documentRequestItemInFocus.value.id === item.id && this.isDownloading.value
  }

  canDownloadDocument(item: CompanyDocumentRequestItem): boolean {
    if (!this.application.value) {
      return false
    }

    if (!this.application.value.isCtcRequired) {
      if (
        StringUtil.contains(item.documentName, "superform") ||
        StringUtil.contains(item.documentName, "certificate of incorporation")
      ) {
        return false
      }
    }

    return item.iCompanyFile !== null && !StringUtil.isNullOrEmpty(item.iCompanyFile?.url ?? "")
  }

  async onPrint(item: CompanyDocumentRequestItem): Promise<void> {
    if (this.isPrinting.value || !this.canDownloadDocument(item)) {
      return
    }

    this.isPrinting.value = true
    try {
      this.documentRequestItemInFocus.value = new CompanyDocumentRequestItem(item)

      let url = this.documentRequestItemInFocus.value.iCompanyFile?.url ?? null

      if (!url || StringUtil.isNullOrEmpty(url)) {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForDocumentDownload()
        throw error
      }

      let response = await fetch(url)
      if (!response.ok) {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForDocumentDownload()
        throw error
      }

      let filename = this.documentRequestItemInFocus.value.documentName
      if (!StringUtil.contains(filename, "pdf")) {
        filename = `${filename}.pdf`
      }

      let blob = await response.blob()

      this.openAndPrintBlob(blob)
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForDocumentDownload()
        error.handle()
      }
    } finally {
      this.documentRequestItemInFocus.value = new CompanyDocumentRequestItem()
      this.isPrinting.value = false
    }
  }

  isPrintingDocument(item: CompanyDocumentRequestItem): boolean {
    return this.documentRequestItemInFocus.value.id === item.id && this.isPrinting.value
  }

  isPurchaseRequired(item: CompanyDocumentRequestItem): boolean {
    if (!this.application.value) {
      return false
    }

    if (!this.application.value.isCtcRequired) {
      if (
        StringUtil.contains(item.documentName, "superform") ||
        StringUtil.contains(item.documentName, "certificate of incorporation")
      ) {
        return true
      }
    }

    return StringUtil.isNullOrEmpty(item.iCompanyFileId)
  }

  onPurchaseClicked(): void {
    // Check if can purchase from mydata api
    window.open("https://lite.mydata-ssm.com.my", "_blank")
  }

  onCancelUploadDocument(): void {
    this.isUploading.value = false
    this.documentRequestItemInFocus.value = new CompanyDocumentRequestItem()
  }

  onUploadDocument(item: CompanyDocumentRequestItem): void {
    if (this.isUploading.value) {
      return
    }

    if (!this.uploadDocumentRef) {
      return
    }

    this.isUploading.value = true
    this.documentRequestItemInFocus.value = new CompanyDocumentRequestItem(item)
    this.uploadDocumentRef.show()
  }

  async onProceedUploadDocument(files: UploadedFile[]): Promise<void> {
    if (
      !this.isUploading.value ||
      StringUtil.isNullOrEmpty(this.documentRequestItemInFocus.value.id) ||
      !this.application.value
    ) {
      return
    }

    try {
      if (files.length <= 0) {
        let error = new Error()
        error.type = Error.ERROR_TYPE_DATA
        error.title = this.language.isMalay() ? "Tiada fail dimuat naik." : "No file uploaded."
        throw error
      }

      let item = this.application.value.items.find((cdri: CompanyDocumentRequestItem) => {
        return cdri.id === this.documentRequestItemInFocus.value.id
      })

      if (!item) {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForCUD()
        throw error
      }

      let file = files[0]

      item.uploadedFile = new UploadedFile(file)
      let repository = useCompanyDocumentRequestStore()
      await repository.upload(item.id, file.id)

      if (repository.error !== null) {
        throw repository.error
      }

      let toastTitle = this.language.isMalay() ? `${file.name} telah dimuat naik.` : `${file.name} is uploaded.`
      let toastMessage = this.language.isMalay()
        ? "Fail ini boleh dimuat turun melalui Dokumen Syarikat."
        : "The file can be downloade from the Company Documents."
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUploading.value = false
    }
  }

  isUploadingDocument(item: CompanyDocumentRequestItem): boolean {
    return this.isUploading.value && this.documentRequestItemInFocus.value.id === item.id
  }

  hasUploadedFile(item: CompanyDocumentRequestItem): boolean {
    return !StringUtil.isNullOrEmpty(item.uploadedFile?.id ?? "")
  }

  uploadedFileName(item: CompanyDocumentRequestItem): string {
    if (!this.hasUploadedFile(item)) {
      return ""
    }

    return item.uploadedFile?.name ?? ""
  }

  onEmailClicked(): void {
    if (!this.sendEmailRef) {
      return
    }

    this.sendEmailRef.show()
  }

  async onEmailSent(): Promise<void> {
    if (!this.application.value) {
      return
    }

    try {
      this.application.value.status = StatusConstants.SHIPPED

      await this.application.value.update(useCompanyDocumentRequestStore())
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForCUD()
        error.handle()
      }
    } finally {
      //
    }
  }

  //getters
  get serviceName(): string {
    return this.language.isMalay() ? "Permintaan Dokumen" : "Document Requests"
  }

  get paymentApplicationNodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(!this.hasPaid, this.hasPaid, this.isShowReceipt.value)
  }

  get applicationDetailsNodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(this.hasPaid, this.areDocumentsReady, this.isShowResolutions.value)
  }

  get applicationDetailsLabel(): string {
    return this.language.isMalay() ? "Butiran Permohonan" : "Application Details"
  }

  get applicationDetailsSublabel(): string {
    return this.language.isMalay()
      ? "Butiran Dokumen yang Diminta dan Keperluan"
      : "Documents Requested and Requirements"
  }

  get areDocumentsReady(): boolean {
    if (this.isShowShipping.value) {
      return true // UI Purposes
    }

    if (!this.application.value) {
      return false
    }

    if (this.isShipped) {
      return true
    }

    return this.application.value.items.every((cdri: CompanyDocumentRequestItem) => {
      if (!this.application.value) {
        return false
      }

      if (this.application.value.isSsmCtcRequired || this.application.value.isCtcRequired) {
        return !StringUtil.isNullOrEmpty(cdri.uploadedFile?.id ?? "") || !StringUtil.isNullOrEmpty(cdri.uploadedFileId)
      }

      if (
        StringUtil.contains(cdri.documentName, "superform") ||
        StringUtil.contains(cdri.documentName, "certificatie of incorporation")
      ) {
        return !StringUtil.isNullOrEmpty(cdri.uploadedFile?.id ?? "") || !StringUtil.isNullOrEmpty(cdri.uploadedFileId)
      }

      return true
    })
  }

  get documentsRequestLabel(): string {
    return this.language.isMalay() ? "Senarai Dokumen" : "Documents List"
  }

  get ctcRequiredLabel(): string {
    return this.language.isMalay() ? "Pengesahan Salinan Sah" : "Certify True Copy"
  }

  get ctcType(): string {
    if (!this.application.value) {
      return "-"
    }

    if (this.paymentOrderItem.isCtcRequired) {
      if (this.paymentOrderItem.ctcBy === CtcConstants.CTC_TYPE_COSEC) {
        return this.language.isMalay() ? "oleh Setiausaha Syarikat" : "By Cosec"
      }

      return this.language.isMalay() ? "oleh SSM" : "By SSM"
    }

    if (!this.application.value.isCtcRequired && !this.application.value.isSsmCtcRequired) {
      return this.language.isMalay() ? "Tidak Diperlukan" : "Not Required"
    }

    if (this.application.value.isSsmCtcRequired) {
      return this.language.isMalay() ? "oleh SSM" : "By SSM"
    }

    return this.language.isMalay() ? "oleh Setiausaha Syarikat" : "By Cosec"
  }

  get purchaseFrom(): string {
    return this.language.isMalay() ? "Beli Dari" : "Purchase From"
  }

  get deliveryViaLabel(): string {
    return this.language.isMalay() ? "Penghantaran melalui" : "Delivery via"
  }

  get isPhysicalDeliveryRequired(): boolean {
    if (!this.application.value) {
      return false
    }

    let orderItem = this.paymentOrder.value.items.find((poi: PaymentOrderItem) => {
      return poi.targetType === CompanyConstants.TARGET_PURCHASE_ASSET && poi.targetId === this.application.value?.id
    })

    if (!orderItem) {
      return false
    }

    return (
      orderItem.deliveryType !== null &&
      orderItem.deliveryType !== DeliveryConstants.DELIVERY_EMAIL &&
      orderItem.deliveryType !== DeliveryConstants.DELIVERY_WHATSAPP
    )
  }

  get downloadLabel(): string {
    return this.language.isMalay() ? "Muat Turun" : "Download"
  }

  get printLabel(): string {
    return this.language.isMalay() ? "Cetak" : "Print"
  }

  get emailLabel(): string {
    return this.language.isMalay() ? "Hantar melalui Emel" : "Send via Email"
  }

  get shipLabel(): string {
    return this.language.isMalay() ? "Hantar" : "Shipped"
  }

  get isShipped(): boolean {
    if (!this.application.value) {
      return false
    }

    return (
      this.application.value.status === StatusConstants.SHIPPED ||
      this.application.value.status === StatusConstants.DELIVERED ||
      this.application.value.status === StatusConstants.CONVERTED
    )
  }

  get deliveryNodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(this.areDocumentsReady, this.isShipped, this.isShowShipping.value)
  }

  get uploadLabel(): string {
    return this.language.isMalay() ? "Muat Naik" : "Upload"
  }

  get completedNodeProps(): PropsServiceApplicationNode {
    let props = new PropsServiceApplicationNode(this.isShipped, this.isCompleted, this.isShowCompleted.value)

    props.isLastNode = true

    return props
  }

  get isCompleted(): boolean {
    if (!this.application.value) {
      return false
    }

    return this.application.value.status === StatusConstants.CONVERTED
  }

  get applicationCompletedLabel(): string {
    return this.language.isMalay() ? "Dokumen Dihantar" : "Documents Delivered"
  }

  get completedSublabel(): string {
    return this.language.isMalay() ? "(Status Penghantaran Dokumen)" : "(Document Delivery Status)"
  }

  get completedStatus(): string {
    if (!this.isCompleted) {
      return this.language.isMalay() ? "Menunggu pengesahan dari klien" : "Pending confirmation from client"
    }

    let time = useLocalTime()

    let completedAt = time.formatDateOnlyFull(this.application.value?.completedAt ?? "")

    return this.language.isMalay() ? `Disahkan pada ${completedAt}` : `Confirmed on ${completedAt}`
  }

  get markCompletedLabel(): string {
    return this.language.isMalay() ? "Tanda Lengkap" : "Mark Completed"
  }

  get documents(): CompanyDocumentRequestItem[] {
    return this.application.value?.items ?? []
  }

  override get uploadDocumentProps(): PropsUploadDocument {
    let companyId = this.application.value?.companyId ?? this.companyId.value
    let props = new PropsUploadDocument(companyId)

    props.canUploadPdf = true
    props.canUploadOnlyOne = true

    return props
  }

  get emailSubject(): string {
    if (!this.application.value) {
      return "[DOCUMENTS REQUESTED] - YOUR COMPANY DOCUMENTS"
    }

    let numberOfDocuments = this.application.value.items.length

    if (this.application.value.isCtcRequired) {
      return `[DOCUMENT${numberOfDocuments > 1 ? "S" : ""} REQUESTED] - CERTIFY TRUE COPY (CTC)`
    }

    let isRequestingSuperform = this.application.value.items.every((cdri: CompanyDocumentRequestItem) => {
      return StringUtil.contains(cdri.documentName, "superform")
    })

    if (isRequestingSuperform) {
      return "[DOCUMENT REQUESTED] - SECTION 14 SUPERFORM"
    }

    return `[DOCUMENT${numberOfDocuments > 1 ? "S" : ""} REQUESTED] - YOUR COMPANY DOCUMENTS`
  }

  get emailContent(): string {
    if (!this.application.value) {
      return ""
    }

    let numberOfDocuments = this.application.value.items.length

    if (this.application.value.isCtcRequired) {
      let documentList = this.application.value.items
        .filter((cdri: CompanyDocumentRequestItem) => {
          return !StringUtil.isNullOrEmpty(cdri.uploadedFile?.id ?? "")
        })
        .map((cdri: CompanyDocumentRequestItem) => {
          return `<li>${cdri.uploadedFile?.name}</li>`
        })

      let declineList: string[] = [
        '<li style="font-size: 11px;">Personal documents, including third party MyKads, passports and academic certificates.</li>',
        '<li style="font-size: 11px;">Documents that are not within the Company’s statutory records or our scope of verification.</li>',
        '<li style="font-size: 11px;">Incomplete, altered, unsigned or unverified documents, where applicable.</li>',
        '<li style="font-size: 11px;">Documents requiring certification specifically by the issuing authority or another authorised professional.</li>',
        '<li style="font-size: 11px;">Documents for which the original or a reliable source cannot be verified.</li>',
      ]
      const contents = [
        `<p>Dear Director,</p>`,
        `<p></p>`,
        `<p>Please find attached the Certified True Copy (CTC) of the requested document${numberOfDocuments > 1 ? "s" : ""} for your reference and further action.</p>`,
        `<ul style="padding-bottom: 20px;">${documentList.join("")}</ul>`,
        `<p></p>`,
        `<p></p>`,
        `<p style="font-size: 11px; margin: 0;"><b><u>IMPORTANT REMINDER</u></b></p>`,
        `<p style="font-size: 11px; margin: 0;"><b>1. Scope of Certification</b></p>`,
        `<p style="font-size: 11px; margin-top: 0;">A Certified True Copy certifies that the copy corresponds with the document verified by the Company Secretary. It does not constitute an endorsement of its contents, accuracy, legality or continued validity.</p>`,
        `<p></p>`,
        `<p style="font-size: 11px; margin: 0; margin-top: 5px;"><b>2. Restrictions on Certification</b></p>`,
        `<p style="font-size: 11px; margin-top: 0;">We reserve the right to decline certification of:</p>`,
        `<ul>${declineList.join("")}</ul>`,
        `<p></p>`,
        `<p style="font-size: 11px; margin: 0; margin-top: 10px;"><b>3. Validity and Submission Period</b></p>`,
        `<p style="font-size: 11px; margin-top: 0;">Certain banks, government agencies and licensing authorities may require documents to be certified within a prescribed period, <b>commonly three (3) months from the date of certification</b>. This period is subject to the requirements of the receiving party and is not a universal statutory expiry date.</p>`,
        `<p></p>`,
        `<p style="font-size: 11px; margin: 0; margin-top: 5px;"><b>4. Acceptance by Third Parties</b></p>`,
        `<p style="font-size: 11px; margin-top: 0;">Acceptance of electronically or physically certified documents is subject to the requirements of the receiving party. Please confirm their requirements before submitting your application.</p>`,
        `<p></p>`,
        `<p style="font-size: 11px; margin: 0; margin-top: 5px;"><b>5. Subsequent Changes to Company Particulars</b></p>`,
        `<p style="font-size: 11px; margin-top: 0;">Certification does not automatically reflect subsequent changes to the Company’s particulars. Where updated information is required, the relevant statutory forms or the latest SSM Corporate Profile should be obtained.</p>`,
      ]
      return contents.join("")
    }

    let isRequestingSuperform = this.application.value.items.every((cdri: CompanyDocumentRequestItem) => {
      return StringUtil.contains(cdri.documentName, "superform")
    })

    if (isRequestingSuperform) {
      let docList = [
        `<li><b>Practice Directive 2 (PD2)</b> – Changes to Business Address and/or Business Nature.</li>`,
        `<li><b>Section 58</b> – Changes to Directors, Managers and Secretaries and their particulars.</li>`,
      ]
      let contents = [
        "<p>Dear Director</p>",
        `<p>Please be informed that the <b>Section 14 - Superform</b> is a statutory document containing the particulars of the Company <b>at the time of incorporation</b>. As such, it remains a historical record and cannot be updated to reflect subsequent changes.</p>`,
        `<p>Any subsequent changes to the Company's particulars are recorded separately through the relevant statutory lodgements, including but not limited to, either:</p>`,
        `<ul>${docList.join("")}</ul>`,
        `<p>Should you wish to update any of the Company's existing particulars, you may initiate the relevant application through <b>iCompany Systems</b> by navigating to the Side Menu on the left-hand side of your screen.</p>`,
        `<p>Alternatively, should you require a document reflecting the Company's latest registered particulars, you may purchase the <b>SSM Corporate Profile</b> through iCompany Systems.</p>`,
      ]

      return contents.join("")
    }

    return ""
  }

  get sendEmailProps(): PropsSendEmail {
    let props = new PropsSendEmail([this.recipientEmail], this.emailSubject, this.emailContent)

    props.isPreventReset = true

    return props
  }

  get hasSentEmail(): boolean {
    return this.isShipped
  }

  get hasTrackingUrl(): boolean {
    return !StringUtil.isNullOrEmpty(this.application.value?.trackingUrl ?? "")
  }

  get trackingUrl(): string {
    if (!this.application.value) {
      return ""
    }

    return this.application.value.trackingUrl ?? "(No Tracking URL)"
  }

  get hasTrackingNumber(): boolean {
    return !StringUtil.isNullOrEmpty(this.application.value?.trackingNumber ?? "")
  }

  get trackingNumber(): string {
    if (!this.application.value) {
      return ""
    }

    return this.application.value.trackingNumber ?? "(No Tracking Number)"
  }
}
