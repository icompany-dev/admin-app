import { CompanyConstants } from "~/scripts/constants/Company"
import { DocumentTargets } from "~/scripts/constants/DocumentTargets"
import { Error } from "~/scripts/library/Error"
import { Filter } from "~/scripts/library/Filter"
import { Toast } from "~/scripts/library/Toast"
import { UploadedDocumentChecker } from "~/scripts/library/UploadedDocumentChecker"
import { Company } from "~/scripts/models/Company"
import { CompanyAnnualReturnRequest } from "~/scripts/models/CompanyAnnualReturnRequest"
import { CompanySubscription } from "~/scripts/models/CompanySubscription"
import { Director } from "~/scripts/models/Director"
import { ServicePricing } from "~/scripts/models/ServicePricing"
import { Shareholder } from "~/scripts/models/Shareholder"
import { User } from "~/scripts/models/User"
import { PropsApplication } from "~/scripts/props/PropsApplication"
import { PropsAttachedNotes } from "~/scripts/props/PropsAttachedNotes"
import { PropsCompanyDocument } from "~/scripts/props/PropsCompanyDocument"
import { PropsFinancialStatementSubmissions } from "~/scripts/props/PropsFinancialStatementSubmissions"
import { PropsManageCompanySubscription } from "~/scripts/props/PropsManageCompanySubscription"
import { PropsSendEmail } from "~/scripts/props/PropsSendEmail"
import { PropsSendPaymentNotice } from "~/scripts/props/PropsSendPaymentNotice"
import { PropsServiceWrapper } from "~/scripts/props/PropsServiceWrapper"
import type { CompanyDocument } from "~/scripts/types/CompanyDocument"
import { UserContactCard } from "~/scripts/types/UserContactCard"
import { DirectorResignation } from "~/scripts/types/application-completed-notices/DirectorResignation"
import { PdfPaperUtil } from "~/scripts/utils/PdfPaper"
import { StringUtil } from "~/scripts/utils/String"

export class SelectedSdnBhdController {
  companyId: Ref<string> = ref<string>("")
  company: Ref<Company> = ref<Company>(new Company())

  companyDirectors: Ref<Director[]> = ref<Director[]>([])
  directorEmails: Ref<string[]> = ref<string[]>([])
  companyShareholders: Ref<Shareholder[]> = ref<Shareholder[]>([])
  shareholderEmails: Ref<string[]> = ref<string[]>([])

  emitEvents: any | null = null

  language = useLanguage()

  eventManager = useEventManagerStore()

  isShowOptions: Ref<boolean> = ref<boolean>(false)
  isShowEmailOptions: Ref<boolean> = ref<boolean>(false)
  isShowDocumentOptions: Ref<boolean> = ref<boolean>(false)

  isLoading: Ref<boolean> = ref<boolean>(false)
  isUpdatingDetails: Ref<boolean> = ref<boolean>(false)
  isShowApplicationDocuments: Ref<boolean> = ref<boolean>(false)

  isOverview: Ref<boolean> = ref<boolean>(true)
  isDocuments: Ref<boolean> = ref<boolean>(false)
  isAnnualReturn: Ref<boolean> = ref<boolean>(false)
  isFinancialStatement: Ref<boolean> = ref<boolean>(false)
  isRolesAndAccess: Ref<boolean> = ref<boolean>(false)
  isTransactions: Ref<boolean> = ref<boolean>(false)

  selectedApplicationName: Ref<string> = ref<string>("")
  selectedApplicationId: Ref<string> = ref<string>("")
  selectedPaymentOrderId: Ref<string> = ref<string>("")
  selectedService: Ref<string> = ref<string>(CompanyConstants.TARGET_AMENDMENT_NAME)
  selectedDocumentTarget: Ref<string> = ref<string>(DocumentTargets.TARGET_AMENDMENT_NAME_RESOLUTIONS)

  documentRef: any | null = null
  isDownloading: Ref<boolean> = ref<boolean>(false)

  spineRef: any | null = null
  generateAuditExemptionCertificateRef: any | null = null
  generateResignationAndAppointmentOfCosecRef: any | null = null
  sendPaymentNoticeRef: any | null = null
  section236ThreeRef: any | null = null
  letterCosecResignRef: any | null = null
  appointCosecRef: any | null = null
  sendEmailRef: any | null = null
  manageSubscriptionRef: any | null = null

  isPrintingSpine: Ref<boolean> = ref<boolean>(false)

  isNotifyingRegularise: Ref<boolean> = ref<boolean>(false)
  isSettingToStrikedOff: Ref<boolean> = ref<boolean>(false)
  isSettingToSwitchedOut: Ref<boolean> = ref<boolean>(false)

  isAnnualReturnPaid: Ref<boolean> = ref<boolean>(false)
  annualReturnYear: Ref<string> = ref<string>("")

  uploadedDocumentChecker = ref<UploadedDocumentChecker>(new UploadedDocumentChecker(""))

  applicationRefs: any[] = []

  isSendingTaxAgentDetails: Ref<boolean> = ref<boolean>(false)
  isSendingStrikingOffEmail: Ref<boolean> = ref<boolean>(false)
  isSendingSubscriptionEmail: Ref<boolean> = ref<boolean>(false)
  isSendingSubscriptionEmailBm: Ref<boolean> = ref<boolean>(false)
  isSendingResignationEmail: Ref<boolean> = ref<boolean>(false)

  servicePricingForPage: Ref<ServicePricing> = ref<ServicePricing>(new ServicePricing())
  searchTextForServicePricingPage: Ref<string> = ref<string>("")

  emailRecipients: Ref<string[]> = ref<string[]>([])
  noticeDetailForDirectorResign: Ref<DirectorResignation> = ref<DirectorResignation>(new DirectorResignation())

  constructor(companyId: string, emitEvents: any) {
    this.emitEvents = emitEvents

    this.setCompanyId(companyId)
  }

  async setCompanyId(companyId: string): Promise<void> {
    if (this.companyId.value === companyId) {
      return
    }

    this.companyId.value = companyId
    await Promise.all([this.fetchCompany(), this.fetchDirectors(), this.fetchShareholders()])
  }

  setDocumentRef(documentRef: any): void {
    this.documentRef = documentRef
  }

  setSpineRef(spineRef: any): void {
    this.spineRef = spineRef
  }

  setGenerateAuditExemptionCertificateRef(val: any): void {
    this.generateAuditExemptionCertificateRef = val
  }

  setGenerateResignationAndAppointmentOfCosecRef(val: any): void {
    this.generateResignationAndAppointmentOfCosecRef = val
  }

  setApplicationRefs(index: number, ref: any): void {
    this.applicationRefs[index] = ref
  }

  setSendPaymentNoticeRef(sendPaymentNoticeRef: any): void {
    this.sendPaymentNoticeRef = sendPaymentNoticeRef
  }

  setSection236ThreeRef(section236ThreeRef: any): void {
    this.section236ThreeRef = section236ThreeRef
  }

  setLetterCosecResignRef(letterCosecResignRef: any): void {
    this.letterCosecResignRef = letterCosecResignRef
  }

  setAppointCosecRef(appointCosecRef: any): void {
    this.appointCosecRef = appointCosecRef
  }

  setSendEmailRef(sendEmailRef: any): void {
    this.sendEmailRef = sendEmailRef
  }

  setManageSubscriptionRef(manageSubscriptionRef: any): void {
    this.manageSubscriptionRef = manageSubscriptionRef
  }

  async fetchCompany(): Promise<void> {
    if (this.isLoading.value) {
      return
    }

    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      this.company.value = new Company()
      return
    }

    try {
      this.isLoading.value = true

      let repository = useCompanyStore()
      let response = await repository.fetch(this.companyId.value)

      if (repository.error !== null) {
        throw repository.error
      }

      this.company.value = new Company(response)

      this.uploadedDocumentChecker.value = new UploadedDocumentChecker(this.companyId.value)
      await this.uploadedDocumentChecker.value.fetchDocuments()

      if (!this.hasSubmittedForYear) {
        await this.fetchAnnualReturn()
      } else {
        this.isAnnualReturnPaid.value = true
      }
    } catch (e) {
      this.company.value = new Company()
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

  async fetchDirectors(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

    try {
      let repository = useDirectorStore()
      let response = await repository.fetchAllForCompany(this.companyId.value)

      this.companyDirectors.value = response.map((d: Director) => {
        return new Director(d)
      })
      this.directorEmails.value = response.map((d: Director) => {
        return d.email
      })

      let promises = this.companyDirectors.value.map((d: Director) => {
        return d.getRegisteredUser(useUserStore()).then((r) => {
          d.user = new User(r)
        })
      })

      await Promise.all(promises)
    } catch (e) {
      //
    }
  }

  async fetchShareholders(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

    try {
      let repository = useShareholderStore()
      let response = await repository.fetchAllForCompany(this.companyId.value)

      this.companyShareholders.value = response.map((d: Shareholder) => {
        return new Shareholder(d)
      })
      this.shareholderEmails.value = response.map((d: Shareholder) => {
        return d.email
      })

      let promises = this.companyShareholders.value.map((d: Shareholder) => {
        return d.getRegisteredUser(useUserStore()).then((r) => {
          d.user = new User(r)
        })
      })

      await Promise.all(promises)
    } catch (e) {
      //
    }
  }

  async fetchAnnualReturn(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

    let repository = useCompanyAnnualReturnRequestStore()
    let filter = new Filter()
    filter.companyId = this.companyId.value
    filter.take = 5
    filter.sortOrder = "desc"
    filter.orderBy = "year"
    let response = await repository.fetchAll(filter)

    if (response.totalRecords <= 0) {
      this.isAnnualReturnPaid.value = false
      return
    }

    let requestsForYear = response.data
      .map((d: any) => {
        return new CompanyAnnualReturnRequest(d)
      })
      .filter((d: CompanyAnnualReturnRequest) => {
        return d.year === this.yearToLodge
      })

    if (requestsForYear.length <= 0) {
      this.isAnnualReturnPaid.value = false
      return
    }

    let paidForYear = requestsForYear.find((d: CompanyAnnualReturnRequest) => {
      return !StringUtil.isNullOrEmpty(d.paidAt)
    })

    if (!paidForYear) {
      this.isAnnualReturnPaid.value = false
      return
    }

    this.isAnnualReturnPaid.value = true
  }

  onOverviewClicked(): void {
    this.isOverview.value = true
    this.isDocuments.value = false
    this.isAnnualReturn.value = false
    this.isFinancialStatement.value = false
    this.isRolesAndAccess.value = false
    this.isTransactions.value = false

    this.servicePricingForPage.value = new ServicePricing()
    this.searchTextForServicePricingPage.value = ""
  }

  onDocumentsClicked(): void {
    this.isOverview.value = false
    this.isDocuments.value = true
    this.isAnnualReturn.value = false
    this.isFinancialStatement.value = false
    this.isRolesAndAccess.value = false
    this.isTransactions.value = false

    this.servicePricingForPage.value = new ServicePricing()
    this.searchTextForServicePricingPage.value = ""
  }

  async onAnnualReturnClicked(): Promise<void> {
    this.isOverview.value = false
    this.isDocuments.value = false
    this.isAnnualReturn.value = true
    this.isFinancialStatement.value = false
    this.isRolesAndAccess.value = false
    this.isTransactions.value = false

    // Fetch service pricing
    try {
      let repository = useServicePricingStore()
      let response = await repository.fetchDefault(CompanyConstants.TARGET_LODGE_ANNUAL_RETURN)

      if (response) {
        this.servicePricingForPage.value = new ServicePricing(response)
      } else {
        this.servicePricingForPage.value = new ServicePricing()
      }
    } catch (e) {
      this.servicePricingForPage.value = new ServicePricing()
    }
    this.searchTextForServicePricingPage.value = "annual return"
  }

  onFinancialStatementClicked(): void {
    this.isOverview.value = false
    this.isDocuments.value = false
    this.isAnnualReturn.value = false
    this.isFinancialStatement.value = true
    this.isRolesAndAccess.value = false
    this.isTransactions.value = false

    this.searchTextForServicePricingPage.value = "financial statement"
    this.servicePricingForPage.value = new ServicePricing()
  }

  onRolesAndAccessesClicked(): void {
    this.isOverview.value = false
    this.isDocuments.value = false
    this.isAnnualReturn.value = false
    this.isFinancialStatement.value = false
    this.isRolesAndAccess.value = true
    this.isTransactions.value = false

    this.servicePricingForPage.value = new ServicePricing()
    this.searchTextForServicePricingPage.value = ""
  }

  onTransactionsClicked(): void {
    this.isOverview.value = false
    this.isDocuments.value = false
    this.isAnnualReturn.value = false
    this.isFinancialStatement.value = false
    this.isRolesAndAccess.value = false
    this.isTransactions.value = true

    this.servicePricingForPage.value = new ServicePricing()
    this.searchTextForServicePricingPage.value = ""
  }

  onOptionsClicked(): void {
    this.isShowOptions.value = !this.isShowOptions.value
    this.isShowEmailOptions.value = false
    this.isShowDocumentOptions.value = false
  }

  onEmailOptionsClicked(): void {
    this.isShowOptions.value = false
    this.isShowEmailOptions.value = !this.isShowEmailOptions.value
    this.isShowDocumentOptions.value = false
  }

  onDocumentOptionsClicked(): void {
    this.isShowOptions.value = false
    this.isShowEmailOptions.value = false
    this.isShowDocumentOptions.value = !this.isShowDocumentOptions.value
  }

  onEditClicked(): void {
    //
  }

  async onStrikeOffClicked(): Promise<void> {
    if (this.isSettingToStrikedOff.value) {
      return
    }

    try {
      this.isSettingToStrikedOff.value = true
      let repository = useCompanyStore()

      let response = await repository.setToStrikedOff(this.companyId.value)

      if (!response) {
        throw repository.error
      }

      let toastTitle = this.language.isMalay()
        ? "Data Sdn Bhd telah berjaya dikemaskini."
        : "You have marked this Sdn Bhd as Striked Off."
      let toastMessage = this.language.isMalay()
        ? "Data ini akan disimpan selama 7 tahun sebelum dilupus."
        : "The data will be retained for the next 7 years."
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()

      let router = useRouter()
      router.push("/sdnbhds/all")
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isSettingToStrikedOff.value = false
    }
  }

  async onSwitchOutClicked(): Promise<void> {
    if (this.isSettingToSwitchedOut.value) {
      return
    }

    try {
      this.isSettingToSwitchedOut.value = true
      let repository = useCompanyStore()

      let response = await repository.setToSwitchedOut(this.companyId.value)

      if (!response) {
        throw repository.error
      }

      let toastTitle = this.language.isMalay()
        ? "Data Sdn Bhd telah berjaya dikemaskini."
        : "You have marked this Sdn Bhd as Switched Out."
      let toastMessage = this.language.isMalay()
        ? "Data ini akan disimpan selama 7 tahun sebelum dilupus."
        : "The data will be retained for the next 7 years."
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()

      let router = useRouter()
      router.push("/sdnbhds/all")
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isSettingToSwitchedOut.value = false
    }
  }

  onOpenGenerateAuditExemptionCertificate(): void {
    if (!this.generateAuditExemptionCertificateRef) {
      return
    }

    this.generateAuditExemptionCertificateRef.show()
  }

  onOpenGenerateResignationAndAppointmentOfCosec(): void {
    if (!this.generateResignationAndAppointmentOfCosecRef) {
      return
    }

    this.generateResignationAndAppointmentOfCosecRef.show()
  }

  onApplicationClicked(selectedService: string): void {
    this.selectedService.value = selectedService
    this.isShowApplicationDocuments.value = true
  }

  onApplicationIdUpdated(id: string): void {
    this.selectedApplicationId.value = id
  }

  onPaymentOrderIdUpdated(id: string): void {
    this.selectedPaymentOrderId.value = id
  }

  onDocumentTargetSelected(target: string, applicationName: string): void {
    this.selectedDocumentTarget.value = target

    this.selectedApplicationName.value = applicationName
  }

  async onDownloadClicked(): Promise<void> {
    if (this.isDownloading.value || !this.documentRef) {
      return
    }

    try {
      this.isDownloading.value = true

      await this.documentRef.onDownloadClicked()
    } catch (e) {
      console.error(e)
    } finally {
      this.isDownloading.value = false
    }
  }

  onPanelShow(index: number): void {
    this.applicationRefs.forEach((ref: any, i: number) => {
      if (i === index) {
        return
      }

      ref.collapse()
    })
  }

  async onPrintSpineClicked(): Promise<void> {
    if (this.isPrintingSpine.value || !this.spineRef) {
      return
    }

    try {
      this.isPrintingSpine.value = true
      let pages = await this.spineRef.getPdfPages()

      const printWindow = window.open("", "_blank")
      if (printWindow) {
        printWindow.document.write("Please wait, generating Spince for printing...")
      } else {
        throw "Fail to open new window"
      }

      if (pages.length <= 0) {
        printWindow.close()
        return
      }

      const blob = await PdfPaperUtil.getPdfBlob(pages, 20, "Sdn Bhd Spine.pdf", "a4", "landscape")
      const blobURL = URL.createObjectURL(blob)

      await nextTick()
      printWindow.location.href = blobURL

      setTimeout(() => {
        printWindow.print()
      }, 500)
    } catch (e) {
      console.error(e)
    } finally {
      this.isPrintingSpine.value = false
    }
  }

  async notifyDocumentRegularised(): Promise<void> {
    if (this.isNotifyingRegularise.value) {
      return
    }

    try {
      this.isNotifyingRegularise.value = true
      let repository = useCompanyStore()
      await repository.notifyRegularise(this.companyId.value)
    } catch (e) {
      //
    } finally {
      this.isNotifyingRegularise.value = false
    }
  }

  onIsAnnualReturnPaidUpdated(isAnnualReturnPaid: boolean): void {
    this.isAnnualReturnPaid.value = isAnnualReturnPaid
  }

  onAnnualReturnYearLodge(yearToLodge: string): void {
    this.annualReturnYear.value = yearToLodge
  }

  onAskPaymentClicked(): void {
    this.isShowOptions.value = false

    if (this.sendPaymentNoticeRef) {
      this.sendPaymentNoticeRef.show()
    }
  }

  onGenerateSection236Clicked(): void {
    this.isShowOptions.value = false
    if (this.section236ThreeRef) {
      this.section236ThreeRef.show()
    }
  }

  onGenerateLetterCosecResignClicked(): void {
    this.isShowOptions.value = false
    if (this.letterCosecResignRef) {
      this.letterCosecResignRef.show()
    }
  }

  onGenerateAppointCosecClicked(): void {
    this.isShowOptions.value = false
    if (this.appointCosecRef) {
      this.appointCosecRef.show()
    }
  }

  onSendEmailClicked(): void {
    this.isShowOptions.value = false
    if (this.sendEmailRef) {
      this.sendEmailRef.show()
    }
  }

  onEmailTriggered(): void {
    if (!this.eventManager.isSendingEmail || !this.eventManager.propsSendEmail) {
      return
    }

    if (!this.sendEmailRef) {
      return
    }

    this.sendEmailRef.show()
  }

  onSendTaxAgentNotice(): void {
    this.isSendingTaxAgentDetails.value = true

    if (!this.sendEmailRef) {
      return
    }

    this.sendEmailRef.show()
  }

  onSendStrikingOff(): void {
    this.isSendingStrikingOffEmail.value = true

    if (!this.sendEmailRef) {
      return
    }

    this.sendEmailRef.show()
  }

  onSendSubscriptionEmail(): void {
    this.isSendingSubscriptionEmail.value = true

    if (!this.sendEmailRef) {
      return
    }

    this.sendEmailRef.show()
  }

  onSendSubscriptionEmailBm(): void {
    this.isSendingSubscriptionEmailBm.value = true

    if (!this.sendEmailRef) {
      return
    }

    this.sendEmailRef.show()
  }

  onSendResignationEmail(directorResignation: DirectorResignation): void {
    this.isSendingResignationEmail.value = true

    this.emailRecipients.value = [directorResignation.directorEmail]
    this.noticeDetailForDirectorResign.value = new DirectorResignation()
    this.noticeDetailForDirectorResign.value.directorName = directorResignation.directorName
    this.noticeDetailForDirectorResign.value.directorEmail = directorResignation.directorEmail
    this.noticeDetailForDirectorResign.value.effectiveDate = directorResignation.effectiveDate

    if (!this.sendEmailRef) {
      return
    }

    this.sendEmailRef.show()
  }

  onEmailClosed(): void {
    this.isSendingTaxAgentDetails.value = false
    this.isSendingStrikingOffEmail.value = false
    this.isSendingSubscriptionEmail.value = false
    this.isSendingSubscriptionEmailBm.value = false
    this.isSendingResignationEmail.value = false
    this.emailRecipients.value = []
  }

  onManageSubscriptionClicked(): void {
    if (!this.manageSubscriptionRef) {
      return
    }

    this.manageSubscriptionRef.show()
  }

  onSubscriptionUpdated(subscription: CompanySubscription): void {
    this.company.value.subscription = new CompanySubscription(subscription)
  }

  onSendEmailWithRecipient(recipients: string[]): void {
    this.emailRecipients.value = recipients

    if (this.sendEmailRef) {
      this.sendEmailRef.show()
    }
  }

  get companyName(): string {
    let companyName = this.company.value.getFullName()
    companyName = companyName.replace("SDN BHD", "SDN. BHD.")
    return companyName
  }

  get companyDashboardUrl(): string {
    return `https://cosec.icompany.my/sdnbhd/${this.companyId.value}`
  }

  get hasCompanyLogo(): boolean {
    return this.company.value.companyLogo !== null && !StringUtil.isNullOrEmpty(this.company.value.companyLogo.url)
  }

  get companyLogo(): string {
    if (!this.company.value.companyLogo || StringUtil.isNullOrEmpty(this.company.value.companyLogo.url)) {
      return "/img/logo/default-logo.png"
    }

    return this.company.value.companyLogo.url
  }

  get more(): string {
    return this.language.isMalay() ? "Lagi" : "More"
  }

  get printSpine(): string {
    return this.language.isMalay() ? "Folder Spine" : " Folder Spine"
  }

  get notifyRegularise(): string {
    return this.language.isMalay() ? "Notify Regularise" : " Notify Regularise"
  }

  get edit(): string {
    return this.language.isMalay() ? "Kemas Kini" : "Edit"
  }

  get strikeOff(): string {
    return this.language.isMalay() ? "Striked Off" : "Striked Off"
  }

  get switchOut(): string {
    return this.language.isMalay() ? "Switched Out" : "Switched Out"
  }

  get auditExemption(): string {
    return this.language.isMalay() ? "Switched Out" : "Switched Out"
  }

  get paymentOrder(): string {
    return this.language.isMalay() ? "+ Payment Order" : "+ Payment Order"
  }

  get overview(): string {
    return this.language.isMalay() ? "Overview" : "Overview"
  }

  get business(): string {
    return this.language.isMalay() ? "Perniagaan" : "Business"
  }

  get directors(): string {
    return this.language.isMalay() ? "Pengarah" : "Directors"
  }

  get documents(): string {
    return this.language.isMalay() ? "Dokumen" : "Documents"
  }

  get annualReturn(): string {
    return this.language.isMalay() ? `Penyata Tahunan` : `Annual Return`
  }

  get financialStatement(): string {
    return this.language.isMalay() ? "Penyata Kewangan" : "Financial Statement"
  }

  get rolesAndAccesses(): string {
    return this.language.isMalay() ? "Peranan & Akses" : "Roles & Access"
  }

  get payments(): string {
    return this.language.isMalay() ? "Bayaran Dibuat" : "Payments Made"
  }

  get shareholders(): string {
    return this.language.isMalay() ? "Pemegang Saham" : "Shareholders"
  }

  get accounting(): string {
    return this.language.isMalay() ? "Perakaunan" : "Accounting"
  }

  get applicationProps(): PropsApplication {
    return new PropsApplication(this.companyId.value)
  }

  get serviceWrapperProps(): PropsServiceWrapper {
    let props = new PropsServiceWrapper(
      this.companyId.value,
      this.selectedService.value,
      this.selectedApplicationId.value,
      false,
      false
    )

    return props
  }

  get showDocument(): boolean {
    return (
      !StringUtil.isNullOrEmpty(this.selectedDocumentTarget.value) && !this.isOverview.value && !this.isDocuments.value
    )
  }

  get loaderLabel(): string {
    return this.language.isMalay() ? "Sedang Memaut" : "Retrieving the"
  }

  get loaderSublabel(): string {
    return this.language.isMalay() ? "Butiran Sdn Bhd" : "Sdn Bhd Details"
  }

  get companyDocumentProps(): PropsCompanyDocument {
    return new PropsCompanyDocument(this.companyId.value, new Filter())
  }

  get isSwitchedCompany(): boolean {
    let dayjs = useDayjs()
    let incorpDate = dayjs(this.company.value.incorporatedAt).startOf("day")
    let createdAt = dayjs(this.company.value.createdAt).startOf("day")
    let diff = createdAt.diff(incorpDate, "month")
    // We let one month to create the company
    // But this would be problematic for the companies who are already with us before the system
    if (diff > 1) {
      return true
    }

    return !StringUtil.isNullOrEmpty(this.company.value.applicationSwitchId)
  }

  get switchedLabel(): string {
    return this.language.isMalay() ? "Tukar ke iCompany" : "Switched to iCompany"
  }

  get switchToolTip(): string {
    if (!this.isSwitchedCompany) {
      return ""
    }

    let time = useLocalTime()
    let dateOfSwitch = time.formatDateOnlyShort(this.company.value.createdAt ?? "")

    return this.language.isMalay() ? `Tukar pada ${dateOfSwitch}` : `Switched on ${dateOfSwitch}`
  }

  get incorporationDateLabel(): string {
    return this.language.isMalay() ? "Tarikh Diperbadankan" : "Date of Incorporation"
  }

  get incorporationDate(): string {
    if (!this.company.value) {
      return ""
    }

    let time = useLocalTime()

    return time.formatDateOnlyFull(this.company.value.incorporatedAt ?? "")
  }

  get yearToLodge(): string {
    let dayjs = useDayjs()

    // if (this.hasSubmittedForYear) {
    //   return dayjs().add(1, "year").format("YYYY")
    // }

    let incorporatedAt = dayjs(this.company.value.incorporatedAt)

    if (dayjs().year() === incorporatedAt.year()) {
      return dayjs().add(1, "year").format("YYYY")
    }

    return dayjs().format("YYYY")
  }

  get currentYearAnnualReturnDate(): string {
    let dayjs = useDayjs()

    let currentYear = dayjs().year()
    let incorporatedAt = dayjs(this.company.value.incorporatedAt)

    let annualReturnDate = dayjs(this.company.value.incorporatedAt).year(currentYear)
    return annualReturnDate.format("YYYY-MM-DD")
  }

  get isSubmittingForYear(): boolean {
    let dayjs = useDayjs()
    return this.yearToLodge === dayjs().format("YYYY")
  }

  get hasSubmittedForYear(): boolean {
    let dayjs = useDayjs()
    if (this.yearToLodge !== dayjs().format("YYYY")) {
      return true //
    }

    return this.uploadedDocumentChecker.value.isDocumentUploaded(
      DocumentTargets.TARGET_LODGE_ANNUAL_RETURN,
      this.currentYearAnnualReturnDate
    )
  }

  get latestSection68(): CompanyDocument | null {
    return this.uploadedDocumentChecker.value.latestDocument(
      DocumentTargets.TARGET_LODGE_ANNUAL_RETURN,
      this.currentYearAnnualReturnDate
    )
  }

  get isShowWarningForAnnualReturn(): boolean {
    if (this.hasSubmittedForYear || !this.isSubmittingForYear) {
      return false
    }

    return !this.isAnnualReturnPaid.value
  }

  get isShowPaymentReceived(): boolean {
    if (this.hasSubmittedForYear || !this.isSubmittingForYear) {
      return false
    }

    return this.isAnnualReturnPaid.value && !this.hasSubmittedForYear
  }

  get financialStatementSubmissionsProp(): PropsFinancialStatementSubmissions {
    return new PropsFinancialStatementSubmissions(
      this.company.value.id,
      this.company.value,
      this.company.value.name,
      this.company.value.incorporatedAt,
      null,
      false,
      false,
      this.directorEmails.value
    )
  }

  get sendPaymentNoticeProps(): PropsSendPaymentNotice {
    let props = new PropsSendPaymentNotice(
      "Company",
      this.company.value.id,
      this.company.value.getFullName(),
      "company",
      this.company.value.id,
      this.company.value.billingInfo(),
      this.company.value.deliveryInfo()
    )

    if (StringUtil.isNullOrEmpty(this.company.value.billingInfo().addressLine1)) {
      props.billingInfo.addressLine1 = "-"
      props.billingInfo.addressPostcode = "-"
      props.billingInfo.addressState = "-"
      props.billingInfo.addressCountry = "-"
    }

    if (StringUtil.isNullOrEmpty(this.company.value.deliveryInfo().addressLine1)) {
      props.deliveryInfo.addressLine1 = "-"
      props.deliveryInfo.addressPostcode = "-"
      props.deliveryInfo.addressState = "-"
      props.deliveryInfo.addressCountry = "-"
    }

    props.emailRecipients = this.directorEmails.value
    props.selectedServicePricings = [this.servicePricingForPage.value]
    props.servicePricingFilter = this.searchTextForServicePricingPage.value

    return props
  }

  get subscriptionExpiryDate(): string {
    if (this.subscriptionStatus === "active") {
      return `Due ${this.company.value.subscriptionExpiryDate()}`
    }

    return `${StringUtil.capitalize(this.subscriptionStatus)} on ${this.company.value.subscriptionExpiryDate()}`
  }

  get subscriptionStatus(): string {
    return this.company.value.subscriptionStatus()
  }

  get sendEmailProps(): PropsSendEmail {
    let props = new PropsSendEmail([], "", "", [])
    props.recipients = this.emailRecipients.value

    if (this.eventManager.isSendingEmail && this.eventManager.propsSendEmail) {
      props = this.eventManager.propsSendEmail
    }

    if (this.isSendingTaxAgentDetails.value) {
      props.recipients = this.directorEmails.value
      props.subject = this.taxAgentEmailTitle
      props.content = this.taxAgentEmailContent
    }

    if (this.isSendingStrikingOffEmail.value) {
      props.recipients = this.directorEmails.value
      props.subject = this.strikingOffTitle
      props.content = this.strikingOffEmailContent
    }

    if (this.isSendingSubscriptionEmail.value) {
      props.recipients = this.directorEmails.value
      props.subject = this.subscriptionPaymentTitle
      props.content = this.subscriptionPaymentContent
    }

    if (this.isSendingSubscriptionEmailBm.value) {
      props.recipients = this.directorEmails.value
      props.subject = this.subscriptionPaymentBmTitle
      props.content = this.subscriptionPaymentBmContent
    }

    if (this.isSendingResignationEmail.value) {
      props.subject = this.resignationCompletedTitle
      props.content = this.resignationCompletedContent
    }

    props.directorEmails = this.directorEmails.value
    props.shareholderEmails = this.shareholderEmails.value

    return props
  }

  get taxAgentEmailContent(): string {
    let paragraphs = [
      `<p>Hello ${this.directorEmails.value.length <= 1 ? "Director" : "Directors"},</p>`,
      `<p></p>`,
      `<p>We have just received this from HASIL and thought it may warrant your attention.</p>`,
      `<p>We note that there is no Directors’ Circular Resolution (DCR) for the Appointment of the Tax Agent on record. While this appears to be a procedural irregularity, it may be regularised by clicking <a href="https://cosec.icompany.my/sdnbhd/${this.companyId.value}/compliance/appointment-of-tax-agent">here</a>.</p>`,
      `<p>We are bringing this to your attention for your information and consideration.</p>`,
      `<p></p>`,
      `<p>Thank you.</p>`,
      "<p></p>",
      `<p>Best Wishes<br><b>iCompany Systems</b></p>`,
      `<p>------------------------------------------------</p>`,
    ]
    return paragraphs.join("")
  }

  get taxAgentEmailTitle(): string {
    return "[FORWARDING] - TAJUK : TAWARAN PELANTIKAN DAN PEMBERIAN KUASA MEMFAIL SECARA ELEKTRONIK KEPADA EJEN CUKAI"
  }

  get strikingOffEmailContent(): string {
    let paragraphs = [
      `<p>Dear ${this.directorEmails.value.length <= 1 ? "Director" : "Directors"},</p>`,
      "<p></p>",
      `<p>Please be informed that the application for Striking Off for:</p>`,
      `<p><b>${this.companyName} ${this.company.value.registrationNumberNew} (${this.company.value.registrationNumberOld})</b> is submitted and accepted by SSM and is pending approval. SSM will notify you directly via email on the progress and outcome of your application in due course. The process typically takes approximately three (3) months, subject to SSM’s processing time, gazette notice and/or if there is any objection from any third party.</p>`,
      `<p></p>`,
      `<p style="font-size: 11px; font-weight: bold;">Important Reminder</p>`,
      `<ul>`,
      `<li style='font-size: 11px;'>The submission of this application does not automatically constitute the dissolution of the Company.</li>`,
      `<li style='font-size: 11px;'>Please ensure that all outstanding liabilities, statutory obligations and tax matters are separately addressed.</li>`,
      `<li style='font-size: 11px;'>Striking off does not automatically extinguish existing liabilities or responsibilities</li>`,
      `</ul>`,
      `<p></p>`,
      `<p>Thank You.</p>`,
    ]

    return paragraphs.join("")
  }

  get strikingOffTitle(): string {
    return `[STRIKING OFF} - APPLICATION SUBMITTED AND ACCEPTED BY SSM FOR ${this.companyName}`
  }

  get subscriptionPaymentContent(): string {
    let paragraphs: string[] = [
      `<p>Dear ${this.directorEmails.value.length <= 1 ? "Director" : "Directors"},</p>`,
      `<p></p>`,
      `<p>What we call an <b>Annual Subscription</b> is essentially the annual retainer fee for our services as your Company Secretary.</p>`,
      `<p></p>`,
      `<p>Unfortunately, your subscription with iCompany Systems has lapsed since <b>${this.company.value.subscriptionExpiryDate()}</b>.</p>`,
      `<p></p>`,
      `<p>At <b>RM365 a year, equivalent to just RM1 a day</b>, your subscription helps keep us running.</p>`,
      `<p></p>`,
      `<p>By paying your subscription on time, you are helping us to:</p>`,
      `<ul>`,
      `<li>Support and retain local Malaysian talent.</li>`,
      `<li>Develop homegrown Malaysian technology.</li>`,
      `<li>Keep our services affordable for Malaysian entrepreneurs.</li>`,
      `<li>Support the livelihoods of the people behind iCompany Systems.</li>`,
      `</ul>`,
      `<p></p>`,
      `<p>We have always believed that running a Sdn Bhd should be simple, accessible and affordable. Your continued support allows us to keep that promise.</p>`,
      `<p></p>`,
      `<p><a href="https://cosec.icompany.my"><b>Renew Subscription — RM365</b></a></p>`,
    ]

    return paragraphs.join("")
  }

  get subscriptionPaymentTitle(): string {
    return `[PAYMENT REQUIRED] - ANNUAL SUBSCRIPTION WITH ICOMPANY SYSTEMS`
  }

  get subscriptionPaymentBmContent(): string {
    let paragraphs: string[] = [
      `<p>Pengarah yang dihormati,</p>`,
      `<p></p>`,
      `<p>Apa yang kami istilahkan sebagai <b>Langganan Tahunan</b> adalah merupakan (retainer fee) bagi perkhidmatan kami sebagai Setiausaha Syarikat anda.</p>`,
      `<p></p>`,
      `<p>Dukacita dimaklumkan bahawa langganan anda bersama iCompany Systems telah tamat tempoh pada <b>${this.company.value.subscriptionExpiryDate()}</b>.</p>`,
      `<p></p>`,
      `<p>Dengan hanya <b>RM365 setahun, bersamaan RM1 sehari</b>, langganan anda membantu kami meneruskan operasi.</p>`,
      `<p></p>`,
      `<p>Dengan menjelaskan bayaran tepat pada masanya, anda dapat membantu kami untuk:</p>`,
      `<ul>`,
      `<li>Menyokong dan mengekalkan bakat tempatan.</li>`,
      `<li>Membangunkan teknologi hasil anak tempatan.</li>`,
      `<li>Memastikan perkhidmatan kami kekal mampu milik untuk usahawan Malaysia.</li>`,
      `<li>Menyokong sumber rezeki warga kerja di sebalik iCompany Systems.</li>`,
      `</ul>`,
      `<p></p>`,
      `<p>Kami yakin dan percaya bahawa menguruskan sebuah Sdn Bhd seharusnya mudah,  tersedia dan mampu milik. Sokongan berterusan anda membolehkan kami menunaikan janji tersebut.</p>`,
      `<p></p>`,
      `<p><a href="https://cosec.icompany.my"><b>Perbaharui Langganan — RM365</b></a></p>`,
    ]

    return paragraphs.join("")
  }

  get subscriptionPaymentBmTitle(): string {
    return `[BAYARAN DIPERLUKAN] – LANGGANAN TAHUNAN ICOMPANY SYSTEMS`
  }

  get resignationCompletedContent(): string {
    let paragraphs: string[] = [
      `<p>Dear Director,</p>`,
      `<p></p>`,
      `<p>Pursuant to Section 208 of the Companies Act 2016, the <b>Resignation of ${this.noticeDetailForDirectorResign.value.directorName} as Director</b> of ${this.companyName}, effective <b>${this.noticeDetailForDirectorResign.value.effectiveDate}</b></p>`,
      `<p></p>`,
      `<p>The resignation is successfully notified and recorded pursuant to Section 58 of the Companies Act 2016.</p>`,
      `<p></p>`,
      `<p>You may view or download the relevant <b>Section 58 – Resignation of Director</b> under <b><a "https://cosec.icompany.my/sdnbhd/${this.companyId.value}/documents" target="_blank">Company Documents</a></b>.</p>`,
      `<p></p>`,
      `<p>If you require an updated <b>SSM Corporate Profile</b> as additional confirmation of the resignation, you may purchase it under <b><a "https://cosec.icompany.my/sdnbhd/${this.companyId.value}" target="_blank">SSM Corporate Profile</a></b>.</p>`,
      `<p></p>`,
      `<p style='font-size: 11px'><b>Important Reminder:</p>`,
      `<p>The remaining Directors are reminded of their statutory duties under the Companies Act 2016, including compliance with the minimum number of Directors under Section 196, Annual Return lodgement under Section 68, and applicable Financial Statements requirements.</p>`,
      `<p></p>`,
      `<p>Thank You.</p>`,
    ]

    return paragraphs.join("")
  }

  get resignationCompletedTitle(): string {
    return `[NOTICE} - RESIGNATION OF DIRECTOR COMPLETED`
  }

  get attachedNotesProps(): PropsAttachedNotes {
    let props = new PropsAttachedNotes("company", this.companyId.value)

    let contactCards = this.companyDirectors.value.map((d: Director) => {
      return new UserContactCard(d.user ?? new User(), "Director")
    })

    this.companyShareholders.value.forEach((s: Shareholder) => {
      let existing = contactCards.find((c: UserContactCard) => {
        return c.user.id === s.user?.id
      })

      if (!existing) {
        contactCards.push(new UserContactCard(s.user ?? new User(), "Shareholder"))
      } else {
        existing.role = `${existing.role} & Shareholder`
      }
    })

    props.contacts = contactCards

    return props
  }

  get manageSubscriptionProps(): PropsManageCompanySubscription {
    return new PropsManageCompanySubscription(
      this.company.value,
      new CompanySubscription(this.company.value.subscription)
    )
  }
}
