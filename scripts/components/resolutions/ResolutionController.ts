import { SignatureItem } from "~/scripts/types/SignatureItem"
import { Application } from "~/scripts/models/Application"
import { useDirectorStore } from "~/stores/Directors"
import { useShareholderStore } from "~/stores/Shareholders"
import { CurrentUser } from "~/scripts/utils/CurrentUser"
import { Director } from "~/scripts/models/Director"
import { User } from "~/scripts/models/User"
import { SignatureGroup } from "~/scripts/models/SignatureGroup"
import type { Shareholder } from "~/scripts/models/Shareholder"
import { useDayjs } from "#imports"
import { StringUtil } from "~/scripts/utils/String"
import { Company } from "~/scripts/models/Company"
import { StatusConstants } from "~/scripts/constants/Status"
import { PropsResolution } from "~/scripts/props/PropsResolution"
import { ObjectUtil } from "~/scripts/utils/Object"
import { PdfPaperUtil } from "~/scripts/utils/PdfPaper"
import { DocumentTemplate } from "~/scripts/models/DocumentTemplate"
import { TemplateProcessor } from "~/scripts/library/TemplateProcessor"
import { Location } from "~/scripts/models/Location"
import type { CompanyBranch } from "~/scripts/models/CompanyBranch"

export abstract class ResolutionController<T> {
  companyId: Ref<string> = ref<string>("")
  company: Ref<Company> = ref<Company>(new Company())
  applicationId: Ref<string | null> = ref<string | null>(null)
  application = ref<T | null>(null)
  applicationClassType: new (data: any) => T
  isDcr = ref<boolean>(true)
  isMcr = ref<boolean>(false)
  signatureItems = ref<SignatureItem[]>([])
  isLoading = ref<boolean>(false)
  currentUser: User = new User()

  dayjs = useDayjs()
  directorRepository = useDirectorStore()
  shareholderRepository = useShareholderStore()

  emitEvents: any | null = null

  documentRef: any | null = null
  resolutionContentRef: any | null = null

  excludeResigningDirectors: boolean = false

  isInPreviewMode = ref<boolean>(false)
  isGettingPdfPages = ref<boolean>(false)

  signatureStartOnPage = ref<number>(1)
  maxSignatureOnFirstPage = ref<number>(2)
  maxSignatureOnOtherPages = ref<number>(6)

  isUsingTemplate = ref<boolean>(false)
  hasAccompanyingDocument = ref<boolean>(false)
  showWatermark = ref<boolean>(false)
  watermarkText = ref<string>("preview")

  resolutionContent: Ref<string> = ref<string>("")

  constructor(
    companyId: string,
    applicationId: string | null,
    application: T | null,
    applicationClassType: new (data: any) => T,
    isInPreviewMode: boolean,
    isDcr: boolean,
    isMcr: boolean,
    showWatermark: boolean,
    watermarkText: string,
    emitEvents: any | null,
    excludeResigningDirectors: boolean = false
  ) {
    this.applicationClassType = applicationClassType
    this.application.value = new this.applicationClassType(application)
    this.emitEvents = emitEvents
    this.excludeResigningDirectors = excludeResigningDirectors

    this.setCompanyId(companyId)
    this.applicationId.value = applicationId ?? ""
    this.isDcr.value = isDcr
    this.isMcr.value = isMcr
    this.setShowWatermark(showWatermark)
    this.setWatermarkText(watermarkText)
    this.initializeResolution(isInPreviewMode)
  }

  abstract fetchApplication(id: string): Promise<void>
  abstract setApplication(): Promise<void>
  abstract fetchDocumentTemplate(): Promise<void>
  abstract setContent(): void
  abstract totalPages(): number
  abstract otherDataInitiation(): Promise<void>

  async initializeResolution(isInPreviewMode: boolean): Promise<void> {
    if (this.isLoading.value) {
      return
    }

    try {
      this.isLoading.value = true
      await this.setCurrentUser()
      await Promise.all([this.initializeApplication(), this.fetchDocumentTemplate(), this.otherDataInitiation()])
      this.setIsInPreviewMode(isInPreviewMode)
      this.setContent()
    } catch (e) {
      // do something?
    } finally {
      this.isLoading.value = false
      this.emitEvents("doneLoading")
    }
  }

  async initializeApplication(): Promise<void> {
    if (!StringUtil.isNullOrEmpty(this.applicationId.value)) {
      await this.fetchApplication(this.applicationId.value ?? "")
    } else {
      await this.setApplication()
    }

    await this.getPersonsToSign()
  }

  initializeData(): void {
    this.getPersonsToSign()
  }

  async setCompanyId(companyId: string): Promise<void> {
    this.companyId.value = companyId

    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

    let repository = useCompanyStore()
    let response = await repository.fetch(this.companyId.value)
    this.company.value = new Company(response)
  }

  async setCurrentUser(): Promise<void> {
    this.currentUser = await CurrentUser.get()
  }

  setResolutionContentRef(resolutionContentRef: any | null): void {
    this.resolutionContentRef = resolutionContentRef
  }

  setDocumentRef(documentRef: any | null): void {
    this.documentRef = documentRef
  }

  setIsInPreviewMode(isInPreviewMode: boolean): void {
    this.isInPreviewMode.value = isInPreviewMode

    this.signatureItems.value.forEach((signatureItem: SignatureItem) => {
      signatureItem.isSignatureEditable = !this.isInPreviewMode.value
    })
  }

  setShowWatermark(showWatermark: boolean): void {
    this.showWatermark.value = showWatermark
  }

  setWatermarkText(watermarkText: string): void {
    this.watermarkText.value = watermarkText
  }

  companyName(): string {
    if (!this.application.value?.company) {
      return ""
    }

    return this.application.value.company.getFullName()
  }

  registrationNumberOld(): string {
    if (!this.application.value?.company) {
      return ""
    }

    return this.application.value.company.registrationNumberOld
  }

  registrationNumberNew(): string {
    if (!this.application.value?.company) {
      return ""
    }

    return this.application.value.company.registrationNumberNew
  }

  companyAddressMultiline(): string {
    if (!this.application.value?.company) {
      return ""
    }

    return this.application.value.company.businessAddressLocation.getMultilineAddress() ?? ""
  }

  resolutionTitle(): string {
    let title = ""
    if (this.isDcr.value) {
      title = `DIRECTORS' RESOLUTION IN WRITING PURSUANT TO`
    } else {
      title = "MEMBERS’ WRITTEN RESOLUTION PASSED PURSUANT TO"
    }

    if (this.application.value?.company && this.application.value.company.hasConstitution) {
      title = `${title} COMPANY'S CONSTITUTION`
    } else {
      if (this.isDcr.value) {
        title = `${title} PARAGRAPH 15 OF THE THIRD SCHEDULE OF THE COMPANIES ACT 2016`
      } else {
        title = `${title} SECTION 297 OF THE COMPANIES ACT 2016`
      }
    }

    return title
  }

  isResolutionInDraft(): boolean {
    return (
      !this.application.value ||
      StringUtil.isNullOrEmpty(this.application.value.id) ||
      this.application.value.status === StatusConstants.DRAFT
    )
  }

  signatureTitle(): string {
    const typeOfSignatures = this.isDcr.value ? "Director" : "Member"

    const title = this.signatureItems.value.length > 1 ? "Board of" : "Sole"
    return this.signatureItems.value.length > 1 ? `${title} ${typeOfSignatures}s` : `${title} ${typeOfSignatures}`
  }

  isSignatureEditable(group: string): boolean {
    if (this.isInPreviewMode.value) {
      return false
    }

    if (!this.application.value || this.application.value.signatureGroups.length <= 0) {
      return true
    }

    return !this.application.value.signatureGroups.some((sg: SignatureGroup) => {
      return sg.email === this.currentUser.email && sg.group?.target === group
    })
  }

  hasSigned(email: string, group: string): boolean {
    if (!this.application.value || this.application.value.signatureGroups.length <= 0) {
      return false
    }

    return this.application.value.signatureGroups.some((sg: SignatureGroup) => {
      return sg.email === email && sg.group?.target === group
    })
  }

  signatureFile(email: string, group: string): string | null {
    if (!this.application.value || this.application.value.signatureGroups.length <= 0) {
      return null
    }

    const signatureGroup = this.application.value.signatureGroups.find((sg: SignatureGroup) => {
      return sg.email === email && sg.group?.target === group
    })

    return signatureGroup?.signature?.url ?? null
  }

  async getPersonsToSign(): Promise<void> {
    if (this.isDcr.value) {
      await this.directorRepository.fetchAllForCompany(this.companyId.value)
      this.signatureItems.value = this.directorRepository.directors
        .filter((d: Director) => {
          return !new Director(d).isResignationInProgress
        })
        .map((d: Director) => {
          return new SignatureItem(
            this.signatureFile(d.email, "director"),
            this.hasSigned(d.email, "director"),
            this.isSignatureEditable("director"),
            d.email !== this.currentUser.email,
            d.name,
            d.email,
            "Director"
          )
        })
    } else {
      await this.shareholderRepository.fetchAllForCompany(this.companyId.value)
      this.signatureItems.value = this.shareholderRepository.shareholders.map((s: Shareholder) => {
        let role = "Member"
        if (s.type === "representative" && s.representingCompany !== null) {
          let shareholderCompany = new Company(s.representingCompany)
          let companyDetails = shareholderCompany.getFullName()
          if (!StringUtil.isNullOrEmpty(shareholderCompany.registrationNumberOld)) {
            companyDetails = `${shareholderCompany.getFullName() ?? ""} (${shareholderCompany.registrationNumberOld})`
          }

          role = `Corporate Representative of<br><b>${companyDetails.toUpperCase()}</b>`
        }
        return new SignatureItem(
          this.signatureFile(s.email, "shareholder"),
          this.hasSigned(s.email, "shareholder"),
          this.isSignatureEditable("shareholder"),
          s.email !== this.currentUser.email,
          s.name,
          s.email,
          role
        )
      })
    }
  }

  onDocumentDateUpdated(event: Event): void {
    if (!this.application.value) {
      return
    }

    let target = event.target as HTMLInputElement

    this.application.value.documentDate = target.value
    this.emitEvents("applicationUpdated")
  }

  haveAllSigned(): boolean {
    return this.signatureItems.value.every((si: SignatureItem) => {
      return si.hasSigned
    })
  }

  resolutionDate(): string {
    if (
      !this.application.value ||
      StringUtil.isNullOrEmpty(this.application.value.documentDate) ||
      this.application.value.signatureGroups.length <= 0 ||
      !this.haveAllSigned()
    ) {
      return "To be determined"
    }

    if (!StringUtil.isNullOrEmpty(this.application.value.documentDate)) {
      return this.dayjs(this.application.value.documentDate).format("YYYY-MM-DD")
    }

    const latestDate = this.application.value.signatureGroups
      .map((sg: SignatureGroup) => {
        return sg.createdAt
      })
      .reduce((latest: string | null, current: string | null) => {
        if (!latest) {
          return current
        }
        return this.dayjs(current).isAfter(this.dayjs(latest)) ? current : latest
      }, null)

    return latestDate ? this.dayjs(latestDate).format("YYYY-MM-DD") : "To be determined"
  }

  getSignatureOnPage(
    page: number,
    signatureStartPage: number,
    maxOnFirstPage: number,
    maxOnOtherPages: number
  ): SignatureItem[] {
    if (page < signatureStartPage) {
      return []
    }

    if (page === signatureStartPage) {
      return this.signatureItems.value.slice(0, maxOnFirstPage)
    }

    const skip = (page - 1) * maxOnOtherPages + maxOnFirstPage
    const lastIndex = Math.min(this.signatureItems.value.length - 1, skip + maxOnOtherPages)

    return this.signatureItems.value.slice(skip, lastIndex)
  }

  isDocumentEditable(): boolean {
    if (this.isInPreviewMode.value || this.isGettingPdfPages.value) {
      return false
    }

    if (!this.application.value) {
      return false
    }

    return true
  }

  getApplication(): T | null {
    if (!this.resolutionContentRef) {
      return new this.applicationClassType(this.application.value)
    }

    const copyApplication = this.application.value as any // Handling dynamicity and escape ts type issues
    const container = this.resolutionContentRef as HTMLElement

    let inputFields = container.querySelectorAll(".form-control") // get all inputs
    if (inputFields.length > 0) {
      inputFields.forEach((element: Element) => {
        if (this.application.value === null) {
          return
        }

        if (element.tagName !== "INPUT" && element.tagName !== "TEXTAREA" && element.tagName !== "SELECT") {
          return
        }

        let input = element as HTMLInputElement

        let name = input.name
        if (name in this.application.value) {
          copyApplication[name] = input.value
        }
      })

      this.application.value = new this.applicationClassType(copyApplication)
    }

    return new this.applicationClassType(this.application.value)
  }

  async updateApplicationContent(updatedApplicationData: T): Promise<void> {
    if (!this.application.value) {
      this.application.value = new this.applicationClassType(null)
    }

    let isSame = ObjectUtil.isEqual<T>(this.application.value as T, updatedApplicationData)
    if (isSame) {
      this.setContent()
      return
    }

    nextTick(async () => {
      this.application.value.cloneDetails(updatedApplicationData)
      this.setContent()
      await this.getPersonsToSign()
    })
  }

  get isSignatureRequired() {
    let currentUserSignatureItem = this.signatureItems.value.find((si: SignatureItem) => {
      return si.email === this.currentUser.email
    })

    return currentUserSignatureItem !== undefined && !currentUserSignatureItem.hasSigned
  }

  get lastSignatureDate(): string {
    if (!this.application.value) {
      return ""
    }

    if (!StringUtil.isNullOrEmpty(this.application.value.documentDate)) {
      return this.application.value.documentDate
    }

    let orderedSignatureGroup = ObjectUtil.sort<SignatureGroup>(
      this.application.value.signatureGroups,
      "createdAt",
      "desc"
    )
    if (orderedSignatureGroup.length <= 0) {
      return ""
    }

    let lastSignatureReceived = orderedSignatureGroup[0]
    let time = useLocalTime()
    let dayjs = useDayjs()

    return dayjs(lastSignatureReceived.createdAt).format("YYYY-MM-DD")
  }

  get companyAddressOptions(): Location[] {
    const addresses: Location[] = []

    if (this.company.value.businessAddressLocation) {
      const location = new Location(this.company.value.businessAddressLocation)

      Object.assign(location, {
        resolutionAddressTypeLabel: "Principal Business Address",
      })

      addresses.push(location)
    }

    if (this.company.value.registeredAddressLocation) {
      const location = new Location(this.company.value.registeredAddressLocation)

      Object.assign(location, {
        resolutionAddressTypeLabel: "Registered Address",
      })

      addresses.push(location)
    }

    this.company.value.branches.forEach((branch: CompanyBranch) => {
      if (!branch.location) {
        return
      }

      const location = new Location(branch.location)

      Object.assign(location, {
        resolutionAddressTypeLabel: "Branch Address",
      })

      addresses.push(location)
    })

    return addresses
  }

  get resolutionProps() {
    let props = new PropsResolution(
      this.companyName(), //companyName
      this.registrationNumberOld(), //registrationNumberOld
      this.registrationNumberNew(), //registrationNumberNew
      this.resolutionTitle(), //resolutionTitle
      "", //resolutionName
      this.signatureTitle(), //signatureTitle
      this.signatureItems.value, //signatureItems
      this.resolutionDate(), //resolutionDate
      this.totalPages(), //totalPages
      this.signatureStartOnPage.value, //signatureStartOnPage
      this.maxSignatureOnFirstPage.value, //maxSignatureOnFirstPage
      this.maxSignatureOnOtherPages.value, //maxSignatureOnOtherPage
      this.hasAccompanyingDocument.value, //hasAccompanyingDocument
      this.isDcr.value, //isDcr
      this.showWatermark.value, //showWatermark
      this.watermarkText.value, //watermarkText
      [], //contentPages
      this.isUsingTemplate.value, //isUsingTemplate
      this.isLoading.value //isLoading
    )

    props.locationOptions = this.companyAddressOptions
    props.resolutionDate = this.lastSignatureDate

    return props
  }

  async getPdfPages(): Promise<HTMLElement[]> {
    if (!this.documentRef) {
      return []
    }

    this.isGettingPdfPages.value = true

    let originalResolutionContent = this.resolutionContent.value
    if (!StringUtil.isNullOrEmpty(this.resolutionContent.value)) {
      let templateProcessor = new TemplateProcessor(null)
      this.resolutionContent.value = templateProcessor.replaceInputsWithValues(this.resolutionContent.value)
    }

    await nextTick()
    let pdfPages = await PdfPaperUtil.getPdfElements(this.documentRef)

    this.resolutionContent.value = originalResolutionContent

    this.isGettingPdfPages.value = false

    return pdfPages
  }

  get hasConstitution(): boolean {
    return this.application.value?.company && this.application.value.company.hasConstitution
  }
}
