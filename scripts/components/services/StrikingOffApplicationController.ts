import { ApplicationController } from "./ApplicationController"
import type { IPropsApplication } from "~/scripts/props/PropsApplication"
import { PropsServiceApplicationNode } from "~/scripts/props/PropsServiceApplicationNode"
import { Error } from "~/scripts/library/Error"
import { StatusConstants } from "~/scripts/constants/Status"
import { Toast } from "~/scripts/library/Toast"
import { DocumentTargets } from "~/scripts/constants/DocumentTargets"
import { StringUtil } from "~/scripts/utils/String"
import { ObjectUtil } from "~/scripts/utils/Object"
import { PropsUploadDocument } from "~/scripts/props/PropsUploadDocument"
import { CompanyConstants } from "~/scripts/constants/Company"
import { CompanyStrikingOffResolution } from "~/scripts/models/CompanyStrikingOffResolution"
import { Filter } from "~/scripts/library/Filter"
import { PaymentOrderItem } from "~/scripts/models/PaymentOrderItem"
import type { PaymentOrderItemMandatory } from "~/scripts/models/PaymentOrderItemMandatory"
import type { PaymentOrderItemOptional } from "~/scripts/models/PaymentOrderItemOptional"
import { CompanyDocument } from "~/scripts/types/CompanyDocument"
import { DownloadFileData } from "~/scripts/types/DownloadFileData"
import { FileZipper } from "~/scripts/utils/FileZipper"
import { PropsSendEmail } from "~/scripts/props/PropsSendEmail"
import type { File as UploadedFile } from "~/scripts/models/File"
import type { CompanyStrikingOffDocument } from "~/scripts/models/CompanyStrikingOffDocument"

export class StrikingOffApplicationController extends ApplicationController<CompanyStrikingOffResolution> {
  resolutionsRef: any | null = null

  isShowResolutions: Ref<boolean> = ref<boolean>(false)
  isShowDocuments: Ref<boolean> = ref<boolean>(false)
  isShowCompleted: Ref<boolean> = ref<boolean>(false)

  isDownloadingUploadedDocuments: Ref<boolean> = ref<boolean>(false)
  isDownloadingAllDocuments: Ref<boolean> = ref<boolean>(false)
  isDownloadingResolutions: Ref<boolean> = ref<boolean>(false)
  isDownloadingStatutory: Ref<boolean> = ref<boolean>(false)
  isDownloadingOthers: Ref<boolean> = ref<boolean>(false)
  isDownloadingVouchers: Ref<boolean> = ref<boolean>(false)

  isCompleting: Ref<boolean> = ref<boolean>(false)

  isSendingZipEmail: Ref<boolean> = ref<boolean>(false)
  zipFilesForEmail: Ref<File[]> = ref<File[]>([])

  sendEmailRef: any | null = null

  constructor(props: IPropsApplication, emitEvents: any | null) {
    super(
      props.companyId,
      useCompanyStrikingOffResolutionStore(),
      CompanyStrikingOffResolution,
      CompanyConstants.TARGET_STRIKING_OFF_RESOLUTION,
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
    this.isShowDocuments.value = false
    this.isShowCompleted.value = false

    this.emitEvents("documentSelected", DocumentTargets.TARGET_RECEIPT)
    this.emitEvents("showPdf", "")
  }

  onApplicationDetailsClicked(): void {
    this.isShowReceipt.value = false
    this.isShowResolutions.value = true
    this.isShowDocuments.value = false
    this.isShowCompleted.value = false

    if (this.hasUploadedDocuments) {
      this.emitEvents("documentSelected", "")
      this.emitEvents("showPdf", this.uploadedDocuments[0].url)
    } else {
      this.emitEvents("documentSelected", DocumentTargets.TARGET_RECEIPT)
      this.emitEvents("showPdf", "")
    }
  }

  onApplicationDocumentsDetailsClicked(): void {
    this.isShowReceipt.value = false
    this.isShowResolutions.value = false
    this.isShowDocuments.value = true
    this.isShowCompleted.value = false

    this.emitEvents("documentSelected", DocumentTargets.TARGET_STRIKING_OFF_RESOLUTION)
    this.emitEvents("showPdf", "")
  }

  onUploadedDocumentClicked(file: UploadedFile): void {
    if (!StringUtil.isNullOrEmpty(file.url)) {
      this.emitEvents("documentSelected", "")
      this.emitEvents("showPdf", file.url)
    } else {
      this.emitEvents("documentSelected", DocumentTargets.TARGET_RECEIPT)
      this.emitEvents("showPdf", "")
    }
  }

  async onDownloadClicked(): Promise<void> {
    if (this.isDownloadingUploadedDocuments.value) {
      return
    }

    this.isDownloadingUploadedDocuments.value = true

    try {
      let companyDocuments = this.uploadedDocuments.map((f: UploadedFile) => {
        return new CompanyDocument(f.id, false, f.name, f.url, false, new Date(f.createdAt ?? ""))
      })

      await this.downloadAndZipDocuments(companyDocuments, "Documents for Striking Off.zip")
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForDocumentDownload()
        error.handle()
      }
    } finally {
      this.isDownloadingUploadedDocuments.value = false
    }
  }

  async onPrintClicked(): Promise<void> {
    //
  }

  async onShippedClicked(): Promise<void> {
    if (this.shipApplicationRef) {
      this.shipApplicationRef.show()
    }
  }

  async onCompleteClicked(): Promise<void> {
    if (this.isCompleting.value) {
      return
    }

    try {
      this.isCompleting.value = true

      let targetId = this.application.value?.id ?? ""
      let repository = useCompanyStore()
      await repository.postService(CompanyConstants.TARGET_SWITCH_OUT, targetId, true)

      if (repository.error !== null) {
        throw repository.error
      }

      let toastTitle = this.language.isMalay()
        ? "Permohonan telah Selesai. Syarikat ini telah ditanda sebagai Striked Off."
        : "Application is Completed. The Company is marked as Striked Off."
      let toastMessage = ""

      let toast = new Toast(toastTitle, toastMessage)
      toast.success()

      let router = useRouter()
      router.push({ path: `/services/striking-off` })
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

  async onDownloadAllCompanyDocumentsClicked(): Promise<void> {
    if (!this.application.value || this.isDownloadingAllDocuments.value) {
      return
    }

    this.isDownloadingAllDocuments.value = true
    try {
      await Promise.all([
        this.downloadAndZipResolutions(),
        this.downloadAndZipStatutories(),
        this.downloadAndZipOthers(),
        this.downloadAndZipVouchers(),
      ])

      let toastTitle = this.language.isMalay()
        ? "Dokumen telah dimuat turun."
        : "The documents are zipped and downloaded."
      let toast = new Toast(toastTitle, "")
      toast.success()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.type = Error.ERROR_TYPE_DATA
        error.title = this.language.isMalay()
          ? "Terdapat masalah ketika memuat turun dokumen-dokumen"
          : "There is an error while downloading the documents."
        error.message = this.language.isMalay() ? "Sila cuba sebentar lagi." : "Please try again in a few minutes."
        error.handle()
      }
    } finally {
      this.isDownloadingAllDocuments.value = false
    }
  }

  async downloadAndZipResolutions(): Promise<void> {
    if (this.isDownloadingResolutions.value) {
      return
    }

    this.isDownloadingResolutions.value = true
    try {
      let documents = this.documentsAndForms.value.getResolutions()

      await this.downloadAndZipDocuments(documents, "Resolutions.zip")
    } catch (e) {
      console.error("Error downloading and zipping resolutions:", e)
      throw e
    } finally {
      this.isDownloadingResolutions.value = false
    }
  }

  async downloadAndZipStatutories(): Promise<void> {
    if (this.isDownloadingStatutory.value) {
      return
    }

    this.isDownloadingStatutory.value = true
    try {
      let documents = this.documentsAndForms.value.getStatutoryForms()

      await this.downloadAndZipDocuments(documents, "Statutory Forms.zip")
    } catch (e) {
      console.error("Error downloading and zipping resolutions:", e)
      throw e
    } finally {
      this.isDownloadingStatutory.value = false
    }
  }

  async downloadAndZipOthers(): Promise<void> {
    if (this.isDownloadingOthers.value) {
      return
    }

    this.isDownloadingOthers.value = true
    try {
      let documents = this.documentsAndForms.value.getNonResolutionStatutoryForms()

      await this.downloadAndZipDocuments(documents, "Other Documents.zip")
    } catch (e) {
      console.error("Error downloading and zipping resolutions:", e)
      throw e
    } finally {
      this.isDownloadingOthers.value = false
    }
  }

  async downloadAndZipVouchers(): Promise<void> {
    if (this.isDownloadingVouchers.value) {
      return
    }

    this.isDownloadingVouchers.value = true
    try {
      let documents = this.documentsAndForms.value.getVouchersAndCertificates()

      await this.downloadAndZipDocuments(documents, "Vouchers and Certificates.zip")
    } catch (e) {
      console.error("Error downloading and zipping resolutions:", e)
      throw e
    } finally {
      this.isDownloadingVouchers.value = false
    }
  }

  async downloadAndZipDocuments(documents: CompanyDocument[], zipFileName: string): Promise<void> {
    let files: DownloadFileData[] = []

    let promises = documents
      .filter((doc: CompanyDocument) => {
        return !StringUtil.isNullOrEmpty(doc.fileUrl)
      })
      .map((doc: CompanyDocument) => {
        return fetch(doc.fileUrl ?? "").then(async (response: any) => {
          if (!response.ok) {
            return
          }

          let blob = await response.blob()
          let filename = doc.documentName
          if (!StringUtil.contains(filename, ".pdf")) {
            filename += ".pdf"
          }
          files.push(new DownloadFileData(URL.createObjectURL(blob), filename))
        })
      })

    if (promises.length <= 0) {
      return
    }

    await Promise.all(promises)

    if (files.length <= 0) {
      return
    }

    await FileZipper.zipAndDownload(files, zipFileName)
  }

  async onSendEmailClicked(): Promise<void> {
    if (!this.application.value || this.isSendingZipEmail.value) {
      return
    }

    this.isSendingZipEmail.value = true
    try {
      let toastTitle = this.language.isMalay()
        ? "Kami sedang memuat turun semua dokumen untuk email. Sila tunggu sebentar."
        : "We are downloading all the documents and preparing the email. Please wait."
      let toastMessage = this.language.isMalay()
        ? "Proses ini akan mengambil sedikit masa."
        : "This process might take some time."
      let toast = new Toast(toastTitle, toastMessage)
      toast.warning()

      let files: File[] = []
      let promises = [
        this.zipResolutions().then((file: File | null) => {
          if (file) {
            files.push(file)
          }
        }),
        this.zipStatutories().then((file: File | null) => {
          if (file) {
            files.push(file)
          }
        }),
        this.zipOthers().then((file: File | null) => {
          if (file) {
            files.push(file)
          }
        }),
        this.zipVouchers().then((file: File | null) => {
          if (file) {
            files.push(file)
          }
        }),
      ]

      await Promise.all(promises)

      this.zipFilesForEmail.value = files

      if (this.sendEmailRef) {
        this.sendEmailRef.show()
      } else {
        this.isSendingZipEmail.value = false
      }
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.type = Error.ERROR_TYPE_DATA
        error.title = this.language.isMalay()
          ? "Terdapat masalah ketika memuat turun dokumen-dokumen"
          : "There is an error while downloading the documents."
        error.message = this.language.isMalay() ? "Sila cuba sebentar lagi." : "Please try again in a few minutes."
        error.handle()
      }
    } finally {
      //
    }
  }

  async getZipFileForEmail(documents: CompanyDocument[], filename: string): Promise<File | null> {
    let files: DownloadFileData[] = []

    let promises = documents
      .filter((doc: CompanyDocument) => {
        return !StringUtil.isNullOrEmpty(doc.fileUrl)
      })
      .map((doc: CompanyDocument) => {
        return fetch(doc.fileUrl ?? "").then(async (response: any) => {
          if (!response.ok) {
            return
          }

          let blob = await response.blob()
          let filename = doc.documentName
          if (!StringUtil.contains(filename, ".pdf")) {
            filename += ".pdf"
          }
          files.push(new DownloadFileData(URL.createObjectURL(blob), filename))
        })
      })

    if (promises.length <= 0) {
      return null
    }

    await Promise.all(promises)

    if (files.length <= 0) {
      return null
    }

    let blob = await FileZipper.getZipBlob(files)

    let file = new File([blob], filename, { type: "application/zip" })

    return file
  }

  async zipResolutions(): Promise<File | null> {
    let documents = this.documentsAndForms.value.getResolutions()

    return await this.getZipFileForEmail(documents, "Resolutions.zip")
  }

  async zipStatutories(): Promise<File | null> {
    let documents = this.documentsAndForms.value.getStatutoryForms()

    return await this.getZipFileForEmail(documents, "Statutory Forms.zip")
  }

  async zipOthers(): Promise<File | null> {
    let documents = this.documentsAndForms.value.getNonResolutionStatutoryForms()

    return await this.getZipFileForEmail(documents, "Other Documents.zip")
  }

  async zipVouchers(): Promise<File | null> {
    let documents = this.documentsAndForms.value.getVouchersAndCertificates()

    return await this.getZipFileForEmail(documents, "Vouchers and Certificates.zip")
  }

  onSendEmailCompleted(): void {
    this.isSendingZipEmail.value = false
  }

  //getters
  get serviceName(): string {
    return this.language.isMalay() ? "Tukar ke Setiausaha Baharu" : "Switch Out"
  }

  get paymentApplicationNodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(!this.hasPaid, this.hasPaid, this.isShowReceipt.value)
  }

  get applicationDetailsNodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(this.hasPaid, this.isShipped, this.isShowResolutions.value)
  }

  get applicationDetailsLabel(): string {
    return this.language.isMalay() ? "Butiran Permohonan" : "Application Details"
  }

  get applicationDetailsSublabel(): string {
    return this.language.isMalay()
      ? "Butiran Akaun SSM4U, Akaun Pengurusan dan lain-lain"
      : "SSM4U Account Details, Management Account etc."
  }

  get ssm4UAccountDetailsLabel(): string {
    return this.language.isMalay() ? "Akaun SSM4U" : "SSM4U Account"
  }

  get ssm4UIdLabel(): string {
    return "ID"
  }

  get hasSsm4uId(): boolean {
    return !StringUtil.isNullOrEmpty(this.application.value?.ssmForYouId ?? "")
  }

  get ssm4UId(): string {
    return this.application.value?.ssmForYouId ?? (this.language.isMalay() ? "Tidak Diberi" : "Not Provided")
  }

  get ssm4UPasswordLabel(): string {
    return this.language.isMalay() ? "Kata Laluan" : "Password"
  }

  get hasSsm4uPassword(): boolean {
    return !StringUtil.isNullOrEmpty(this.application.value?.ssmForYouPassword ?? "")
  }

  get ssm4uPassword(): string {
    return this.application.value?.ssmForYouPassword ?? (this.language.isMalay() ? "Tidak Diberi" : "Not Provided")
  }

  get uploadedDocumentsLabel(): string {
    return this.language.isMalay() ? "Dokumen yang Dimuat Naik" : "Uploaded Documents"
  }

  get hasUploadedDocuments(): boolean {
    return this.uploadedDocuments.length > 0
  }

  get noUploadedDocument(): string {
    return this.language.isMalay() ? "Tiada Dokumen yang Dimuat Naik" : "No Documents Uploaded"
  }

  get uploadedDocuments(): UploadedFile[] {
    if (!this.application.value) {
      return []
    }

    return this.application.value.uploadedDocuments.map((up: CompanyStrikingOffDocument) => {
      return up.file
    })
  }

  get itemsToPrepareLabel(): string {
    return this.language.isMalay() ? "Perkara perlu disediakan" : "Items to Prepare"
  }

  get itemsToPrepare(): string[] {
    let paymentOrderItem = this.paymentOrder.value.items.find((poi: PaymentOrderItem) => {
      return poi.targetType === this.target.value && poi.targetId === this.applicationId.value
    })

    if (!paymentOrderItem) {
      return []
    }

    let items: string[] = []
    paymentOrderItem.mandatories.forEach((poim: PaymentOrderItemMandatory) => {
      if (StringUtil.contains(poim.serviceName, "bundle of documents")) {
        items.push("Section 14 - Superform")
        items.push("Section 15 - Notification of Incorporation")
        items.push("Section 51 - Register of Members")
        items.push("Section 58 - Register of Directors")
      } else {
        items.push(StringUtil.capitalize(poim.serviceName))
      }
    })

    paymentOrderItem.optionals.forEach((poio: PaymentOrderItemOptional) => {
      if (!StringUtil.contains(poio.serviceName, "printed")) {
        items.push(StringUtil.capitalize(poio.serviceName))
      }
    })

    return items
  }

  get companyAddress(): string {
    if (!this.application.value) {
      return "-"
    }

    if (!this.application.value.company?.hasBusinessAddress) {
      return "-"
    }

    return `
      <b>${this.paymentOrder.value.billingInfo.name}</b><br>
      ${this.application.value.company?.businessAddressLocation?.getMultilineAddress()}
    `
  }

  override get deliveryAddress(): string {
    if (!this.application.value) {
      return "-"
    }

    let paymentOrderItemDelivery = this.paymentOrderItem.delivery
    if (!paymentOrderItemDelivery) {
      let addressFragments: string[] = [`<b>${this.paymentOrder.value.billingInfo.name}</b>`]
      addressFragments.push(this.paymentOrder.value.billingInfo.addressLine1 ?? "")
      addressFragments.push(this.paymentOrder.value.billingInfo.addressLine2 ?? "")
      addressFragments.push(this.paymentOrder.value.billingInfo.addressLine3 ?? "")
      addressFragments.push(
        `${this.paymentOrder.value.billingInfo.addressPostcode} ${this.paymentOrder.value.billingInfo.addressCity}`
      )
      addressFragments.push(
        `${this.paymentOrder.value.billingInfo.addressState} ${this.paymentOrder.value.billingInfo.addressCountry}`
      )

      return addressFragments
        .filter((s: string) => {
          return !StringUtil.isNullOrEmpty(s)
        })
        .join("<br>")
    }

    let addressFragments: string[] = [`<b>${paymentOrderItemDelivery.deliveryInfo.name}</b>`]
    addressFragments.push(paymentOrderItemDelivery.deliveryInfo.addressLine1 ?? "")
    addressFragments.push(paymentOrderItemDelivery.deliveryInfo.addressLine2 ?? "")
    addressFragments.push(paymentOrderItemDelivery.deliveryInfo.addressLine3 ?? "")
    addressFragments.push(
      `${paymentOrderItemDelivery.deliveryInfo.addressPostcode} ${paymentOrderItemDelivery.deliveryInfo.addressCity}`
    )
    addressFragments.push(
      `${paymentOrderItemDelivery.deliveryInfo.addressState} ${paymentOrderItemDelivery.deliveryInfo.addressCountry}`
    )

    return addressFragments
      .filter((s: string) => {
        return !StringUtil.isNullOrEmpty(s)
      })
      .join("<br>")
  }

  override get deliveryAddressToCopy(): string {
    if (!this.application.value) {
      return "-"
    }

    if (!this.application.value.company?.hasBusinessAddress) {
      let addressFragments: string[] = []
      addressFragments.push(this.paymentOrder.value.billingInfo.addressLine1 ?? "")
      addressFragments.push(this.paymentOrder.value.billingInfo.addressLine2 ?? "")
      addressFragments.push(
        `${this.paymentOrder.value.billingInfo.addressPostcode} ${this.paymentOrder.value.billingInfo.addressCity}`
      )
      addressFragments.push(
        `${this.paymentOrder.value.billingInfo.addressState} ${this.paymentOrder.value.billingInfo.addressCountry}`
      )

      return addressFragments
        .filter((s: string) => {
          return !StringUtil.isNullOrEmpty(s)
        })
        .join(", ")
    }

    return this.application.value.company?.businessAddressLocation?.getOnelineAddress() ?? ""
  }

  get downloadLabel(): string {
    return this.language.isMalay() ? "Muat Turun" : "Download"
  }

  get downloadAllDocumentsLabel(): string {
    return this.language.isMalay() ? "Muat Turun Dokumen Syarikat" : "Download Company Documents"
  }

  get shipLabel(): string {
    return this.language.isMalay() ? "Hantar" : "Shipped"
  }

  get sendEmailLabel(): string {
    return this.language.isMalay() ? "Hantar melalui Emel" : "Send via Email"
  }

  get isShipped(): boolean {
    if (!this.application.value) {
      return false
    }

    return (
      this.application.value.status === StatusConstants.SHIPPED ||
      this.application.value.status === StatusConstants.DELIVERED ||
      this.application.value.status === StatusConstants.CONVERTED ||
      this.application.value.status === StatusConstants.COMPLETED
    )
  }

  get applicationDocumentsNodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(this.hasPaid, this.isShipped, this.isShowDocuments.value)
  }

  get applicationDocumentsLabel(): string {
    return this.language.isMalay() ? "Lain-Lain Dokumen untuk Striking Off" : "Other Documents for Striking Off"
  }

  get applicationDocumentsSublabel(): string {
    return this.language.isMalay()
      ? "Resolusi, Seksyen 550, Surat-surat dan lain-lain"
      : "Resolution, Section 550, Clearance Letter etc."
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

    return (
      this.application.value.status === StatusConstants.CONVERTED ||
      this.application.value.status === StatusConstants.COMPLETED
    )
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

  get sendEmailProps(): PropsSendEmail {
    let props = new PropsSendEmail()

    if (this.isSendingZipEmail.value) {
      props.files = this.zipFilesForEmail.value
    }

    return props
  }

  get hasResolutions(): boolean {
    return this.documentsAndForms.value.getResolutions().length > 0
  }

  get resolutions(): CompanyDocument[] {
    return this.documentsAndForms.value.getResolutions()
  }

  get resolutionsLabel(): string {
    return this.language.isMalay() ? "Resolusi" : "Resolutions"
  }

  get hasStatutories(): boolean {
    return this.documentsAndForms.value.getStatutoryForms().length > 0
  }

  get statutories(): CompanyDocument[] {
    return this.documentsAndForms.value.getStatutoryForms()
  }

  get statutoriesLabel(): string {
    return this.language.isMalay() ? "Borang Berkanun" : "Statutory Forms"
  }

  get hasOthers(): boolean {
    return this.documentsAndForms.value.getNonResolutionStatutoryForms().length > 0
  }

  get others(): CompanyDocument[] {
    return this.documentsAndForms.value.getNonResolutionStatutoryForms()
  }

  get othersLabel(): string {
    return this.language.isMalay() ? "Dokumen Lain-lain" : "Other Documents"
  }

  get hasVouchers(): boolean {
    return this.documentsAndForms.value.getVouchersAndCertificates().length > 0
  }

  get vouchers(): CompanyDocument[] {
    return this.documentsAndForms.value.getVouchersAndCertificates()
  }

  get vouchersLabel(): string {
    return this.language.isMalay() ? "Baucar & Sijil" : "Vouchers & Certificates"
  }
}
