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
import { CompanyShareAllotTo, CompanyShareholderAllotment } from "~/scripts/models/CompanyShareholderAllotment"
import { Bank } from "~/scripts/models/Bank"
import { Filter } from "~/scripts/library/Filter"
import { PaymentOrderItem } from "~/scripts/models/PaymentOrderItem"
import type { PaymentOrderItemMandatory } from "~/scripts/models/PaymentOrderItemMandatory"
import type { PaymentOrderItemOptional } from "~/scripts/models/PaymentOrderItemOptional"
import { DirectorInvitation } from "~/scripts/models/DirectorInvitation"
import { PropsInvitationDetail } from "~/scripts/props/PropsInvitationDetail"
import { GenerateDocumentDetails } from "~/scripts/types/GenerateDocumentDetails"
import type { SignatureGroup } from "~/scripts/models/SignatureGroup"
import { CompanyShareholderAllotmentDetail } from "~/scripts/models/CompanyShareholderAllotmentDetail"
import { ShareType } from "~/scripts/constants/Shareholder"
import { NumberUtil } from "~/scripts/utils/Number"
import { ConsiderationType } from "~/scripts/constants/AllotmentOfShares"
import { AllotShares } from "~/scripts/library/AllotShares"
import type { Shareholder } from "~/scripts/models/Shareholder"

export class AllotNewShareApplicationController extends ApplicationController<CompanyShareholderAllotment> {
  resolutionsRef: any | null = null

  allotShares = ref<AllotShares>(new AllotShares("", ""))

  isShowResolutions: Ref<boolean> = ref<boolean>(false)
  isShowSection76: Ref<boolean> = ref<boolean>(false)
  isShowPrn: Ref<boolean> = ref<boolean>(false)
  isShowShipped: Ref<boolean> = ref<boolean>(false)
  isShowCompleted: Ref<boolean> = ref<boolean>(false)

  isUploadingSection76: Ref<boolean> = ref<boolean>(false)
  isUploadingROA: Ref<boolean> = ref<boolean>(false)

  isGenerating: Ref<boolean> = ref<boolean>(false)
  isSubmitting: Ref<boolean> = ref<boolean>(false)
  isApproving: Ref<boolean> = ref<boolean>(false)
  isCompleting: Ref<boolean> = ref<boolean>(false)

  isDownloadingIssuance: Ref<boolean> = ref<boolean>(false)
  isDownloadingResoForROA: Ref<boolean> = ref<boolean>(false)
  isDownloadingProof: Ref<boolean> = ref<boolean>(false)
  isDownloadingSection76: Ref<boolean> = ref<boolean>(false)
  isDownloadingRoa: Ref<boolean> = ref<boolean>(false)

  constructor(props: IPropsApplication, emitEvents: any | null) {
    super(
      props.companyId,
      useCompanyShareholderAllotmentStore(),
      CompanyShareholderAllotment,
      CompanyConstants.TARGET_SHAREHOLDER_ALLOTMENT_OF_SHARES,
      emitEvents,
      props.applicationId
    )

    this.minimumMajorityRequired.value = 0
    this.selectedApprovalType.value = "director" // this is fixed for this service
  }

  setResolutionsRef(resolutionsRef: any): void {
    this.resolutionsRef = resolutionsRef
  }

  override async initializeData(): Promise<void> {
    this.allotShares.value.companyId = this.application.value?.companyId ?? this.companyId.value

    if (StringUtil.isNullOrEmpty(this.allotShares.value.companyId)) {
      return
    }

    await this.allotShares.value.fetchExistingAuthorization()
  }

  override async fetchApplication(): Promise<void> {
    await super.fetchApplication()

    if (!this.application.value?.companyId || this.companyId.value === this.application.value.companyId) {
      return
    }

    this.companyId.value = this.application.value.companyId
    await Promise.all([this.fetchDirectors(), this.fetchShareholders()])
  }

  onPaymentStepClicked(): void {
    this.isShowReceipt.value = true
    this.isShowResolutions.value = false
    this.isShowSection76.value = false
    this.isShowPrn.value = false
    this.isShowCompleted.value = false

    this.emitEvents("documentSelected", DocumentTargets.TARGET_RECEIPT)
  }

  onApplicationDetailsClicked(): void {
    this.isShowReceipt.value = false
    this.isShowResolutions.value = true
    this.isShowSection76.value = false
    this.isShowPrn.value = false
    this.isShowCompleted.value = false

    this.emitEvents("documentSelected", DocumentTargets.TARGET_SHAREHOLDER_ALLOTMENT_OF_SHARES_RESOLUTIONS)
  }

  onSection76Clicked(): void {
    this.isShowReceipt.value = false
    this.isShowResolutions.value = false
    this.isShowSection76.value = true
    this.isShowPrn.value = false
    this.isShowCompleted.value = false

    this.emitEvents("documentSelected", DocumentTargets.TARGET_SHAREHOLDER_ALLOTMENT_OF_SHARES_RESOLUTIONS)
  }

  onSection85Clicked(): void {
    this.isShowReceipt.value = false
    this.isShowResolutions.value = false
    this.isShowSection76.value = false
    this.isShowPrn.value = true
    this.isShowCompleted.value = false

    this.emitEvents("documentSelected", DocumentTargets.TARGET_SHAREHOLDER_ALLOTMENT_OF_SHARES_ROA)
  }

  onCompleteStepClicked(): void {
    this.isShowReceipt.value = false
    this.isShowResolutions.value = false
    this.isShowSection76.value = false
    this.isShowPrn.value = false
    this.isShowCompleted.value = true

    this.emitEvents("documentSelected", DocumentTargets.TARGET_SHAREHOLDER_ALLOTMENT_OF_SHARES_ROA)
  }

  async onDownloadClicked(): Promise<void> {
    if (this.isShowResolutions.value) {
      this.isDownloadingIssuance.value = true
    }

    if (this.isShowPrn.value) {
      this.isDownloadingResoForROA.value = true
    }
    await nextTick()
    this.emitEvents("download")
  }

  onDownloadCompleted(): void {
    this.isDownloadingIssuance.value = false
    this.isDownloadingResoForROA.value = false
  }

  async onUploadDocumentClicked(): Promise<void> {
    if (this.uploadDocumentRef) {
      this.uploadDocumentRef.show()
    }
  }

  async onUploadSection76Clicked(): Promise<void> {
    if (!this.uploadDocumentRef) {
      return
    }

    this.isUploadingSection76.value = true
    this.uploadDocumentRef.show()
  }

  async onUploadROAClicked(): Promise<void> {
    if (!this.uploadDocumentRef) {
      return
    }

    this.isUploadingROA.value = true
    this.uploadDocumentRef.show()
  }

  async onDownloadSection76Clicked(): Promise<void> {
    if (!this.isSection76Uploaded || this.isDownloadingSection76.value) {
      return
    }

    try {
      let companyDocument = this.uploadedDocumentChecker.value.latestDocument(
        DocumentTargets.TARGET_SHAREHOLDER_ALLOTMENT_OF_SHARES_SECTION76,
        this.application.value?.createdAt ?? ""
      )

      if (!companyDocument || !companyDocument.fileUrl || StringUtil.isNullOrEmpty(companyDocument.fileUrl)) {
        throw "new file"
      }

      this.isDownloadingSection76.value = true
      let url = companyDocument.fileUrl

      const response = await fetch(url)
      if (!response.ok) {
        throw "Unable to fetch PDF document from source."
      }

      const blob = await response.blob()
      const blobUrl = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = blobUrl
      link.setAttribute("download", companyDocument.documentName)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(blobUrl)
    } catch {
      let error = new Error()
      error.setForFetch()
      error.handle()
    } finally {
      this.isDownloadingSection76.value = false
    }
  }

  async onDownloadProofOfPaymentClicked(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.proofOfPaymentUrl) || this.isDownloadingProof.value) {
      return
    }

    try {
      this.isDownloadingSection76.value = true
      const response = await fetch(this.proofOfPaymentUrl)
      if (!response.ok) {
        throw "Unable to fetch PDF document from source."
      }

      const blob = await response.blob()
      const blobUrl = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = blobUrl
      link.setAttribute("download", this.proofOfPayment)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(blobUrl)
    } catch {
      let error = new Error()
      error.setForFetch()
      error.handle()
    } finally {
      this.isDownloadingSection76.value = false
    }
  }

  async onDownloadRoaClicked(): Promise<void> {
    if (!this.isRoaUploaded || this.isDownloadingRoa.value) {
      return
    }

    try {
      let companyDocument = this.uploadedDocumentChecker.value.latestDocument(
        DocumentTargets.TARGET_SHAREHOLDER_ALLOTMENT_OF_SHARES_ROA,
        this.application.value?.createdAt ?? ""
      )

      if (!companyDocument || !companyDocument.fileUrl || StringUtil.isNullOrEmpty(companyDocument.fileUrl)) {
        throw "new file"
      }

      this.isDownloadingRoa.value = true
      let url = companyDocument.fileUrl

      const response = await fetch(url)
      if (!response.ok) {
        throw "Unable to fetch PDF document from source."
      }

      const blob = await response.blob()
      const blobUrl = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = blobUrl
      link.setAttribute("download", companyDocument.documentName)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(blobUrl)
    } catch {
      let error = new Error()
      error.setForFetch()
      error.handle()
    } finally {
      this.isDownloadingRoa.value = false
    }
  }

  async onPrintClicked(): Promise<void> {
    //
  }

  async onSubmitClicked(): Promise<void> {
    if (!this.application.value) {
      return
    }

    this.isSubmitting.value = true
    try {
      this.application.value.status = StatusConstants.SUBMITTED
      await this.application.value.submit(useCompanyShareholderAllotmentStore())
      // await this.fetchApplication()

      let toastTitle = this.language.isMalay()
        ? "Anda telah mengemaskini status permohonan ini."
        : "You have updated this application status."
      let toastMessage = this.language.isMalay()
        ? "Sila muat naik Seksyen 76(2)."
        : "Please upload Section 76(2) when it is available."

      let toast = new Toast(toastTitle, toastMessage)
      toast.success()
    } catch (e) {
      let error = new Error()
      error.setForCUD()
      error.handle()
    } finally {
      this.isSubmitting.value = false
    }
  }

  async onApprovedClicked(): Promise<void> {
    if (!this.application.value) {
      return
    }

    this.isApproving.value = true
    try {
      this.application.value.status = StatusConstants.APPROVED
      await this.application.value.update(useCompanyShareholderAllotmentStore())
      // await this.fetchApplication()

      let toastTitle = this.language.isMalay()
        ? "Anda telah mengemaskini status permohonan ini."
        : "You have updated this application status."
      let toastMessage = this.language.isMalay()
        ? "Sila muat naik Return of Allotment."
        : "Please upload the Return of Allotment."

      let toast = new Toast(toastTitle, toastMessage)
      toast.success()
    } catch (e) {
      let error = new Error()
      error.setForCUD()
      error.handle()
    } finally {
      this.isApproving.value = false
    }
  }

  async onProceedPostUpload(): Promise<void> {
    // if (this.isCompleting.value) {
    //   await this.proceedCompleteService()
    // }

    await this.uploadedDocumentChecker.value.fetchDocuments()

    this.isUploadingSection76.value = false
    this.isUploadingROA.value = false
  }

  async onShippedClicked(): Promise<void> {
    if (this.shipApplicationRef) {
      this.shipApplicationRef.show()
    }
  }

  async onCompleteClicked(): Promise<void> {
    // this.isCompleting.value = true
    // if (this.uploadDocumentRef) {
    //   this.uploadDocumentRef.show()

    //   return
    // }

    await this.proceedCompleteService()
  }

  async proceedCompleteService(): Promise<void> {
    if (!this.application.value) {
      return
    }
    try {
      this.isCompleting.value = true
      let repository = useCompanyStore()
      await repository.postService(this.target.value, this.application.value.id, true)

      if (repository.error !== null) {
        throw repository.error
      }

      let toastTitle = this.language.isMalay()
        ? "Permohonan telah Selesai. Maklumat Saham Syarikat telah dikemaskini."
        : "Application is Completed. The Company Shares has been updated."
      let toastMessage = this.language.isMalay()
        ? "Pengarah dan Pemegang Saham telah diberitahu melalui emel dan WhatsApp."
        : "The Directors and Shareholders are informed via email and WhatsApp."

      let toast = new Toast(toastTitle, toastMessage)
      toast.success()

      let router = useRouter()
      router.push({ path: `/services/allotment-of-shares` })
    } catch (e) {
      let error = new Error()
      error.setForCUD()
      error.handle()
    } finally {
      this.isCompleting.value = false
    }
  }

  getInvitationDetailProp(invitation: DirectorInvitation): PropsInvitationDetail {
    let props = new PropsInvitationDetail(invitation.id, invitation)

    props.hasSection201 = true

    return props
  }

  getShareholderName(allotee: CompanyShareAllotTo): string {
    if (!StringUtil.isNullOrEmpty(allotee.shareholderId) && allotee.shareholder !== null) {
      return allotee.shareholder.fullName().toUpperCase()
    }

    return allotee.shareholderName
  }

  //getters
  get serviceName(): string {
    return this.language.isMalay() ? "Peruntukkan Saham Baharu" : "Allotment of Shares"
  }

  get paymentApplicationNodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(!this.hasPaid, this.hasPaid, this.isShowReceipt.value)
  }

  get applicationDetailsNodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(this.hasPaid, this.isSubmitted, this.isShowResolutions.value)
  }

  get applicationDetailsLabel(): string {
    return this.language.isMalay() ? "Butiran Permohonan" : "Application Details"
  }

  get applicationDetailsSublabel(): string {
    return this.language.isMalay()
      ? "Butiran Cadangan Peruntukkan, Seksyen 75 & 76"
      : "Details of Proposed Allotment, Section 75 & 76"
  }

  get allotmentDetails(): CompanyShareholderAllotmentDetail {
    return this.application.value?.details ?? new CompanyShareholderAllotmentDetail()
  }

  get proposalLabel(): string {
    return this.language.isMalay() ? "Cadangan Peruntukkan" : "Proposed Allotment"
  }

  get proposalDetails(): string {
    if (this.language.isMalay()) {
      let considerationType =
        this.allotmentDetails.considerationType === ConsiderationType.FullyPaid
          ? "Bayar Penuh"
          : this.allotmentDetails.considerationType === ConsiderationType.PartiallyPaid
            ? "Bayar Separa"
            : "Tidak Berbayar / Belum Dibayar"

      return `
        <b>Jumlah Saham:</b> ${NumberUtil.thousandSeparator(this.allotmentDetails.numberOfShares)}<br>
        <b>Kelas Saham:</b> ${this.allotmentDetails.typeOfShares === ShareType.Ordinary ? "Ordinary Shares" : "Preference Shares"}<br>
        <b>Harga Sesaham:</b> RM${NumberUtil.currency(this.allotmentDetails.considerationPerShare)}<br>
        <b>Jumlah Keseluruhan:</b> RM${NumberUtil.currency(this.allotmentDetails.proposedTotalSubscriptionAmount)}<br>
        <b>Status Bayaran:</b> ${considerationType}<br>
        <b>Jumlah telah Dibayar:</b> RM ${NumberUtil.currency(this.allotmentDetails.amountPaid ?? "")}
      `
    }

    let considerationType =
      this.allotmentDetails.considerationType === ConsiderationType.FullyPaid
        ? "Fully Paid"
        : this.allotmentDetails.considerationType === ConsiderationType.PartiallyPaid
          ? "Partially Paid"
          : "Unpaid"

    return `
      <b>Number of Shares:</b> ${NumberUtil.thousandSeparator(this.allotmentDetails.numberOfShares)}<br>
      <b>Class of Shares:</b> ${this.allotmentDetails.typeOfShares === ShareType.Ordinary ? "Ordinary Shares" : "Preference Shares"}<br>
      <b>Issue Price per Share:</b> RM${NumberUtil.currency(this.allotmentDetails.considerationPerShare)}<br>
      <b>Total Subscription Amount:</b> RM${NumberUtil.currency(this.allotmentDetails.proposedTotalSubscriptionAmount)}<br>
      <b>Payment Status:</b> ${considerationType}<br>
      <b>Amount Paid:</b> RM ${NumberUtil.currency(this.allotmentDetails.amountPaid ?? "")}
    `
  }

  get section75Label(): string {
    return this.language.isMalay() ? "Status Kebenaran:" : "Authorisation Status:"
  }

  get section75Details(): string {
    if (this.shareholders.value.length === 0) {
      return ""
    }

    if (this.isAuthorisedToAllot) {
      return this.language.isMalay() ? "Kebenaran Diterima" : "Authorised"
    }

    const signedIds = this.signedShareholderIds

    const pendingSignaturesFrom = this.shareholders.value
      .filter((shareholder: Shareholder) => {
        return !signedIds.has(shareholder.id)
      })
      .map((shareholder: Shareholder) => {
        return shareholder.fullName().toUpperCase()
      })

    if (this.language.isMalay()) {
      return `
        Menunggu Maklum Balas dari: ${StringUtil.oxfordJoin("&", pendingSignaturesFrom)}
      `
    }

    return `
      Awaiting Response from: ${StringUtil.oxfordJoin("&", pendingSignaturesFrom)}
    `
  }

  get allotTosLabel(): string {
    return this.language.isMalay() ? "Butiran Penerima" : "Allotee Details"
  }

  get allotees(): CompanyShareAllotTo[] {
    if (!this.application.value) {
      return []
    }

    return this.application.value.shareAllotTos.filter((allotee: CompanyShareAllotTo) => {
      return allotee.sharesAllotted > 0
    })
  }

  get proofOfPaymentLabel(): string {
    return this.language.isMalay() ? "Bukti Bayaran" : "Proof of Payment"
  }

  get proofOfPayment(): string {
    if (!this.application.value || StringUtil.isNullOrEmpty(this.application.value.cashInjectionId)) {
      return this.language.isMalay() ? "Tidak Dimuat Naik" : "Not Uploaded"
    }

    return (
      this.application.value.cashInjection?.name ?? (this.language.isMalay() ? "Tidak Dimuat Naik" : "Not Uploaded")
    )
  }

  get proofOfPaymentUrl(): string {
    if (!this.application.value || StringUtil.isNullOrEmpty(this.application.value.cashInjectionId)) {
      return ""
    }

    return this.application.value.cashInjection?.url ?? ""
  }

  get itemsToPrepareLabel(): string {
    return this.language.isMalay() ? "Perkara Tambahan perlu disediakan" : "Additional Items to Prepare"
  }

  get itemsToPrepare(): string[] {
    if (!this.hasOtherRequirements) {
      return []
    }

    let items: string[] = []
    this.paymentOrderItem.optionals.forEach((poio: PaymentOrderItemOptional) => {
      if (!StringUtil.contains(poio.serviceName, "printed") && !!StringUtil.contains(poio.serviceName, "per allotee")) {
        items.push(StringUtil.capitalize(poio.serviceName))
      }
    })

    return items
  }

  get uploadSection76Label(): string {
    if (this.isSection76Uploaded) {
      return this.language.isMalay() ? "Muat Naik Semula" : "Upload Again"
    }

    return this.language.isMalay() ? "Muat Naik" : "Upload"
  }

  get downloadLabel(): string {
    return this.language.isMalay() ? "Muat Turun" : "Download"
  }

  get downloadDocumentSection76Label(): string {
    return this.language.isMalay() ? "Seksyen 76" : "Section 76"
  }

  get isSubmitted(): boolean {
    if (!this.application.value) {
      return false
    }

    return (
      this.application.value.status === StatusConstants.SUBMITTED ||
      this.application.value.status === StatusConstants.APPROVED ||
      this.application.value.status === StatusConstants.SHIPPED ||
      this.application.value.status === StatusConstants.DELIVERED ||
      this.application.value.status === StatusConstants.CONVERTED ||
      this.application.value.status === StatusConstants.COMPLETED
    )
  }

  get submitLabel(): string {
    return this.language.isMalay() ? "Dihantar" : "Submitted"
  }

  get isApproved(): boolean {
    if (!this.application.value) {
      return false
    }

    return (
      this.application.value.status === StatusConstants.APPROVED ||
      this.application.value.status === StatusConstants.SHIPPED ||
      this.application.value.status === StatusConstants.DELIVERED ||
      this.application.value.status === StatusConstants.CONVERTED ||
      this.application.value.status === StatusConstants.COMPLETED
    )
  }

  get approveLabel(): string {
    return this.language.isMalay() ? "Diluluskan" : "Approved"
  }

  get isAuthorisedToAllot(): boolean {
    const members = new Set(
      this.shareholders.value.map((shareholder: Shareholder) => {
        return shareholder.id
      })
    )

    const signedIds = this.signedShareholderIds

    let signed = 0

    for (const id of members) {
      if (signedIds.has(id)) {
        signed += 1
      }
    }

    return members.size > 0 && signed >= members.size / 2
  }

  get section76NodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(this.isSubmitted, this.isSection76Uploaded, this.isShowSection76.value)
  }

  get section76Label(): string {
    return this.language.isMalay()
      ? "Seksyen 75 & 76 - Kuasa untuk Peruntuk Saham"
      : "Section 75 & 76 - Authority to Allot Shares"
  }

  get section76Sublabel(): string {
    return this.language.isMalay() ? "Muat Naik Seksyen 76 dari SSM" : "Upload Section 76 from SSM"
  }

  get section85NodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(this.isSection76Uploaded, this.isApproved, this.isShowPrn.value)
  }

  get section85Label(): string {
    return this.language.isMalay() ? "Peruntukkan Saham Baharu" : "Allotment of New Shares"
  }

  get section85Sublabel(): string {
    return this.language.isMalay()
      ? "Seksyen 85 - Notis Hak Pra-Beli, DCR untuk Peruntukkan Saham"
      : "Section 85 - Pre-Emptive Rights, DCR to Issue and Allot New Shares"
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
      this.application.value.status === StatusConstants.CONVERTED ||
      this.application.value.status === StatusConstants.COMPLETED
    )
  }

  get deliveryNodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(this.isApproved, this.isShipped, this.isShowShipped.value)
  }

  get completedNodeProps(): PropsServiceApplicationNode {
    let isPreviousStepCompleted = this.isDeliveryRequired ? this.isShipped : this.isApproved

    let props = new PropsServiceApplicationNode(isPreviousStepCompleted, this.isCompleted, this.isShowCompleted.value)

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
    if (this.isDeliveryRequired) {
      return this.language.isMalay() ? "Dokumen Dihantar" : "Documents Delivered"
    }
    return this.language.isMalay() ? "Permohonan Selesai" : "Completion of Application"
  }

  get completedSublabel(): string {
    return this.language.isMalay() ? "Masukkan Permohonan ke dalam Arkib" : "Move Application to Company Documents"
  }

  get completedStatus(): string {
    if (!this.isCompleted) {
      return this.language.isMalay() ? "Menunggu pengesahan dari klien" : "Pending confirmation from client"
    }

    let time = useLocalTime()

    let completedAt = time.formatDateOnlyFull(this.application.value?.completedAt ?? "")

    return this.language.isMalay() ? `Disahkan pada ${completedAt}` : `Confirmed on ${completedAt}`
  }

  get uploadLabel(): string {
    if (this.isRoaUploaded) {
      return this.language.isMalay() ? "Muat Naik Lagi" : "Upload Again"
    }

    return this.language.isMalay() ? "Muat Naik ROA" : "Upload ROA"
  }

  get returnOfAllotmentLabel(): string {
    return "Return of Allotment"
  }

  get markCompletedLabel(): string {
    return this.language.isMalay() ? "Tanda Lengkap" : "Mark Completed"
  }

  get isSection76Uploaded(): boolean {
    return this.uploadedDocumentChecker.value.isDocumentUploaded(
      DocumentTargets.TARGET_SHAREHOLDER_ALLOTMENT_OF_SHARES_SECTION76,
      this.application.value?.createdAt ?? ""
    )
  }

  get isRoaUploaded(): boolean {
    return this.uploadedDocumentChecker.value.isDocumentUploaded(
      DocumentTargets.TARGET_SHAREHOLDER_ALLOTMENT_OF_SHARES_ROA,
      this.application.value?.createdAt ?? ""
    )
  }

  get signedShareholderIds(): Set<string> {
    const ids = new Set<string>()
    const signatures = this.application.value?.signatureGroups ?? []

    for (const signature of signatures) {
      if (signature.group?.target === "shareholder" && signature.group.id && signature.signature?.id) {
        ids.add(signature.group.id)
      }
    }

    return ids
  }
}
