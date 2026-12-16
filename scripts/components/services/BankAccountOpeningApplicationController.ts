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

export class BankAccountOpeningApplicationController extends ApplicationController<CompanyBankAccountOpening> {
  resolutionsRef: any | null = null

  banks: Ref<Bank[]> = ref<Bank[]>([])

  isShowResolutions: Ref<boolean> = ref<boolean>(false)
  isShowCompleted: Ref<boolean> = ref<boolean>(false)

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

  async onDownloadClicked(): Promise<void> {
    await nextTick()
    this.emitEvents("download")

    // we need to also download other documents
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
    console.log(this.application.value?.metaData)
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
    return this.language.isMalay() ? "Muat Turun" : "Download"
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
