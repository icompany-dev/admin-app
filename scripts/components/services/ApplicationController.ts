import { DeliveryConstants } from "~/scripts/constants/Payment"
import { StatusConstants } from "~/scripts/constants/Status"
import { ActivityLogger } from "~/scripts/library/ActivityLogger"
import { DocumentsAndForms } from "~/scripts/library/DocumentsAndForms"
import { Error } from "~/scripts/library/Error"
import { UploadedDocumentChecker } from "~/scripts/library/UploadedDocumentChecker"
import { Application } from "~/scripts/models/Application"
import { Director } from "~/scripts/models/Director"
import type { IRepositoryStore } from "~/scripts/models/IRepositoryStore"
import { PaymentCart } from "~/scripts/models/PaymentCart"
import { PaymentOrder } from "~/scripts/models/PaymentOrder"
import { PaymentOrderItem } from "~/scripts/models/PaymentOrderItem"
import { Shareholder } from "~/scripts/models/Shareholder"
import { SignatureGroup } from "~/scripts/models/SignatureGroup"
import { User } from "~/scripts/models/User"
import { PropsServiceApplication } from "~/scripts/props/PropsServiceApplication"
import { PropsShipApplication } from "~/scripts/props/PropsShipApplication"
import { PropsUploadDocument } from "~/scripts/props/PropsUploadDocument"
import { CurrentUser } from "~/scripts/utils/CurrentUser"
import { ObjectUtil } from "~/scripts/utils/Object"
import { StringUtil } from "~/scripts/utils/String"

export abstract class ApplicationController<Application> {
  companyId: Ref<string> = ref<string>("")
  applicationId: Ref<string | null> = ref<string | null>(null)

  applications = ref<Application[]>([])
  application = ref<Application | null>(null)

  paymentOrderId: Ref<string> = ref<string>("")
  paymentOrder: Ref<PaymentOrder> = ref<PaymentOrder>(new PaymentOrder())
  paymentCart: Ref<PaymentCart> = ref<PaymentCart>(new PaymentCart())

  directors: Ref<Director[]> = ref<Director[]>([])
  shareholders: Ref<Shareholder[]> = ref<Shareholder[]>([])

  isShowReceipt: Ref<boolean> = ref<boolean>(true)

  isGeneratingReso: Ref<boolean> = ref<boolean>(false)

  isNotifyOnComplete: Ref<boolean> = ref<boolean>(true)

  isShowApprovalTypeOptions: Ref<boolean> = ref<boolean>(false)
  selectedApprovalType: Ref<string> = ref<string>("director-member")

  uploadedDocumentChecker = ref<UploadedDocumentChecker>(new UploadedDocumentChecker(""))
  documentsAndForms = ref<DocumentsAndForms>(new DocumentsAndForms(""))

  minimumMajorityRequired: Ref<number> = ref<number>(0.5)

  repository: IRepositoryStore

  applicationClassType: new (data: any) => Application

  language = useLanguage()
  dayjs = useDayjs()
  time = useLocalTime()

  emitEvents: any | null = null

  isLoading: Ref<boolean> = ref<boolean>(false)

  target: Ref<string> = ref<string>("")

  serviceApplicationRef: any | null = null
  shipApplicationRef: any | null = null
  uploadDocumentRef: any | null = null

  activityLogger = ref<ActivityLogger>(new ActivityLogger())

  documentDate: Ref<string> = ref<string>("")

  constructor(
    companyId: string,
    repository: IRepositoryStore,
    applicationClassType: new (data: any) => Application,
    target: string,
    emitEvents: any | null,
    applicationId: string | null = null
  ) {
    this.repository = repository
    this.applicationClassType = applicationClassType
    this.companyId.value = companyId
    this.applicationId.value = applicationId

    this.application.value = new this.applicationClassType(null)

    this.target.value = target

    this.emitEvents = emitEvents

    this.init()
  }

  async init(): Promise<void> {
    if (this.isLoading.value) {
      return
    }

    try {
      this.isLoading.value = true

      this.activityLogger.value.role = "admin" //always
      this.activityLogger.value.init()

      this.uploadedDocumentChecker.value.companyId = this.companyId.value

      await Promise.all([
        this.fetchOngoing(),
        this.fetchDirectors(),
        this.fetchShareholders(),
        this.uploadedDocumentChecker.value.fetchDocuments(),
      ])

      this.documentDate.value = this.application.value?.documentDate ?? this.dayjs().format("YYYY-MM-DD")

      await this.fetchPaymentOrder()

      this.emitEvents("applicationId", this.application.value.id)
      this.emitEvents("paymentOrderId", this.paymentOrderId.value)
      this.emitEvents("company", this.application.value.company)
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForFetch()
        error.handle()
      }
    } finally {
      this.isLoading.value = false
    }
  }

  async setCompanyId(companyId: string): Promise<void> {
    this.companyId.value = companyId

    this.uploadedDocumentChecker.value.companyId = this.companyId.value

    await Promise.all([
      this.fetchOngoing(),
      this.fetchDirectors(),
      this.fetchShareholders(),
      this.uploadedDocumentChecker.value.fetchDocuments(),
      this.documentsAndForms.value.fetchForms(),
    ])

    await Promise.allSettled([this.fetchPaymentOrder(), this.initializeData()])

    this.emitEvents("applicationId", this.application.value.id)
    this.emitEvents("paymentOrderId", this.paymentOrderId.value)
  }

  setShipApplicationRef(shipApplicationRef: any): void {
    this.shipApplicationRef = shipApplicationRef
  }

  setUploadDocumentRef(uploadDocumentRef: any): void {
    this.uploadDocumentRef = uploadDocumentRef
  }

  setServiceApplicationRef(serviceApplicationRef: any): void {
    this.serviceApplicationRef = serviceApplicationRef
  }

  setIsGeneratingReso(isGeneratingReso: boolean): void {
    if (this.isGeneratingReso.value && !isGeneratingReso) {
      this.uploadedDocumentChecker.value.fetchDocuments()
      this.documentsAndForms.value.fetchDocuments()
    }

    this.isGeneratingReso.value = isGeneratingReso
  }

  async initializeData(): Promise<void> {
    // do nothing
  }

  async fetchApplication(): Promise<void> {
    if (!this.applicationId.value || StringUtil.isNullOrEmpty(this.applicationId.value)) {
      return
    }

    let response = await this.repository.fetch(this.applicationId.value)
    if (this.repository.error !== null) {
      throw this.repository.error
    }

    this.application.value = new this.applicationClassType(response)

    if (StringUtil.isNullOrEmpty(this.uploadedDocumentChecker.value.companyId)) {
      this.uploadedDocumentChecker.value.companyId = this.application.value.companyId
      await this.uploadedDocumentChecker.value.fetchDocuments()
    }

    if (StringUtil.isNullOrEmpty(this.documentsAndForms.value.companyId)) {
      this.documentsAndForms.value.companyId = this.application.value.companyId
      this.documentsAndForms.value.fetchDocuments()
    }
  }

  async fetchOngoing(): Promise<void> {
    if (!StringUtil.isNullOrEmpty(this.applicationId.value)) {
      await this.fetchApplication()
      return
    }

    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      this.application.value = new this.applicationClassType(null)
      return
    }

    let response = await this.repository.latestApplication(this.companyId.value)
    if (this.repository.error !== null) {
      throw this.repository.error
    }

    this.application.value = new this.applicationClassType(response)
  }

  async fetchDirectors(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      this.directors.value = []
      return
    }

    let repository = useDirectorStore()
    let response = await repository.fetchAllForCompany(this.companyId.value)

    this.directors.value = response.map((d: any) => {
      return new Director(d)
    })
  }

  async fetchShareholders(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      this.shareholders.value = []
      return
    }

    let repository = useShareholderStore()
    let response = await repository.fetchAllForCompany(this.companyId.value)

    this.shareholders.value = response.map((d: any) => {
      return new Shareholder(d)
    })
  }

  async fetchPaymentOrder(): Promise<void> {
    if (!this.hasApplication) {
      this.paymentOrderId.value = ""
      return
    }

    let repository = usePaymentOrderStore()
    let response = await repository.fetchByTarget(this.target.value, this.application?.value.id)

    if (!response || repository.error !== null) {
      this.paymentOrderId.value = ""
      return
    }

    this.paymentOrder.value = new PaymentOrder(response)
    this.paymentOrderId.value = this.paymentOrder.value.id

    let paymentCartRepository = usePaymentCartStore()
    let paymentCartResponse = await paymentCartRepository.fetch(this.paymentOrder.value.paymentCartId)
    if (paymentCartResponse) {
      this.paymentCart.value = new PaymentCart(paymentCartResponse)
    }

    this.emitEvents("paymentOrder", this.paymentOrder.value)
  }

  onApprovalTypeClicked(): void {
    this.isShowApprovalTypeOptions.value = !this.isShowApprovalTypeOptions.value
  }

  onApprovalTypeSelected(type: string): void {
    this.selectedApprovalType.value = type
    this.isShowApprovalTypeOptions.value = false
  }

  async onProceedShipped(): Promise<void> {
    if (
      this.application.value.status === StatusConstants.PAID ||
      this.application.value.status === StatusConstants.COMPLETED
    ) {
      this.application.value.status = StatusConstants.SHIPPED // set for UI purposes, so that we don't have to refresh
    }

    await this.fetchOngoing()
  }

  onShowPanel(): void {
    this.emitEvents("applicationId", this.application.value?.id)
    this.emitEvents("paymentOrderId", this.paymentOrderId.value)
    this.emitEvents("show")
  }

  expand(): void {
    if (!this.serviceApplicationRef) {
      return
    }

    this.emitEvents("applicationId", this.application.value?.id)
    this.emitEvents("paymentOrderId", this.paymentOrderId.value)
    this.serviceApplicationRef.expand()
  }

  collapse(): void {
    if (!this.serviceApplicationRef) {
      return
    }

    this.serviceApplicationRef.collapse()
  }

  // getters
  abstract get serviceName(): string

  get hasApplication(): boolean {
    return (
      !StringUtil.isNullOrEmpty(this.application.value.id) &&
      this.application.value.status !== StatusConstants.DRAFT &&
      this.application.value.status !== StatusConstants.PENDING
    )
  }

  get serviceApplicationProps(): PropsServiceApplication {
    let props = new PropsServiceApplication(this.serviceName, this.hasApplication, this.isShowReceipt.value)

    props.application = this.application.value

    return props
  }

  get hasPaid(): boolean {
    return (
      this.application.value.status !== StatusConstants.DRAFT &&
      this.application.value.status !== StatusConstants.PENDING
    )
  }

  get isSigned(): boolean {
    return this.application.value !== null && this.application.value.signatureGroups.length > 0
  }

  get lastSignatureDate(): string {
    if (!this.application.value || !this.isSigned) {
      return this.language.isMalay() ? "Tiada Tandatangan" : "No Signature Received"
    }

    let orderedSignatureGroups = ObjectUtil.sort<SignatureGroup>(
      this.application.value.signatureGroups,
      "createdAt",
      "desc"
    )

    let firstSignature = orderedSignatureGroups[0]

    return this.time.formatDateOnlyFull(firstSignature.createdAt ?? "")
  }

  get firstSignatureDate(): string {
    if (!this.application.value || !this.isSigned) {
      return this.language.isMalay() ? "Tiada Tandatangan" : "No Signature Received"
    }

    let orderedSignatureGroups = ObjectUtil.sort<SignatureGroup>(
      this.application.value.signatureGroups,
      "createdAt",
      "asc"
    )

    let firstSignature = orderedSignatureGroups[0]

    return this.time.formatDateOnlyFull(firstSignature.createdAt ?? "")
  }

  get directorSignatures(): SignatureGroup[] {
    return this.application.value.signatureGroups.filter((sg: SignatureGroup) => {
      return sg.group?.target === "director" || sg.group?.target === "director_invitation"
    })
  }

  get firstDirectorSignatureDate(): string {
    if (!this.application.value || !this.isSigned) {
      return this.language.isMalay() ? "Tiada Tandatangan" : "No Signature Received"
    }

    if (this.directorSignatures.length <= 0) {
      return this.language.isMalay() ? "Tiada Tandatangan" : "No Signature Received"
    }

    let orderedSignatureGroups = ObjectUtil.sort<SignatureGroup>(this.directorSignatures, "createdAt", "asc")

    let firstSignature = orderedSignatureGroups[0]

    return this.time.formatDateOnlyFull(firstSignature.createdAt ?? "")
  }

  get lastDirectorSignatureDate(): string {
    if (!this.application.value || !this.isSigned) {
      return this.language.isMalay() ? "Tiada Tandatangan" : "No Signature Received"
    }

    if (this.directorSignatures.length <= 0) {
      return this.language.isMalay() ? "Tiada Tandatangan" : "No Signature Received"
    }

    let orderedSignatureGroups = ObjectUtil.sort<SignatureGroup>(this.directorSignatures, "createdAt", "desc")

    let firstSignature = orderedSignatureGroups[0]

    return this.time.formatDateOnlyFull(firstSignature.createdAt ?? "")
  }

  get isDirectorSignatureCompleted(): boolean {
    let numberOfSignatures = this.directorSignatures.length

    return numberOfSignatures >= this.minimumMajorityRequired.value * this.directors.value.length
  }

  get shareholderSignatures(): SignatureGroup[] {
    return this.application.value.signatureGroups.filter((sg: SignatureGroup) => {
      return sg.group?.target === "shareholder" || sg.group?.target === "shareholder_invitation"
    })
  }

  get firstshareholderSignatureDate(): string {
    if (!this.application.value || !this.isSigned) {
      return this.language.isMalay() ? "Tiada Tandatangan" : "No Signature Received"
    }

    if (this.shareholderSignatures.length <= 0) {
      return this.language.isMalay() ? "Tiada Tandatangan" : "No Signature Received"
    }

    let orderedSignatureGroups = ObjectUtil.sort<SignatureGroup>(this.shareholderSignatures, "createdAt", "asc")

    let firstSignature = orderedSignatureGroups[0]

    return this.time.formatDateOnlyFull(firstSignature.createdAt ?? "")
  }

  get lastshareholderSignatureDate(): string {
    if (!this.application.value || !this.isSigned) {
      return this.language.isMalay() ? "Tiada Tandatangan" : "No Signature Received"
    }

    if (this.shareholderSignatures.length <= 0) {
      return this.language.isMalay() ? "Tiada Tandatangan" : "No Signature Received"
    }

    let orderedSignatureGroups = ObjectUtil.sort<SignatureGroup>(this.shareholderSignatures, "createdAt", "desc")

    let firstSignature = orderedSignatureGroups[0]

    return this.time.formatDateOnlyFull(firstSignature.createdAt ?? "")
  }

  get isShareholderSignatureCompleted(): boolean {
    return this.totalSignedShares > this.minimumMajorityRequired.value * this.totalShares
  }

  get totalSignedShares(): number {
    return this.shareholders.value
      .filter((s: Shareholder) => {
        if (!this.application.value) {
          return false
        }

        return this.shareholderSignatures.some((sg: SignatureGroup) => {
          return sg.email === s.email
        })
      })
      .map((s: Shareholder) => {
        return Number(s.ordinaryShares) + Number(s.preferenceShares)
      })
      .reduce((a: number, b: number) => {
        return a + b
      }, 0)
  }

  get totalShares(): number {
    return this.shareholders.value
      .map((s: Shareholder) => {
        return Number(s.ordinaryShares) + Number(s.preferenceShares)
      })
      .reduce((a: number, b: number) => {
        return a + b
      }, 0)
  }

  get isApprovalReceived(): boolean {
    if (this.selectedApprovalType.value === "director") {
      return this.isDirectorSignatureCompleted
    }

    if (this.selectedApprovalType.value === "member") {
      return this.isShareholderSignatureCompleted
    }

    return this.isShareholderSignatureCompleted
  }

  get approvalDate(): string {
    if (!this.isApprovalReceived) {
      return this.language.isMalay() ? "Menunggu Persetujuan" : "Pending Approval"
    }

    if (this.selectedApprovalType.value === "director") {
      return this.lastDirectorSignatureDate
    }

    if (this.selectedApprovalType.value === "member") {
      return this.lastshareholderSignatureDate
    }

    return this.lastshareholderSignatureDate
  }

  get completedLabel(): string {
    return this.language.isMalay() ? "Selesai" : "Completed"
  }

  get latestSignatureLabel(): string {
    return this.language.isMalay() ? "Tarikh Tandatangan Terakhir" : "Last Signature Received"
  }

  get pendingApproval(): string {
    return this.language.isMalay() ? "Menunggu Persetujuan" : "Pending Approval"
  }

  get concluded(): string {
    return this.language.isMalay() ? "Selesai" : "Concluded"
  }

  get reject(): string {
    return this.language.isMalay() ? "Tolak" : "Reject"
  }

  get paid(): string {
    return this.language.isMalay() ? "Telah Dibayar" : "Paid"
  }

  get shipApplicationProps(): PropsShipApplication {
    return new PropsShipApplication(this.application.value, this.target.value, this.repository)
  }

  get paymentOrderItem(): PaymentOrderItem {
    let paymentOrderItem = this.paymentOrder.value.items.find((poi: PaymentOrderItem) => {
      return poi.targetType === this.target.value && poi.targetId === this.applicationId.value
    })

    return paymentOrderItem ?? new PaymentOrderItem()
  }

  get hasOtherRequirements(): boolean {
    return this.paymentOrderItem.optionals.length > 0
  }

  get isDeliveryRequired(): boolean {
    return this.application.value !== null && this.paymentOrderItem.hasDelivery
  }

  get deliveryLabel(): string {
    return this.language.isMalay() ? "Penghantaran" : "Delivery"
  }

  get deliverySublabel(): string {
    return this.language.isMalay() ? "Butiran Penghantaran" : "Details of Delivery"
  }

  get deliverMethodLabel(): string {
    return this.language.isMalay() ? "Hantar melalui" : "Delivery via"
  }

  get deliveryMethod(): string {
    if (!this.isDeliveryRequired) {
      return "Email"
    }

    let deliveryMethod = "PosLaju"
    switch (this.paymentOrderItem.deliveryType) {
      case DeliveryConstants.DELIVERY_COURIER:
        deliveryMethod = "PosLaju"
        break
      case DeliveryConstants.DELIVERY_SELF_PICKUP:
        deliveryMethod = "Self Pick Up"
        break
      case DeliveryConstants.DELIVERY_THIRD_PARTY:
        deliveryMethod = "Lalamove (Third Party Delivery Service)"
        break
      case DeliveryConstants.DELIVERY_INTERNATIONAL:
        deliveryMethod = "International Courier"
        break
      case DeliveryConstants.DELIVERY_EMAIL:
        deliveryMethod = "Email"
        break
      case DeliveryConstants.DELIVERY_WHATSAPP:
        deliveryMethod = "WhatsApp"
        break
    }

    return deliveryMethod
  }

  get deliverToLabel(): string {
    return this.language.isMalay() ? "Hantar ke" : "Deliver to"
  }

  get billingName(): string {
    return this.paymentOrder.value.billingInfo.name ?? "-"
  }

  get recipientName(): string {
    if (StringUtil.isNullOrEmpty(this.paymentCart.value.id)) {
      return (this.paymentOrder.value.billingInfo.name ?? "-").toUpperCase()
    }

    let name = this.paymentCart.value.deliveryInfo.name ?? this.paymentCart.value.billingInfo.name ?? ""

    return name.toUpperCase()
  }

  get recipientEmail(): string {
    if (StringUtil.isNullOrEmpty(this.paymentCart.value.id)) {
      return this.paymentOrder.value.billingInfo.email ?? "-"
    }

    return this.paymentCart.value.deliveryInfo.email ?? ""
  }

  get recipientPhone(): string {
    if (StringUtil.isNullOrEmpty(this.paymentCart.value.id)) {
      return this.paymentOrder.value.billingInfo.name ?? "-"
    }

    return this.paymentCart.value.deliveryInfo.phone ?? ""
  }

  get noDeliveryRequired(): string {
    return this.language.isMalay() ? "Penghantaran Tidak Diperlukan" : "No Delivery Required"
  }

  get deliveryAddressLine1(): string {
    if (StringUtil.isNullOrEmpty(this.paymentCart.value.id)) {
      let paymentOrderItemDelivery = this.paymentOrderItem.delivery
      return (
        paymentOrderItemDelivery?.deliveryInfo.addressLine1 ??
        this.paymentOrder.value.billingInfo.addressLine1 ??
        ""
      ).toUpperCase()
    }

    return (this.paymentCart.value.deliveryInfo.addressLine1 ?? "").toUpperCase()
  }

  get deliveryAddressLine2(): string {
    if (StringUtil.isNullOrEmpty(this.paymentCart.value.id)) {
      let paymentOrderItemDelivery = this.paymentOrderItem.delivery
      return (
        paymentOrderItemDelivery?.deliveryInfo.addressLine2 ??
        this.paymentOrder.value.billingInfo.addressLine2 ??
        ""
      ).toUpperCase()
    }

    return (this.paymentCart.value.deliveryInfo.addressLine2 ?? "").toUpperCase()
  }

  get deliveryAddressLine3(): string {
    if (StringUtil.isNullOrEmpty(this.paymentCart.value.id)) {
      let paymentOrderItemDelivery = this.paymentOrderItem.delivery
      return (
        paymentOrderItemDelivery?.deliveryInfo.addressLine3 ??
        this.paymentOrder.value.billingInfo.addressLine3 ??
        ""
      ).toUpperCase()
    }

    return (this.paymentCart.value.deliveryInfo.addressLine3 ?? "").toUpperCase()
  }

  get deliveryAddressPostcode(): string {
    if (StringUtil.isNullOrEmpty(this.paymentCart.value.id)) {
      let paymentOrderItemDelivery = this.paymentOrderItem.delivery
      return (
        paymentOrderItemDelivery?.deliveryInfo.addressPostcode ??
        this.paymentOrder.value.billingInfo.addressPostcode ??
        ""
      ).toUpperCase()
    }

    return (this.paymentCart.value.deliveryInfo.addressPostcode ?? "").toUpperCase()
  }

  get deliveryAddressCity(): string {
    if (StringUtil.isNullOrEmpty(this.paymentCart.value.id)) {
      let paymentOrderItemDelivery = this.paymentOrderItem.delivery
      return (
        paymentOrderItemDelivery?.deliveryInfo.addressCity ??
        this.paymentOrder.value.billingInfo.addressCity ??
        ""
      ).toUpperCase()
    }

    return (this.paymentCart.value.deliveryInfo.addressCity ?? "").toUpperCase()
  }

  get deliveryAddressState(): string {
    if (StringUtil.isNullOrEmpty(this.paymentCart.value.id)) {
      let paymentOrderItemDelivery = this.paymentOrderItem.delivery
      return (
        paymentOrderItemDelivery?.deliveryInfo.addressState ??
        this.paymentOrder.value.billingInfo.addressState ??
        ""
      ).toUpperCase()
    }

    return (this.paymentCart.value.deliveryInfo.addressState ?? "").toUpperCase()
  }

  get deliveryAddressCountry(): string {
    if (StringUtil.isNullOrEmpty(this.paymentCart.value.id)) {
      let paymentOrderItemDelivery = this.paymentOrderItem.delivery
      return (
        paymentOrderItemDelivery?.deliveryInfo.addressCountry ??
        this.paymentOrder.value.billingInfo.addressCountry ??
        ""
      ).toUpperCase()
    }

    return (this.paymentCart.value.deliveryInfo.addressCountry ?? "").toUpperCase()
  }

  get deliveryAddress(): string {
    if (!this.application.value) {
      return this.language.isMalay() ? "Penghantaran Tidak Diperlukan" : "No Delivery Required"
    }

    if (!this.isDeliveryRequired) {
      return this.paymentOrder.value.billingInfo.email ?? "-"
    }

    let paymentOrderItemDelivery = this.paymentOrderItem.delivery

    if (this.paymentOrderItem.deliveryType === DeliveryConstants.DELIVERY_EMAIL) {
      return paymentOrderItemDelivery?.deliveryInfo.email ?? this.paymentOrder.value.billingInfo.email ?? "-"
    }

    if (!paymentOrderItemDelivery) {
      let addressFragments: string[] = [`<b>${this.paymentOrder.value.billingInfo.name}</b>`]
      addressFragments.push(this.paymentOrder.value.billingInfo.addressLine1?.toUpperCase() ?? "")
      addressFragments.push(this.paymentOrder.value.billingInfo.addressLine2?.toUpperCase() ?? "")
      addressFragments.push(this.paymentOrder.value.billingInfo.addressLine3?.toUpperCase() ?? "")
      addressFragments.push(
        `${this.paymentOrder.value.billingInfo.addressPostcode} ${this.paymentOrder.value.billingInfo.addressCity?.toUpperCase()}`
      )
      addressFragments.push(
        `${this.paymentOrder.value.billingInfo.addressState?.toUpperCase()} ${this.paymentOrder.value.billingInfo.addressCountry?.toUpperCase()}`
      )

      return addressFragments
        .filter((s: string) => {
          return !StringUtil.isNullOrEmpty(s)
        })
        .join("<br>")
    }

    let addressFragments: string[] = [`<b>${paymentOrderItemDelivery.deliveryInfo.name}</b>`]
    addressFragments.push(paymentOrderItemDelivery.deliveryInfo.addressLine1?.toUpperCase() ?? "")
    addressFragments.push(paymentOrderItemDelivery.deliveryInfo.addressLine2?.toUpperCase() ?? "")
    addressFragments.push(paymentOrderItemDelivery.deliveryInfo.addressLine3?.toUpperCase() ?? "")
    addressFragments.push(
      `${paymentOrderItemDelivery.deliveryInfo.addressPostcode} ${paymentOrderItemDelivery.deliveryInfo.addressCity?.toUpperCase()}`
    )
    addressFragments.push(
      `${paymentOrderItemDelivery.deliveryInfo.addressState?.toUpperCase()} ${paymentOrderItemDelivery.deliveryInfo.addressCountry?.toUpperCase()}`
    )

    return addressFragments
      .filter((s: string) => {
        return !StringUtil.isNullOrEmpty(s)
      })
      .join("<br>")
  }

  get deliveryAddressToCopy(): string {
    if (!this.application.value) {
      return "-"
    }

    if (!this.isDeliveryRequired) {
      return this.paymentOrder.value.billingInfo.email ?? "-"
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

  get uploadDocumentProps(): PropsUploadDocument {
    let companyId = this.application.value.companyId ?? this.companyId.value
    let props = new PropsUploadDocument(companyId)

    props.canUploadPdf = true

    return props
  }

  get isFetchingDocuments(): boolean {
    return this.uploadedDocumentChecker.value.isFetching
  }
}
