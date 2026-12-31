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
import { CompanyBankAccountOpening } from "~/scripts/models/CompanyBankAccountOpening"
import { Bank } from "~/scripts/models/Bank"
import { Filter } from "~/scripts/library/Filter"
import { PaymentOrderItem } from "~/scripts/models/PaymentOrderItem"
import type { PaymentOrderItemMandatory } from "~/scripts/models/PaymentOrderItemMandatory"
import type { PaymentOrderItemOptional } from "~/scripts/models/PaymentOrderItemOptional"
import { ItemToPrepare } from "~/scripts/types/ItemToPrepare"
import { StatutoryFormKeywords } from "~/scripts/constants/StatutoryForms"
import type { Form } from "~/scripts/models/Form"
import { DocumentUtil } from "~/scripts/utils/Document"
import { GenerateDocumentDetails } from "~/scripts/types/GenerateDocumentDetails"
import { BankConstants } from "~/scripts/constants/Banks"

export class BankAccountOpeningApplicationController extends ApplicationController<CompanyBankAccountOpening> {
  resolutionsRef: any | null = null

  banks: Ref<Bank[]> = ref<Bank[]>([])

  isShowResolutions: Ref<boolean> = ref<boolean>(false)
  isShowCompleted: Ref<boolean> = ref<boolean>(false)

  editableDocumentDate: Ref<string> = ref<string>("")
  isEditDocumentDate: Ref<boolean> = ref<boolean>(false)
  isUpdating: Ref<boolean> = ref<boolean>(false)

  isDownloadingDcr: Ref<boolean> = ref<boolean>(false)

  downloadingUrls: Ref<Set<string>> = ref(new Set<string>())
  downloadedUrls: Ref<Set<string>> = ref(new Set<string>())

  addBankAccountRef: any | null = null

  constructor(props: IPropsApplication, emitEvents: any | null) {
    super(
      props.companyId,
      useCompanyBankAccountOpeningStore(),
      CompanyBankAccountOpening,
      CompanyConstants.TARGET_OPEN_BANK_ACCOUNT,
      emitEvents,
      props.applicationId
    )

    this.minimumMajorityRequired.value = 0
    this.selectedApprovalType.value = "director" // this is fixed for this service

    this.fetchBanks()
  }

  setResolutionsRef(resolutionsRef: any): void {
    this.resolutionsRef = resolutionsRef
  }

  setAddBankAccountRef(addBankAccountRef: any): void {
    this.addBankAccountRef = addBankAccountRef
  }

  async fetchBanks(): Promise<void> {
    try {
      let repository = useBankStore()
      let filter = new Filter()
      filter.takeAll = true
      let response = await repository.fetchAll(filter)

      this.banks.value = response.data.map((d: any) => {
        return new Bank(d)
      })
    } catch (e) {
      console.error(e)
    }
  }

  getBankFormUrl(keywords: string): string {
    const forms = this.uploadedDocumentChecker.value.documentsAndForms.forms

    const searchTerms = keywords
      .toLowerCase()
      .split(",")
      .map((keyword) => keyword.trim())
      .filter(Boolean)

    const matchedForms = forms.filter((form) => {
      if (!form.file?.name || !form.file.url) {
        return false
      }

      const fileName = form.file.name.toLowerCase()

      return searchTerms.some((keyword) => {
        return fileName.includes(keyword)
      })
    })

    const orderedForms = ObjectUtil.sort(matchedForms, "createdAt", "desc")

    return orderedForms[0]?.file?.url ?? ""
  }

  getBankDocumentUrl(keywords: string): string {
    const documents = this.uploadedDocumentChecker.value.documentsAndForms.documents

    const searchTerms = keywords
      .toLowerCase()
      .split(",")
      .map((keyword) => keyword.trim())
      .filter(Boolean)

    const matchedDocuments = documents.filter((document) => {
      if (!document.documentName || !document.fileUrl) {
        return false
      }

      const documentName = document.documentName.toLowerCase()

      return searchTerms.some((keyword) => {
        return documentName.includes(keyword)
      })
    })

    const orderedDocuments = ObjectUtil.sort(matchedDocuments, "documentDate", "desc")

    return orderedDocuments[0]?.fileUrl ?? ""
  }

  onPaymentStepClicked(): void {
    this.isShowReceipt.value = true
    this.isShowResolutions.value = false
    this.isShowCompleted.value = false

    this.emitEvents("documentSelected", DocumentTargets.TARGET_RECEIPT)
  }

  onApplicationDetailsClicked(): void {
    this.isShowReceipt.value = false
    this.isShowResolutions.value = true
    this.isShowCompleted.value = false

    this.emitEvents("documentSelected", DocumentTargets.TARGET_OPEN_BANK_ACCOUNT_RESOLUTIONS)
  }

  onGenerateClicked(): void {
    if (!this.application.value) {
      return
    }

    const bank = BankConstants.getBankDetailsById(this.application.value.bankId)
    const bankName = bank.name?.trim()
    const genericFilename = "DCR - Bank Account Opening.pdf"
    const filename = bankName ? `DCR - ${bankName} Bank Account Opening.pdf` : genericFilename

    let details = new GenerateDocumentDetails(filename, this.application.value.documentDate, 1)

    this.emitEvents("generate", details)
  }

  async onDownloadClicked(): Promise<void> {
    await nextTick()
    this.emitEvents("download")

    // we need to also download other documents
  }

  async onItemToPrepareDownloadClick(item: ItemToPrepare): Promise<void> {
    if (this.downloadingUrls.value.has(item.url) || StringUtil.isNullOrEmpty(item.url)) {
      return
    }

    this.downloadingUrls.value.add(item.url)

    try {
      const response = await fetch(item.url)

      if (!response.ok) {
        throw new globalThis.Error(`Download failed: ${response.status}`)
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)

      const link = document.createElement("a")
      link.href = url
      link.download = `${item.name || "Document"}.pdf`

      document.body.appendChild(link)
      link.click()
      link.remove()

      this.downloadedUrls.value.add(item.url)

      setTimeout(() => {
        URL.revokeObjectURL(url)
      }, 1000)
    } catch (e) {
      console.error(e)

      if (e instanceof Error) {
        e.handle()
      } else {
        const error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.downloadingUrls.value.delete(item.url)
    }
  }

  onEditDocumentDateClicked(): void {
    const documentDate = this.application.value?.documentDate
    this.editableDocumentDate.value = documentDate ? this.dayjs(documentDate).format("YYYY-MM-DD") : ""
    this.isEditDocumentDate.value = true
  }

  async onSaveDocumentDateClicked(): Promise<void> {
    if (this.isUpdating.value || !this.application.value) {
      return
    }

    if (StringUtil.isNullOrEmpty(this.editableDocumentDate.value)) {
      const error = new Error()
      error.isMalay = this.language.isMalay()
      error.setForIncompleteData()
      error.handle()
      return
    }

    this.isUpdating.value = true

    try {
      const application = new CompanyBankAccountOpening(this.application.value)

      application.documentDate = this.editableDocumentDate.value

      await application.update(useCompanyBankAccountOpeningStore())

      this.application.value = application
      this.isEditDocumentDate.value = false

      const toastTitle = this.language.isMalay()
        ? "Tarikh dokumen berjaya dikemas kini."
        : "Document date updated successfully."

      const toast = new Toast(toastTitle, "")
      toast.success()
    } catch (e) {
      console.error(e)

      if (e instanceof Error) {
        e.handle()
      } else {
        const error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUpdating.value = false
    }
  }

  onCancelEditDocumentDateClicked(): void {
    this.editableDocumentDate.value = ""
    this.isEditDocumentDate.value = false
  }

  async onPrintClicked(): Promise<void> {
    //
  }

  async onGenerateNoConstitutionDeclaration(): Promise<void> {
    if (!this.application.value) {
      return
    }
    const filename = "Letter - No Constitution Declaration.pdf"
    let details = new GenerateDocumentDetails(filename, this.application.value.documentDate, 1)

    this.emitEvents("generateNoConstitution", details)
  }

  async onDownloadGeneratedDcr(): Promise<void> {
    if (!this.hasGeneratedDcr || !this.generatedDcr || this.isDownloadingDcr.value) {
      return
    }

    this.isDownloadingDcr.value = true
    try {
      await DocumentUtil.download(this.dcrFileUrl, this.dcrFileName)
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForDocumentDownload()
        error.handle()
      }
    } finally {
      this.isDownloadingDcr.value = false
    }
  }

  async onShippedClicked(): Promise<void> {
    if (this.shipApplicationRef) {
      this.shipApplicationRef.show()
    }
  }

  async onCompleteClicked(): Promise<void> {
    if (this.addBankAccountRef) {
      this.addBankAccountRef.show()
    }
  }

  async onProceedCompleted(): Promise<void> {
    let toastTitle = this.language.isMalay() ? "Permohonan ini telah selesai" : "This Application is completed."
    let toast = new Toast(toastTitle, "")
    toast.success()

    let router = useRouter()
    router.push("/services/open-bank-account")
  }

  //getters
  get serviceName(): string {
    return this.language.isMalay() ? "Buka Akaun Bank" : "Open Bank Account"
  }

  get paymentApplicationNodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(!this.hasPaid, this.hasPaid, this.isShowReceipt.value)
  }

  get applicationDetailsNodeProps(): PropsServiceApplicationNode {
    return new PropsServiceApplicationNode(this.hasPaid, this.isShipped, this.isShowResolutions.value)
  }

  get generatedDcr(): Form | null {
    return (
      this.documentsAndForms.value.forms.find((f: Form) => {
        if (!this.application.value) {
          return false
        }

        return f.applicationTargetType === this.target.value && f.applicationTargetId === this.application.value.id
      }) ?? null
    )
  }

  get hasGeneratedDcr(): boolean {
    return this.generatedDcr !== null
  }

  get dcrFileName(): string {
    if (!this.generatedDcr) {
      return this.language.isMalay() ? "DCR belum dijana" : "DCR is not generated"
    }

    return this.generatedDcr.file?.name ?? ""
  }

  get dcrFileUrl(): string {
    return this.generatedDcr?.file?.url ?? ""
  }

  get applicationDetailsLabel(): string {
    return this.language.isMalay() ? "Butiran Permohonan" : "Application Details"
  }

  get applicationDetailsSublabel(): string {
    return this.language.isMalay() ? "Bank, Cawangan & Penandatangan" : "Bank, Branch & Authorised Signatories"
  }

  get bankLabel(): string {
    return "Bank"
  }

  get bankName(): string {
    return this.application.value?.bank.name ?? "-"
  }

  get branchLabel(): string {
    return this.language.isMalay() ? "Cawangan" : "Branch"
  }

  get branchName(): string {
    return this.application.value?.bankBranch.name ?? "-"
  }

  get branchAddress(): string {
    return this.application.value?.bankBranch.address ?? "-"
  }

  get resolutionDateLabel(): string {
    return this.language.isMalay() ? "Resolution Date" : "Resolution Date"
  }

  get resolutionDate(): string {
    const documentDate = this.application.value?.documentDate

    if (!documentDate) {
      return "-"
    }

    return this.dayjs(documentDate).format("D MMMM YYYY")
  }

  get signatoryList(): any {
    let signatoryList: any = []
    if (this.application.value?.signatories) {
      signatoryList = this.application.value?.signatories ?? []
    }
    return signatoryList
  }

  get onlineBankingList(): any {
    let onlineBanking: any = []
    if (this.application.value?.metaData?.online_banking) {
      onlineBanking = this.application.value?.metaData?.online_banking ?? []
    }
    return onlineBanking
  }

  get bankSignatoriesLabel(): string {
    return this.language.isMalay() ? "Signatories" : "Signatories"
  }

  get autorisedOnlineBankingLabel(): string {
    return this.language.isMalay() ? "Authorised Online Banking" : "Authorised Online Banking"
  }

  get itemsToPrepareLabel(): string {
    return this.language.isMalay() ? "Perkara perlu disediakan" : "Items to Prepare"
  }

  get itemsToPrepare(): ItemToPrepare[] {
    const paymentOrderItem = this.paymentOrder.value.items.find((poi: PaymentOrderItem) => {
      return poi.targetType === this.target.value && poi.targetId === this.applicationId.value
    })

    if (!paymentOrderItem) {
      return []
    }

    const items: ItemToPrepare[] = []

    paymentOrderItem.mandatories.forEach((poim: PaymentOrderItemMandatory) => {
      if (
        StringUtil.contains(poim.serviceName, "bundle of documents") ||
        StringUtil.contains(poim.serviceName, "statutory documents")
      ) {
        const isPurchaseSuperform = paymentOrderItem.optionals.some((poio: PaymentOrderItemOptional) => {
          return StringUtil.contains(poio.serviceName, "Superform")
        })

        const statutoryDocuments: ItemToPrepare[] = [
          new ItemToPrepare({
            name: "Section 14 - Superform",
            badges: isPurchaseSuperform ? ["Must Purchase"] : [],
            url: this.getBankFormUrl(StatutoryFormKeywords.S14),
            actionId: isPurchaseSuperform ? "ssm-purchase" : "",
          }),
          new ItemToPrepare({
            name: "Section 15 - Notification of Incorporation",
            url: this.getBankFormUrl(StatutoryFormKeywords.S15),
          }),
          new ItemToPrepare({
            name: "Section 17 - Certificate of Incorporation",
            url: this.getBankFormUrl(StatutoryFormKeywords.COI),
          }),
          new ItemToPrepare({
            name: "Section 51 - Register of Members",
            url: this.getBankDocumentUrl(StatutoryFormKeywords.S51),
          }),
          new ItemToPrepare({
            name: "Section 58 - Register of Directors",
            url: this.getBankDocumentUrl(StatutoryFormKeywords.S58ForBanks),
          }),
        ]

        statutoryDocuments.forEach((item) => {
          if (StringUtil.isNullOrEmpty(item.url)) {
            item.badges.push("Missing")
          }
        })

        items.push(...statutoryDocuments)
      } else if (StringUtil.contains(poim.serviceName, "Declaration of No Constitution")) {
        items.push(
          new ItemToPrepare({ name: StringUtil.capitalize(poim.serviceName), actionId: "no-constitution-declaration" })
        )
      } else {
        items.push(new ItemToPrepare({ name: StringUtil.capitalize(poim.serviceName) }))
      }
    })

    paymentOrderItem.optionals.forEach((poio: PaymentOrderItemOptional) => {
      if (!StringUtil.contains(poio.serviceName, "printed") && !StringUtil.contains(poio.serviceName, "Superform")) {
        items.push(new ItemToPrepare({ name: StringUtil.capitalize(poio.serviceName) }))
      }
    })

    items.forEach((item) => {
      item.isLoading = this.downloadingUrls.value.has(item.url)
      item.downloadedOnce = this.downloadedUrls.value.has(item.url)
    })

    return items
  }

  get companyFullName(): string {
    if (!this.application.value) {
      return ""
    }

    if (!this.application.value.company?.getFullName()) {
      return ""
    }

    return this.application.value.company?.getFullName().toUpperCase()
  }

  get companyFullRegistrationNumber(): string {
    if (!this.application.value) {
      return ""
    }

    let registrationNo = ""

    if (!StringUtil.isNullOrEmpty(this.application.value.company?.registrationNumberNew ?? "")) {
      registrationNo = `${this.application.value.company?.registrationNumberNew}`
    }

    if (!StringUtil.isNullOrEmpty(this.application.value.company?.registrationNumberOld ?? "")) {
      registrationNo += ` (${this.application.value.company?.registrationNumberOld})`
    }

    return registrationNo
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
    return this.language.isMalay() ? "Jana Semula" : "Regenerate"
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
}
