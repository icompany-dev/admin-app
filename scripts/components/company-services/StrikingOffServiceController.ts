import { CompanyStrikingOffResolution } from "~/scripts/models/CompanyStrikingOffResolution"
import { CompanyServiceController } from "./CompanyServiceController"
import { Error } from "~/scripts/library/Error"
import { StringUtil } from "~/scripts/utils/String"
import { CompanyConstants } from "~/scripts/constants/Company"
import { PaymentConstants } from "~/scripts/constants/Payment"
import { PropsCompanyServiceWrapper } from "~/scripts/props/PropsCompanyServiceWrapper"
import { EmitMessages } from "~/scripts/constants/EmitMessages"
import { ViewMode } from "~/scripts/constants/ViewMode"
import { MakePayment } from "~/scripts/library/MakePayment"
import { PropsResolutionDocument } from "~/scripts/props/PropsResolutionDocument"
import { StrikingOffPreparation } from "~/scripts/types/StrikingOffPreparation"
import { ServicePricing } from "~/scripts/models/ServicePricing"
import { PaymentCartItem } from "~/scripts/models/PaymentCartItem"
import type { SignatureGroup } from "~/scripts/models/SignatureGroup"
import { StatusConstants } from "~/scripts/constants/Status"
import { CompanyBankAccountClosure } from "~/scripts/models/CompanyBankAccountClosure"
import { CompanyBank } from "~/scripts/models/CompanyBank"
import { Filter } from "~/scripts/library/Filter"
import { ServicePricingMandatory } from "~/scripts/models/ServicePricingMandatory"
import { ServicePricingBreakdown } from "~/scripts/models/ServicePricingBreakdown"
import { Company } from "~/scripts/models/Company"
import { Toast } from "~/scripts/library/Toast"
import { CompanyStrikingOffDocument } from "~/scripts/models/CompanyStrikingOffDocument"
import { File as UploadedFile } from "~/scripts/models/File"
import { Form } from "~/scripts/models/Form"

export class StrikingOffServiceController extends CompanyServiceController<CompanyStrikingOffResolution> {
  companyStrikingOffResolution = ref<CompanyStrikingOffResolution>(new CompanyStrikingOffResolution())
  bankAccountClosureApplications = ref<CompanyBankAccountClosure[]>([])
  companyBanks = ref<CompanyBank[]>([])

  preparationStrikingOffRef: any | null = null
  strikingOffSubmissionRef: any | null = null
  section550DocumentRef: any | null = null

  strikingOffPreparation: Ref<StrikingOffPreparation> = ref<StrikingOffPreparation>(new StrikingOffPreparation())

  isShowSupportingLetter: Ref<boolean> = ref<boolean>(false)
  isShowingSupportingLetter: Ref<boolean> = ref<boolean>(false)

  isShowSection550: Ref<boolean> = ref<boolean>(false)
  isShowingSection550: Ref<boolean> = ref<boolean>(false)

  isShowResolutions: Ref<boolean> = ref<boolean>(false)
  isShowingResolutions: Ref<boolean> = ref<boolean>(false)

  isShowClearanceLetter: Ref<boolean> = ref<boolean>(false)
  isShowingClearanceLetter: Ref<boolean> = ref<boolean>(false)

  isShowBankAccountClosure: Ref<boolean> = ref<boolean>(false)
  isShowingBankAccountClosure: Ref<boolean> = ref<boolean>(false)

  isShowManagementAccount: Ref<boolean> = ref<boolean>(false)
  isShowingManagementAccount: Ref<boolean> = ref<boolean>(false)

  isSettingToReady: Ref<boolean> = ref<boolean>(false)
  isUploadingManagementAccount: Ref<boolean> = ref<boolean>(false)

  selectedDocumentId = ref<string>("")
  isCoveringLetterInformationComplete: Ref<boolean> = ref<boolean>(false)
  isDeclarationInformationComplete: Ref<boolean> = ref<boolean>(false)

  // TODO: TEMP
  isDeletingApplication = ref(false)

  constructor(companyId: string, viewType: string, emitEvents: any | null) {
    super(companyId, true, false, CompanyStrikingOffResolution, useCompanyStrikingOffResolutionStore(), emitEvents)
    this.target = CompanyConstants.TARGET_STRIKING_OFF_RESOLUTION
    this.setViewType(viewType)
    this.initializeData()
  }

  // TODO: TEMP
  get showDeleteApplicationButton(): boolean {
    return this.viewType.value === ViewMode.Existing && !!this.companyStrikingOffResolution.value.id
  }

  // TODO: TEMP
  async onDeleteApplicationClicked(): Promise<void> {
    if (!this.showDeleteApplicationButton || this.isDeletingApplication.value) {
      return
    }

    const application = this.companyStrikingOffResolution.value

    if (!window.confirm("Delete this striking off application and start again?")) {
      return
    }

    this.isDeletingApplication.value = true

    try {
      await application.remove(useCompanyStrikingOffResolutionStore())
      this.selectedDocumentId.value = ""
      await this.initializeData()
    } catch (error) {
      if (error instanceof Error) {
        error.handle()
      } else {
        const deleteError = new Error()
        deleteError.setForCUD()
        deleteError.handle()
      }
    } finally {
      this.isDeletingApplication.value = false
    }
  }

  async initializeData(): Promise<void> {
    this.isLoading.value = true

    if (this.viewType.value !== ViewMode.Past) {
      await Promise.all([
        this.fetchPrice(),
        this.fetchOngoingApplication(),
        this.fetchOngoingBankClosureApplications(),
        this.fetchCompanyBanks(),
        this.fetchCompany(),
      ])

      if (this.hasOngoingApplication.value) {
        this.viewType.value = ViewMode.Existing
        this.emitEvents(EmitMessages.GO_TO_EXISTING)
        this.isInPreviewMode.value = false
      } else {
        this.viewType.value = ViewMode.New
        this.emitEvents(EmitMessages.GO_TO_NEW)
        this.isInPreviewMode.value = true
      }
    } else {
      this.isInPreviewMode.value = true
      await Promise.all([this.fetchPrice(), this.companyServiceInitializer.setPastApplications()])
      this.hasPastApplications.value = this.companyServiceInitializer.pastApplications.length > 0
      this.emitEvents(EmitMessages.HAS_PAST_APPLICATIONS, this.hasPastApplications.value)
    }

    await this.init(this.companyStrikingOffResolution.value as CompanyStrikingOffResolution)
    this.isLoading.value = false
  }

  async fetchOngoingApplication(): Promise<void> {
    try {
      let response = await this.repository.ongoing(this.companyId)
      if (this.repository.error !== null) {
        throw this.repository.error
      }

      if (!response || (Array.isArray(response) && response.length <= 0)) {
        this.companyStrikingOffResolution.value = new CompanyStrikingOffResolution()
        this.companyStrikingOffResolution.value.companyId = this.companyId
        this.hasOngoingApplication.value = false
        return
      }

      this.companyStrikingOffResolution.value = new CompanyStrikingOffResolution(response)
      this.isInPreviewMode.value = false
      this.hasOngoingApplication.value = true

      try {
        let preparationData = JSON.parse(this.companyStrikingOffResolution.value.type)
        this.strikingOffPreparation.value = new StrikingOffPreparation(preparationData)
      } catch (e) {
        this.strikingOffPreparation.value = new StrikingOffPreparation()
      }
    } catch (error) {
      if (error instanceof Error) {
        error.handle()
      } else {
        let errorMessage = new Error()
        errorMessage.setForFetch()
        errorMessage.handle()
      }
    }
  }

  async fetchPreviousSubmission(): Promise<void> {
    try {
      let apiRecord = await this.repository.fetchAll(this.lastSubmissionFilter)
      if (this.repository.error !== null) {
        throw this.repository.error
      }

      if (apiRecord.totalRecords <= 0) {
        this.hasSubmittedBefore.value = false
        this.lastApplicationDate.value = ""
        this.hasPastApplications.value = false
        this.emitEvents(EmitMessages.HAS_PAST_APPLICATIONS, false)
        return
      }

      let lastApplication = new CompanyStrikingOffResolution(apiRecord.data[0])
      this.lastApplicationDate.value = this.time.formatDateOnlyFull(lastApplication.updatedAt)
      this.hasPastApplications.value = true
      this.emitEvents(EmitMessages.HAS_PAST_APPLICATIONS, true)
    } catch (error) {
      if (error instanceof Error) {
        error.handle()
      } else {
        let errorMessage = new Error()
        errorMessage.setForFetch()
        errorMessage.handle()
      }
    }
  }

  async fetchCompanyBanks(): Promise<void> {
    try {
      let repository = useCompanyBankStore()
      let filter = new Filter()
      filter.companyId = this.companyId
      filter.takeAll = true

      let response = await repository.fetchAll(filter)

      if (repository.error) {
        throw repository.error
      }

      this.companyBanks.value = response.data.map((d: any) => {
        return new CompanyBank(d)
      })
    } catch (e) {
      this.companyBanks.value = []
      console.error(e)
    }
  }

  async fetchOngoingBankClosureApplications(): Promise<void> {
    try {
      let repository = useCompanyBankAccountClosureStore()
      let filter = new Filter()
      filter.companyId = this.companyId
      filter.takeAll = true
      filter.orderBy = "created_at"
      filter.sortOrder = "desc"
      filter.statuses = [
        StatusConstants.PAID,
        StatusConstants.READY,
        StatusConstants.CONFIRMED,
        StatusConstants.SUBMITTED,
        StatusConstants.APPROVED,
        StatusConstants.RETRY,
        StatusConstants.COMPLETED,
      ]

      let response = await repository.fetchAll(filter)

      if (repository.error) {
        throw repository.error
      }

      this.bankAccountClosureApplications.value = response.data.map((d: any) => {
        return new CompanyBankAccountClosure(d)
      })
    } catch (e) {
      this.bankAccountClosureApplications.value = []
      console.error(e)
    }
  }

  setPreparationStrikingOffRef(preparationStrikingOffRef: any): void {
    this.preparationStrikingOffRef = preparationStrikingOffRef
  }

  async onApplicationUpdated(updated?: CompanyStrikingOffResolution): Promise<void> {
    const current = this.companyStrikingOffResolution.value

    if (updated?.id && updated.id === current.id) {
      const hasNewResolutionSignature = updated.signatureGroups.some((signature) => {
        return !current.signatureGroups.some((existing) => existing.id === signature.id)
      })

      const hasNewDeclarationSignature =
        !!(updated.application?.signatureId || updated.application?.signature) &&
        !(current.application?.signatureId || current.application?.signature)

      const hasNewClearanceSignature = updated.clearanceDisclaimerLetter.some((letter) => {
        const previous = current.clearanceDisclaimerLetter.find((existing) => existing.id === letter.id)
        return !!(letter.signatureId || letter.signature) && !(previous?.signatureId || previous?.signature)
      })

      this.companyStrikingOffResolution.value = updated
      this.setApplication(updated)

      if (hasNewResolutionSignature || hasNewDeclarationSignature || hasNewClearanceSignature) {
        await nextTick()

        requestAnimationFrame(() => {
          const checklist = document.querySelector<HTMLElement>(
            "#company-services-striking-off-service #legal-documents-striking-off-progress-checklist"
          )

          checklist?.scrollIntoView({ behavior: "instant", block: "start" })
        })

        return
      }
    } else {
      await this.fetchOngoingApplication()
      this.setApplication(this.companyStrikingOffResolution.value as CompanyStrikingOffResolution)
    }

    if (this.dcrRef) {
      this.dcrRef.updateApplicationContent(this.companyStrikingOffResolution.value)
    }
  }

  async onSignedDocumentUpdated(saved?: CompanyStrikingOffResolution): Promise<void> {
    const current = this.companyStrikingOffResolution.value

    if (!saved || !saved.id || saved.id !== current.id) {
      return
    }

    this.companyStrikingOffResolution.value = saved
    this.setApplication(saved)

    await nextTick()

    const checklist = document.querySelector<HTMLElement>(
      "#company-services-striking-off-service #legal-documents-striking-off-progress-checklist"
    )

    checklist?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    })
  }

  setApplicationData(applicationData: CompanyStrikingOffResolution): void {
    if (!applicationData) {
      return
    }

    if (this.dcrRef) {
      this.dcrRef.updateApplicationContent(applicationData)
    }
  }

  async setApplicationToCompleted(): Promise<void> {
    const application = new CompanyStrikingOffResolution(this.companyStrikingOffResolution.value)
    application.preparationData = this.companyStrikingOffResolution.value.preparationData
    application.status = StatusConstants.COMPLETED

    await application.update(useCompanyStrikingOffResolutionStore())

    this.companyStrikingOffResolution.value = application
    this.setApplication(application)
  }

  private async storeStrikingOffPdfs(
    application: CompanyStrikingOffResolution,
    documents: { filename: string; blob: Blob; pageCount: number }[]
  ): Promise<void> {
    if (!documents.length) {
      let error = new Error()
      error.setForCUD()
      throw error
    }

    const forms = useFormStore()
    const files = useFileStore()
    const response = await forms.fetchByApplication(this.target, application.id)

    if (forms.error) {
      throw forms.error
    }

    const payload = response?.data ?? response
    const records = Array.isArray(payload) ? payload : payload ? [payload] : []
    const storedFilenames = new Set<string>()

    for (const record of records) {
      const form = new Form(record)

      if (form.applicationTargetId === application.id && form.file?.url && form.file.name) {
        storedFilenames.add(form.file.name)
      }
    }

    for (const document of documents) {
      if (storedFilenames.has(document.filename)) {
        continue
      }

      if (!document.blob.size || document.pageCount < 1) {
        let error = new Error()
        error.setForGenerateDocumentFailed()
        throw error
      }

      const uploadedFile = new UploadedFile()
      uploadedFile.name = document.filename

      const pdf = new globalThis.File([document.blob], document.filename, {
        type: "application/pdf",
      })

      await uploadedFile.uploadFile(pdf, files)

      if (files.error || !uploadedFile.id) {
        let error = new Error()
        error.setForFailedUpload()
        throw error
      }

      const form = new Form()
      form.companyId = application.companyId
      form.applicationTargetType = this.target
      form.applicationTargetId = application.id
      form.documentDate = this.dayjs(application.documentDate ?? undefined).format("YYYY-MM-DD")
      form.noOfPages = document.pageCount
      form.fileId = uploadedFile.id
      form.status = "active"

      await form.create(forms)

      if (forms.error) {
        let error = new Error()
        error.setForCUD()
        throw error
      }

      storedFilenames.add(document.filename)
    }
  }

  async makePayment(): Promise<void> {
    if (this.isSubmitting.value) {
      return
    }

    try {
      this.isSubmitting.value = true

      if (StringUtil.isNullOrEmpty(this.companyStrikingOffResolution.value.id)) {
        await this.submitApplication()
      }

      // things to add
      let servicePricingPromises = []
      let totalToAddToBreakdown = 0
      let itemsForBreakdown: string[] = []

      if (!this.strikingOffPreparation.value.hasCeasedOrNeverCommenceBusinessAndOperations) {
        totalToAddToBreakdown += 200
        itemsForBreakdown.push("Preparation to Cease Business and Operations")
      }

      if (!this.strikingOffPreparation.value.hasNoAssetsAndLiabilities) {
        totalToAddToBreakdown += 200
        itemsForBreakdown.push("Prepare to Liquidate Assets and Liabilities")
      }

      if (!this.strikingOffPreparation.value.hasNoOutstandingChargesWithAnyFinancialInstitution) {
        totalToAddToBreakdown += 200
        itemsForBreakdown.push("Preparation to Clear Outstanding Charges with Financial Institutions")
      }

      if (!this.strikingOffPreparation.value.hasNoOutstandingTaxLiabilities) {
        totalToAddToBreakdown += 200
        itemsForBreakdown.push("Preparation to Clear Outstanding Tax Liabilities")
      }

      if (!this.strikingOffPreparation.value.hasNotBeenInvolvedInAnyPendingLegalProceedings) {
        totalToAddToBreakdown += 200
        itemsForBreakdown.push("Preparation to Resolve Pending Legal Proceedings")
      }

      if (!this.strikingOffPreparation.value.hasObtainedTheConsentOfShareholdersAndDirectors) {
        totalToAddToBreakdown += 200
        itemsForBreakdown.push("Preparation to Obtain Consent of Shareholders and Directors")
      }

      if (!this.strikingOffPreparation.value.hasNoOutstandingStatutoryComplianceIssuesWhichMayPreventStrikingOff) {
        totalToAddToBreakdown += 200
        itemsForBreakdown.push("Clear Outstanding Statutory Compliance Issues")
      }

      let numberOfManagementAccountItems = 0
      if (!this.strikingOffPreparation.value.hasPreparedManagementAccounts) {
        numberOfManagementAccountItems += 1
      }

      let bankAccountServicePricing = new ServicePricing()
      if (!this.strikingOffPreparation.value.hasClosedAllBankAccounts) {
        numberOfManagementAccountItems += 1

        let repository = useServicePricingStore()
        let promise = repository.fetch("3d157f42-8226-4775-908d-c033c6dbbb8e").then((response) => {
          bankAccountServicePricing = new ServicePricing(response)
        })
        servicePricingPromises.push(promise)
      }

      let isAdditionalItemsRequired =
        !this.strikingOffPreparation.value.hasClearedAssets || !this.strikingOffPreparation.value.hasClearedLiabilities
      if (!this.strikingOffPreparation.value.hasClearedAssets) {
        numberOfManagementAccountItems += 1
      }

      if (!this.strikingOffPreparation.value.hasClearedLiabilities) {
        numberOfManagementAccountItems += 1
      }

      let totalForManagementAccount = 0
      let managementAccountServicePricing = new ServicePricing()
      if (numberOfManagementAccountItems > 0) {
        if (numberOfManagementAccountItems < 3) {
          totalForManagementAccount = 300
        }

        if (numberOfManagementAccountItems === 3) {
          totalForManagementAccount = 600
        }

        if (numberOfManagementAccountItems > 3) {
          totalForManagementAccount = 900
        }

        let repository = useServicePricingStore()
        let promise = repository.fetch("ebb1cec7-0eb3-4cec-af9b-aaa9e2ebe5e7").then((response) => {
          managementAccountServicePricing = new ServicePricing(response)
        })
        servicePricingPromises.push(promise)
      }

      await Promise.all(servicePricingPromises)

      let makePayment = new MakePayment(
        PaymentConstants.PAYMENT_CART_ENTITY_TYPE_COMPANY,
        this.companyId,
        this.target,
        this.companyStrikingOffResolution.value.id
      )
      await makePayment.setPaymentCart()

      if (totalToAddToBreakdown > 0 || numberOfManagementAccountItems > 0) {
        let paymentCartItem = makePayment.paymentCart.items.find((pci: PaymentCartItem) => {
          return pci.targetType === this.target && pci.targetId === this.companyStrikingOffResolution.value.id
        })

        if (paymentCartItem) {
          if (itemsForBreakdown.length > 0) {
            let breakdowns = itemsForBreakdown.map((itemName: string, index: number) => {
              let breakdown = new ServicePricingBreakdown()
              breakdown.id = "d227cfbf-2c3e-46f4-b8eb-2a0a2b76b99d"
              breakdown.servicePricingId = "f786c62c-053d-4ae5-9e4c-8f86f6bcb7d7"
              breakdown.orderNumber = 1
              breakdown.itemName = itemName
              breakdown.price = 200
              return breakdown
            })

            paymentCartItem.servicePricing.breakdowns = paymentCartItem.servicePricing.breakdowns.concat(breakdowns)
          }

          if (numberOfManagementAccountItems > 0) {
            let balanceToAdd = totalForManagementAccount
            if (!StringUtil.isNullOrEmpty(managementAccountServicePricing.id)) {
              let breakdown = new ServicePricingBreakdown()
              breakdown.id = "d227cfbf-2c3e-46f4-b8eb-2a0a2b76b99d"
              breakdown.servicePricingId = "f786c62c-053d-4ae5-9e4c-8f86f6bcb7d7"
              breakdown.orderNumber = 1
              breakdown.itemName = managementAccountServicePricing.serviceName
              breakdown.price = 300

              // let newMandatoryServicePricing = new ServicePricingMandatory()
              // newMandatoryServicePricing.basePrice = totalForManagementAccount
              // newMandatoryServicePricing.mandatoryServiceId = managementAccountServicePricing.id
              // newMandatoryServicePricing.mandatoryServicePrice = managementAccountServicePricing
              // newMandatoryServicePricing.mandatoryServicePrice.baseGrandTotal = 300 //totalForManagementAccount

              paymentCartItem.servicePricing.breakdowns.push(breakdown)

              balanceToAdd = balanceToAdd - 300
            }

            if (!StringUtil.isNullOrEmpty(bankAccountServicePricing.id)) {
              let breakdown = new ServicePricingBreakdown()
              breakdown.id = "d227cfbf-2c3e-46f4-b8eb-2a0a2b76b99d"
              breakdown.servicePricingId = "f786c62c-053d-4ae5-9e4c-8f86f6bcb7d7"
              breakdown.orderNumber = 1
              breakdown.itemName = bankAccountServicePricing.serviceName
              breakdown.price = 50

              paymentCartItem.servicePricing.breakdowns.push(breakdown)
            }

            paymentCartItem.servicePricing.config.cosecServiceFee =
              Number(paymentCartItem.servicePricing.config.cosecServiceFee) + Number(balanceToAdd)
            console.log(balanceToAdd, paymentCartItem.servicePricing.config.cosecServiceFee)
          }
        }
      }

      this.emitEvents("pay", makePayment.paymentCart)
    } catch (e: any) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForMakePayment()
        error.handle()
      }
    } finally {
      this.isSubmitting.value = false
    }
  }

  async submitApplication(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyStrikingOffResolution.value.id)) {
      this.companyStrikingOffResolution.value.companyId = this.companyId
      this.companyStrikingOffResolution.value.applicant.id = this.currentUser.value.id
      this.companyStrikingOffResolution.value.preparationData = JSON.stringify(this.strikingOffPreparation.value)
      await this.companyStrikingOffResolution.value.create(useCompanyStrikingOffResolutionStore())
    } else {
      await this.companyStrikingOffResolution.value.update(useCompanyStrikingOffResolutionStore())
    }
  }

  async onProceedClicked(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyStrikingOffResolution.value.id) || !this.hasPaid()) {
      if (this.preparationStrikingOffRef) {
        this.preparationStrikingOffRef.show()
      }
      return
    }
  }

  async handleMakePayment(data: StrikingOffPreparation): Promise<void> {
    this.strikingOffPreparation.value = new StrikingOffPreparation(data)

    await this.makePayment()
  }

  onDocumentBodyClicked(): void {
    if (!this.isShowingHiddenDocuments) {
      return
    }

    this.onCloseBankAccountClosureClicked()
    this.onCloseManagementAccountClicked()
  }

  hideAllDocuments(): void {
    this.isShowSupportingLetter.value = false
    this.isShowingSupportingLetter.value = false

    this.isShowSection550.value = false
    this.isShowingSection550.value = false

    this.isShowResolutions.value = false
    this.isShowingResolutions.value = false

    this.isShowClearanceLetter.value = false
    this.isShowingClearanceLetter.value = false
  }

  onShowSupportingLetterClicked(): void {
    this.hideAllDocuments()

    this.isShowSupportingLetter.value = true
    setTimeout(() => {
      this.isShowingSupportingLetter.value = true
    }, 500)
  }

  get bankClosureDocuments(): CompanyBankAccountClosure[] {
    return this.companyBanks.value.map((bank) => {
      const existingClosure = this.bankAccountClosureApplications.value.find((closure) => {
        return (closure.companyBankId || closure.companyBank?.id) === bank.id
      })

      if (existingClosure) {
        return existingClosure as CompanyBankAccountClosure
      }

      const closure = new CompanyBankAccountClosure()
      closure.companyId = this.companyId
      closure.companyBankId = bank.id
      closure.companyBank = new CompanyBank(bank)
      closure.status = StatusConstants.PAID

      return closure
    })
  }

  onBankClosureUpdated(application: CompanyBankAccountClosure): void {
    if (!application.id || application.companyId !== this.companyId) {
      return
    }

    const index = this.bankAccountClosureApplications.value.findIndex((closure) => {
      return closure.id === application.id
    })

    const savedClosure = new CompanyBankAccountClosure(application)

    if (index < 0) {
      this.bankAccountClosureApplications.value.unshift(savedClosure)
      return
    }

    this.bankAccountClosureApplications.value.splice(index, 1, savedClosure)
  }

  async onChecklistItemClicked(itemId: string, documentsElement: HTMLElement | null): Promise<void> {
    if (!this.hasPaid() || !documentsElement) {
      return
    }

    let targetId = itemId

    if (itemId === "striking-off-dcr" || itemId === "striking-off-mcr") {
      targetId = "striking-off-resolutions"
    }

    const target = documentsElement.querySelector(`[data-checklist-item="${CSS.escape(targetId)}"]`)

    if (!target) {
      return
    }

    this.selectedDocumentId.value = itemId
    await nextTick()

    target.scrollIntoView({
      behavior: "smooth",
      block: "start",
    })
  }

  onInformationCompleteChanged(
    itemId: "striking-off-covering-letter" | "striking-off-section-550",
    isComplete: boolean
  ): void {
    switch (itemId) {
      case "striking-off-covering-letter":
        this.isCoveringLetterInformationComplete.value = isComplete
        return

      case "striking-off-section-550":
        this.isDeclarationInformationComplete.value = isComplete
        return
    }
  }

  onCloseSupportingLetterClicked(): void {
    this.isShowSupportingLetter.value = false
    this.isShowingSupportingLetter.value = false
  }

  onShowSection550Clicked(): void {
    this.hideAllDocuments()

    this.isShowSection550.value = true
    setTimeout(() => {
      this.isShowingSection550.value = true
    }, 500)
  }

  onCloseSection550Clicked(): void {
    this.isShowSection550.value = false
    this.isShowingSection550.value = false
  }

  onShowResolutionsClicked(): void {
    this.hideAllDocuments()

    this.isShowResolutions.value = true
    setTimeout(() => {
      this.isShowingResolutions.value = true
    }, 500)
  }

  onCloseResolutionsClicked(): void {
    this.isShowResolutions.value = false
    this.isShowingResolutions.value = false
  }

  onShowClearanceLetterClicked(): void {
    this.hideAllDocuments()

    this.isShowClearanceLetter.value = true
    setTimeout(() => {
      this.isShowingClearanceLetter.value = true
    }, 500)
  }

  onCloseClearanceLetterClicked(): void {
    this.isShowClearanceLetter.value = false
    this.isShowingClearanceLetter.value = false
  }

  onShowBankAccountClosureClicked(): void {
    this.isShowBankAccountClosure.value = true
    setTimeout(() => {
      this.isShowingBankAccountClosure.value = true
    }, 500)
  }

  async onCloseBankAccountClosureClicked(): Promise<void> {
    if (!this.isShowBankAccountClosure.value) {
      return
    }

    this.isShowBankAccountClosure.value = false
    this.isShowingBankAccountClosure.value = false

    await Promise.all([this.fetchCompanyBanks(), this.fetchOngoingBankClosureApplications()])
  }

  onAddAnotherBankAccountClosure(): void {
    this.bankAccountClosureApplications.value.push(new CompanyBankAccountClosure())
  }

  onShowManagementAccountClicked(): void {
    this.isShowManagementAccount.value = true
    setTimeout(() => {
      this.isShowingManagementAccount.value = true
    }, 500)
  }

  onCloseManagementAccountClicked(): void {
    this.isShowManagementAccount.value = false
    this.isShowingManagementAccount.value = false
  }

  setStrikingOffSubmissionRef(strikingOffSubmissionRef: any): void {
    this.strikingOffSubmissionRef = strikingOffSubmissionRef
  }

  setSection550DocumentRef(section550DocumentRef: any): void {
    this.section550DocumentRef = section550DocumentRef
  }

  helpTitle(): string {
    return this.language.isMalay() ? "Tukar Alamat Berdaftar" : "Change Registered Address"
  }

  helpDescription(): string {
    if (this.language.isMalay()) {
      return `Apabila sesebuah syarikat menukar alamat berdaftar, syarikat
        tersebut perlu memberitahu SSM (Suruhanjaya Syarikat Malaysia) mengenai
        perubahan itu dalam tempoh empat belas hari dari tarikh kuat kuasa perubahan.
        <br><br>
        Alamat berdaftar adalah alamat rasmi syarikat yang didaftarkan dengan SSM,
        di mana semua surat-menyurat rasmi dan notis undang-undang akan dihantar.
        Pemberitahuan pertukaran alamat berdaftar hendaklah dibuat dalam borang dan
        cara yang ditetapkan oleh Arahan Amalan SSM. Merupakan suatu kesalahan
        di bawah Seksyen 591 Akta Syarikat 2016 untuk memberikan maklumat palsu atau
        mengelirukan kepada Pendaftar.`
    }

    return `When a company changes its registered address, it must notify
      SSM (Companies Commission of Malaysia) of the change within fourteen days
      from the effective date of the change.
      <br><br>
      The registered address is the company's official address registered with SSM,
      where all official correspondence and legal notices will be sent.
      The notification of change in registered address is to be done in the form
      and manner specified by SSM's Practice Directive. It is an offense
      under Section 591 of the Companies Act 2016 to provide false or misleading
      information to the Registrar.`
  }

  alertTitle(): string {
    return this.language.isMalay()
      ? "Metera Syarikat bagi Penyempurnaan Dokumen"
      : "Learn More: Application for Striking Off under Section 550"
  }

  alertContent(): string {
    if (this.language.isMalay()) {
      return `
        <p>
          Di bawah Seksyen 550 Akta Syarikat 2016,
          <span class='glossary' id='strike-off'>permohonan pemotongan nama</span>
          ialah permintaan sukarela yang dikemukakan kepada Suruhanjaya Syarikat
          Malaysia (SSM) untuk menutup sesebuah syarikat secara sepenuhnya.
          Prosedur ini direka khas untuk syarikat yang tidak lagi beroperasi,
          tidak aktif, atau dorman yang tidak mempunyai niat untuk menjalankan
          perniagaan pada masa hadapan. Alih-alih melalui proses likuidasi atau
          penggulungan yang rasmi, kompleks, dan memakan kos yang tinggi, pengarah
          atau pemegang saham syarikat boleh memohon kepada SSM untuk mengeluarkan
          nama syarikat daripada daftar rasmi.
        </p>
        <p>
          Untuk layak mengemukakan permohonan ini, syarikat mestilah memenuhi
          syarat-syarat ketat yang ditetapkan oleh SSM bagi melindungi kepentingan
          awam dan pemiutang. Ini bermakna syarikat tersebut mestilah tidak mempunyai
          aset, tiada baki liabiliti, dan tiada tunggakan hutang cukai atau kompaun
          yang perlu dibayar kepada SSM atau Lembaga Hasil Dalam Negeri (LHDN).
          Selain itu, syarikat juga mestilah tidak terlibat dalam sebarang prosiding
          undang-undang yang sedang berjalan, sama ada di dalam atau di luar Malaysia.
          Sebaik sahaja SSM meluluskan permintaan tersebut dan proses berkenaan selesai,
          syarikat itu akan dibubarkan dan kewujudan sahnya dari segi undang-undang
          ditamatkan secara rasmi.
        </p>
      `
    }

    return `
      <p>
        Under Section 550 of the Companies Act 2016, an Application to
        <span class='glossary' id='strike-off'>Strike Off</span> is a
        voluntary request made to the Companies Commission of Malaysia (SSM) to close
        down a company completely. This procedure is designed for defunct, inactive, or
        dormant companies that have no intention of carrying on business in the future.
        Instead of going through a formal, complex, and costly liquidation or winding-up
        process, the company directors or shareholders can apply to SSM to have the
        company’s name removed from the official register.
      </p>
      <p>
        To be eligible for this application, the company must fulfill strict conditions
        set by SSM to protect public interests and creditors. This means the company must
        have no assets, no remaining liabilities, and no outstanding tax debts or compounds
        due to SSM or the Inland Revenue Board (LHDN). Additionally, it must not be
        involved in any ongoing legal proceedings inside or outside Malaysia. Once SSM
        approves the request and the process is complete, the company is dissolved, and
        its legal existence officially ends.
      </p>
    `
  }

  slipCaseTitle(): string {
    return this.language.isMalay()
      ? "Permohonan Pembatalan Nama bawah Seksyen 550"
      : "Application for Striking Off under Section 550"
  }

  override loaderLabel(): string {
    return this.language.isMalay() ? "Sedang Menyediakan" : "Preparing the"
  }

  override loaderSublabel(): string {
    return this.language.isMalay() ? "Dokumen Pembatalan Nama" : "Documents for Striking Off"
  }

  async onSetApplicationToReady(): Promise<void> {
    if (this.isSettingToReady.value || !this.canSubmitApplication) {
      return
    }

    if (this.strikingOffSubmissionRef) {
      this.strikingOffSubmissionRef.show()
      return
    }

    await this.setApplicationToReady()
  }

  async setApplicationToReady(): Promise<void> {
    if (this.isSettingToReady.value || !this.canSubmitApplication || !this.section550DocumentRef) {
      return
    }

    try {
      this.isSettingToReady.value = true

      const isDeclarationSaved = await this.section550DocumentRef.saveDeclarationBeforeProceed()

      if (!isDeclarationSaved || !this.canSubmitApplication) {
        return
      }

      const application = this.companyStrikingOffResolution.value
      const updatedApplication = new CompanyStrikingOffResolution(application)
      updatedApplication.preparationData = application.preparationData || application.type
      updatedApplication.status = StatusConstants.CONFIRMED

      const repository = useCompanyStrikingOffResolutionStore()
      await updatedApplication.update(repository)

      application.cloneDetails(updatedApplication)
      this.setApplication(application as CompanyStrikingOffResolution)

      const toastTitle = this.language.isMalay()
        ? "Status Permohonan Anda telah dikemaskini."
        : "Your Application status has been updated."
      const toastMessage = this.language.isMalay()
        ? "Permohonan anda tidak boleh ditukar atau dikemaskini."
        : "Your Application cannot be changed or amended."

      const toast = new Toast(toastTitle, toastMessage)
      toast.success()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        const error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isSettingToReady.value = false
    }
  }

  // pasca region
  get resolutionsLabel(): string {
    return this.language.isMalay() ? "Resolusi" : "Resolutions"
  }

  get directorLabel(): string {
    return this.language.isMalay() ? "Pengarah" : "Directors"
  }

  get totalDirectorsSignature(): number {
    return this.companyStrikingOffResolution.value.signatureGroups.filter((sg: SignatureGroup) => {
      return sg.group?.target === "director"
    }).length
  }

  get directorRanges(): number[] {
    return Array.from({ length: this.totalNumberOfDirectors.value }, (_, i) => i)
  }

  get shareholderLabel(): string {
    return this.language.isMalay() ? "Pemegang Saham" : "Members"
  }

  get totalShareholdersSignature(): number {
    return this.companyStrikingOffResolution.value.signatureGroups.filter((sg: SignatureGroup) => {
      return sg.group?.target === "shareholder"
    }).length
  }

  get shareholderRanges(): number[] {
    return Array.from({ length: this.totalNumberOfShareholders.value }, (_, i) => i)
  }

  get applicantLabel(): string {
    return this.language.isMalay() ? "Pengarah Bertanggungjawab" : "Responsible Director"
  }

  get applicantName(): string {
    return this.companyStrikingOffResolution.value.applicant.name
  }

  get section550Label(): string {
    return this.language.isMalay() ? "Seksyen 550" : "Section 550"
  }

  get section550Status(): string {
    if (!this.companyStrikingOffResolution.value.application) {
      return this.language.isMalay() ? "Tidak Lengkap" : "Incomplete"
    }

    if (this.companyStrikingOffResolution.value.application.signature !== null) {
      return this.language.isMalay() ? "Selesai" : "Completed"
    }

    return this.language.isMalay() ? "Tidak Lengkap" : "Incomplete"
  }

  get clearanceLetterLabel(): string {
    return this.language.isMalay() ? "Surat Pelepasan" : "Clearance Letter"
  }

  get clearanceLetterStatus(): string {
    if (!this.companyStrikingOffResolution.value.application) {
      return this.language.isMalay() ? "Tidak Lengkap" : "Incomplete"
    }

    if (this.companyStrikingOffResolution.value.application.signature !== null) {
      return this.language.isMalay() ? "Selesai" : "Completed"
    }

    return this.language.isMalay() ? "Tidak Lengkap" : "Incomplete"
  }

  get isCurrentDeclarationComplete(): boolean {
    const resolution = this.companyStrikingOffResolution.value
    const declaration = this.section550DocumentRef?.getDeclarationData()

    if (declaration && declaration.strikingOffId === resolution.id) {
      return declaration.isDeclarationInformationComplete
    }

    return resolution.isDeclarationInformationComplete
  }

  get canSubmitApplication(): boolean {
    const application = this.companyStrikingOffResolution.value

    if (application.status !== StatusConstants.PAID) {
      return false
    }

    return this.isCurrentDeclarationComplete
  }

  get submitApplicationInstruction(): string {
    return this.language.isMalay() ? "Hantar dokumen?" : "Submit the documents?"
  }

  get submitApplicationLabel(): string {
    return this.language.isMalay() ? "Hantar" : "Submit"
  }

  get bankAccountClosureLabel(): string {
    return this.language.isMalay()
      ? "Menunggu Pengesahan Penutupan Bank Account"
      : "Pending Confirmation of Closure of Bank Account"
  }

  get initiateBankAccountClosureLabel(): string {
    if (this.isAllBankAccountClosureSigned) {
      return this.language.isMalay() ? "Papar" : "View"
    }

    if (this.bankAccountClosureApplications.value.length > 0) {
      return this.language.isMalay() ? "Kemas Kini" : "Edit"
    }

    return this.language.isMalay() ? "Tutup Akaun" : "Close Account"
  }

  get isShowResolutionDocument(): boolean {
    return this.selectedDocumentId.value === "striking-off-dcr" || this.selectedDocumentId.value === "striking-off-mcr"
  }

  get isPendingBankAccountClosures(): boolean {
    if (this.strikingOffPreparation.value.hasClosedAllBankAccounts) {
      return false
    }

    if (this.companyBanks.value.length === 0) {
      return true
    }

    return this.companyBanks.value.some((bank) => {
      if (StringUtil.isNullOrEmpty(bank.id)) {
        return true
      }

      const hasCompletedClosure = this.bankAccountClosureApplications.value.some((closure) => {
        const companyBankId = closure.companyBankId || closure.companyBank?.id

        return companyBankId === bank.id && closure.status === StatusConstants.COMPLETED
      })

      return !hasCompletedClosure
    })
  }

  get isAllBankAccountClosureSigned(): boolean {
    return this.bankAccountClosureApplications.value
      .map((bac: any) => {
        return new CompanyBankAccountClosure(bac)
      })
      .every((bac: CompanyBankAccountClosure) => {
        return bac.signatureGroups.length > 0
      })
  }

  get canAddAnotherBankAccountClosure(): boolean {
    return this.bankAccountClosureApplications.value.length > 0
  }

  get addAnotherBankAccountClosureLabel(): string {
    return this.language.isMalay() ? "Tambah Lagi" : "Add Another"
  }

  get isManagementAccountRequired(): boolean {
    return (
      !this.strikingOffPreparation.value.hasPreparedManagementAccounts ||
      !this.strikingOffPreparation.value.hasClosedAllBankAccounts ||
      !this.strikingOffPreparation.value.hasClearedAssets ||
      !this.strikingOffPreparation.value.hasClearedLiabilities
    )
  }

  get isShowSupportingChecklistItems(): boolean {
    const status = this.companyStrikingOffResolution.value.status

    return this.hasPaid() && status !== StatusConstants.COMPLETED && status !== StatusConstants.CANCELLED
  }

  get supportingChecklistItems() {
    const hasClosedBankAccounts = !this.isPendingBankAccountClosures
    const hasManagementAccount = this.companyStrikingOffResolution.value.hasUploadedManagementAccount

    const ongoingClosures = this.bankAccountClosureApplications.value.filter((closure) => {
      return closure.status !== StatusConstants.COMPLETED
    })

    let bankActionLabel = ""

    if (!hasClosedBankAccounts) {
      bankActionLabel = this.language.isMalay() ? "Tutup Akaun" : "Close Account"

      if (ongoingClosures.length > 0) {
        const areAllSigned = ongoingClosures.every((closure) => {
          return closure.signatureGroups.length > 0
        })

        if (areAllSigned) {
          bankActionLabel = this.language.isMalay() ? "Papar" : "View"
        } else {
          bankActionLabel = this.language.isMalay() ? "Kemas Kini" : "Edit"
        }
      }
    }

    let managementAccountStatus = ""

    if (
      this.companyStrikingOffResolution.value.canUploadManagementAccount &&
      this.isManagementAccountRequired &&
      !hasManagementAccount
    ) {
      managementAccountStatus = "Upload document"
    }

    return [
      {
        id: "striking-off-bank-closure",
        title: this.language.isMalay() ? "Penutupan Akaun Bank" : "Bank Account Closure",
        description: "Review the closure of the company’s bank accounts.",
        statusLabel: "",
        actionLabel: bankActionLabel,
        isComplete: hasClosedBankAccounts,
      },
      {
        id: "striking-off-management-account",
        title: this.managementAccountLabel,
        description: "Prepare or upload the company’s latest management accounts.",
        statusLabel: managementAccountStatus,
        actionLabel: "",
        isComplete: hasManagementAccount,
      },
    ]
  }

  get managementAccountLabel(): string {
    return this.language.isMalay() ? "Penyediaan Akaun Pengurusan" : "Preparation of Management Account"
  }

  get managementAccountButtonLabel(): string {
    return this.language.isMalay() ? "Sediakan" : "Prepare"
  }

  get uploadManagementAccountPlaceholder(): string {
    return this.language.isMalay() ? "Muat Naik Akaun Pengurusan" : "Upload Management Account"
  }

  get isShowEnclosuresDocument(): boolean {
    if (!this.hasPaid()) {
      return true
    }

    return this.selectedDocumentId.value === "striking-off-enclosures-checklist"
  }

  get isShowHiddenDocuments(): boolean {
    return (
      this.isShowBankAccountClosure.value ||
      this.isShowManagementAccount.value ||
      this.isShowSupportingLetter.value ||
      this.isShowSection550.value ||
      this.isShowResolutions.value ||
      this.isShowClearanceLetter.value
    )
  }

  get isShowingHiddenDocuments(): boolean {
    return (
      this.isShowingBankAccountClosure.value ||
      this.isShowingManagementAccount.value ||
      this.isShowingSupportingLetter.value ||
      this.isShowingSection550.value ||
      this.isShowingResolutions.value ||
      this.isShowingClearanceLetter.value
    )
  }

  get isShowBankAccountClosureDocument(): boolean {
    return this.isShowBankAccountClosure.value || !this.isShowHiddenDocuments
  }

  get isShowManagementAccountDocument(): boolean {
    return this.isShowManagementAccount.value || !this.isShowHiddenDocuments
  }

  get serviceDocumentProps() {
    const application = this.companyStrikingOffResolution.value as CompanyStrikingOffResolution

    return {
      ...this.createServiceDocumentProps(application.id),
      application,
      hasPaid: this.hasPaid(),
      resolutionDocument: this.resolutionDocumentProps,
      isShowSupportingChecklistItems: this.isShowSupportingChecklistItems,
      isCoveringLetterInformationComplete: this.isCoveringLetterInformationComplete.value,
      isDeclarationInformationComplete: this.isCurrentDeclarationComplete,
      supportingItems: this.supportingChecklistItems,
      financialYearStartDate: this.financialYearStartDate,
      financialYearEndDate: this.financialYearEndDate,
      isUploadingManagementAccount: this.isUploadingManagementAccount.value,
      bankClosureDocuments: this.bankClosureDocuments,
    }
  }

  get serviceWrapperProps() {
    const application = this.companyStrikingOffResolution.value
    const isInPreviewMode = this.viewType.value === ViewMode.New
    const showPasca = this.viewType.value === ViewMode.Existing

    const props = new PropsCompanyServiceWrapper(
      application,
      this.companyId,
      this.target,
      this.slipCaseTitle(),
      this.viewType.value,
      this.hasOngoingApplication.value,
      this.hasPastApplications.value,
      application.id,
      this.currentPage.value,
      this.totalPages.value,
      "DCR",
      false,
      this.hasPaid(),
      this.price.value,
      this.haveAllSigned(),
      this.hasSigned(),
      this.userSignatureDate(),
      this.hasDcr.value,
      this.hasMcr.value,
      this.totalNumberOfDirectors.value,
      this.totalNumberOfShareholders.value,
      false,
      true,
      this.backLabel(),
      this.payLabel(),
      this.hoveredButtonLabel(),
      isInPreviewMode,
      this.isSubmitting.value,
      CompanyStrikingOffResolution,
      useCompanyStrikingOffResolutionStore(),
      false,
      false,
      true
    )

    props.serviceWrapperProps.financialYearStartDate = this.financialYearStartDate
    props.serviceWrapperProps.financialYearEndDate = this.financialYearEndDate
    // props.isSimplifiedPasca = true

    // const pasca = props.propsSimplifiedPasca

    // if (pasca) {
    //   this.configureSimplifiedPascaProps(pasca, application)

    //   pasca.canSelectSignatureType = false
    //   pasca.isElectronicSignature = true
    //   pasca.isPhysicalSignature = false
    //   pasca.isProceedLoading = pasca.isProceedLoading || this.isSettingToReady.value

    //   pasca.canAutoComplete =
    //     application.status === StatusConstants.CONFIRMED &&
    //     application.hasCompletedMySignatures(
    //       this.currentUser.value.id,
    //       this.currentUser.value.email,
    //       this.directors.value,
    //       this.shareholders.value
    //     )

    //   if (application.status === StatusConstants.PAID) {
    //     pasca.isAffirmationComplete = this.canSubmitApplication
    //   }
    // }

    return props
  }
  get resolutionDocumentProps() {
    let props = new PropsResolutionDocument<CompanyStrikingOffResolution>(
      this.companyId,
      this.companyStrikingOffResolution.value.id,
      null,
      this.showWatermark(),
      this.watermarkText(),
      this.isInPreviewMode.value,
      false
    )

    props.isShowTag = this.hasPaid()

    return props
  }

  get financialYearEndDate(): string {
    let dayjs = useDayjs()
    let applicationDate = dayjs(this.companyStrikingOffResolution.value.createdAt ?? "").endOf("day")
    let endOfMonth = dayjs(this.companyStrikingOffResolution.value.createdAt ?? "").endOf("month")

    if (applicationDate.isSame(endOfMonth)) {
      return endOfMonth.format("YYYY-MM-DD")
    }

    let endDate = endOfMonth.subtract(1, "month").endOf("month")

    return endDate.format("YYYY-MM-DD")
  }

  get financialYearStartDate(): string {
    let dayjs = useDayjs()

    let endDate = this.financialYearEndDate
    let oneYearAgo = dayjs(endDate).subtract(1, "year").add(1, "day")

    let incorporatedAt = dayjs(this.company.value.incorporatedAt).startOf("day")

    if (oneYearAgo.isBefore(incorporatedAt)) {
      return incorporatedAt.format("YYYY-MM-DD")
    }

    return oneYearAgo.format("YYYY-MM-DD")
  }

  get checklistLabel(): string {
    return this.language.isMalay() ? "Senarai Perkara" : "Checklist"
  }

  get supportingLetterLabel(): string {
    return this.language.isMalay() ? "Surat Sokongan" : "Supporting Letter"
  }
}
