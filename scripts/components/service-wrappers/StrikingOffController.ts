import { CompanyStrikingOffResolution } from "~/scripts/models/CompanyStrikingOffResolution"
import type { IServiceController } from "./IServiceController"
import { ServiceController } from "./ServiceController"
import { StringUtil } from "~/scripts/utils/String"
import { Error } from "~/scripts/library/Error"
import { useCompanyStore } from "~/stores/Companies"
import { Company } from "~/scripts/models/Company"
import { CompanyConstants } from "~/scripts/constants/Company"
import { PropsResolutionDocument } from "~/scripts/props/PropsResolutionDocument"
import { CompanyStrikingOffRequirement } from "~/scripts/models/CompanyStrikingOffRequirement"
import { CompanyStrikingOffChecklist } from "~/scripts/models/CompanyStrikingOffChecklist"
import { CompanyStrikingOffApplication } from "~/scripts/models/CompanyStrikingOffApplication"
import { User } from "~/scripts/models/User"
import { CurrentUser } from "~/scripts/utils/CurrentUser"
import { SignatureGroup, SignatureGroupGroup, SignatureGroupTarget } from "~/scripts/models/SignatureGroup"
import { ActivityLogger } from "~/scripts/library/ActivityLogger"
import { CompanyStrikingOffRegistrarLetter } from "~/scripts/models/CompanyStrikingOffRegistrarLetter"
import { Toast } from "~/scripts/library/Toast"
import { StatusConstants } from "~/scripts/constants/Status"
import { CompanyStrikingOffClearance } from "~/scripts/models/CompanyStrikingOffClearance"
import { PdfPaperUtil } from "~/scripts/utils/PdfPaper"
import { PaperOrientation, PaperSize } from "~/scripts/constants/Paper"

export class StrikingOffController
  extends ServiceController
  implements IServiceController<CompanyStrikingOffResolution, ReturnType<typeof useCompanyStrikingOffResolutionStore>>
{
  application = ref<CompanyStrikingOffResolution>(new CompanyStrikingOffResolution())
  applicationId: string | null = null
  repository = useCompanyStrikingOffResolutionStore()
  companyRepository = useCompanyStore()

  showMcrFirst = ref<boolean>(false)

  section550Ref: any | null = null
  checklistRef: any | null = null
  clearanceLetterRef: any | null = null
  supportingLetterRef: any | null = null

  supportingLetterSignatureFile = ref<string | null>(null)
  strikingOffRequirement = ref<CompanyStrikingOffRequirement>(new CompanyStrikingOffRequirement())

  clearanceLetterSignatureFile = ref<string | null>(null)

  checklistSignatureFile = ref<string | null>(null)
  strikingOffChecklist = ref<CompanyStrikingOffChecklist>(new CompanyStrikingOffChecklist())

  section550SignatureFile = ref<string | null>(null)
  strikingOffApplication = ref<CompanyStrikingOffApplication>(new CompanyStrikingOffApplication())

  currentUser = ref<User>(new User())

  hasConfirmedSignedAll = ref<boolean>(false)
  isSignAll = ref<boolean>(false)

  signAllPopupRef: any | null = null

  latestSignatureFile = ref<string | null>(null)

  dcrSignatureFile = ref<string | null>(null)
  mcrSignatureFile = ref<string | null>(null)

  eventManager = useEventManagerStore()

  private isSavingIndividualSignature = false

  constructor(companyId: string, emitEvents: any | null, applicationId: string | null = null) {
    super(CompanyConstants.TARGET_STRIKING_OFF_RESOLUTION, companyId, emitEvents)

    this.init()

    this.setApplicationId(applicationId ?? "")
  }

  async init(): Promise<void> {
    this.currentUser.value = await CurrentUser.get()
  }

  async setApplicationId(applicationId: string): Promise<void> {
    this.applicationId = applicationId

    if (StringUtil.isNullOrEmpty(applicationId)) {
      return
    }

    await this.fetchApplication(applicationId)
  }

  async saveDeclarationBeforeProceed(): Promise<boolean> {
    if (!this.section550Ref) {
      return false
    }

    return await this.section550Ref.saveDeclarationBeforeProceed()
  }

  getDeclarationData(): CompanyStrikingOffApplication | null {
    if (!this.section550Ref) {
      return null
    }

    return this.section550Ref.getApplicationData()
  }

  setSection550Ref(section550Ref: any): void {
    this.section550Ref = section550Ref
  }

  setChecklistRef(checklistRef: any): void {
    this.checklistRef = checklistRef
  }

  setClearanceLetterRef(clearanceLetterRef: any): void {
    this.clearanceLetterRef = clearanceLetterRef
  }

  setSupportingLetterRef(supportingLetterRef: any): void {
    this.supportingLetterRef = supportingLetterRef
  }

  setSignAllPopupRef(signAllPopupRef: any): void {
    this.signAllPopupRef = signAllPopupRef
  }

  onScrollToDocumentName(): void {
    if (!this.eventManager.documentToView) {
      return
    }

    const docName = this.eventManager.documentToView
    const refName = `${docName}Ref`
    const targetComponent = (this as any)[refName]

    if (!targetComponent) {
      return
    }

    const element = targetComponent.$el || targetComponent

    element.scrollIntoView({
      behavior: "smooth",
      block: "start",
      inline: "nearest",
    })
  }

  async fetchApplication(id: string): Promise<void> {
    const response = await this.repository.fetch(id)

    if (this.repository.error || !response) {
      return
    }

    const application = new CompanyStrikingOffResolution(response)

    this.application.value = application
    this.applicationId = application.id
    this.targetId = application.id
  }

  async setApplication(companyId: string): Promise<void> {
    this.application.value = new CompanyStrikingOffResolution()
    this.application.value.companyId = companyId

    let response = await this.companyRepository.fetch(companyId)
    if (!this.companyRepository.error) {
      this.application.value.company = new Company(response)
    }
  }

  onShowMcrFirstClicked(): void {
    this.showMcrFirst.value = !this.showMcrFirst.value
  }

  onSupportingLetterSigned(signatureFile: string): void {
    this.supportingLetterSignatureFile.value = signatureFile

    if (this.supportingLetterRef) {
      let data = this.supportingLetterRef.getApplicationData()
      this.strikingOffRequirement.value = new CompanyStrikingOffRequirement(data)
    }

    this.handleOnSigned(signatureFile)
  }

  async onClearanceLetterSigned(event: string | { type: string; file: string }): Promise<void> {
    if (typeof event !== "string" && event.type !== "applicant") {
      return
    }

    const file = typeof event === "string" ? event : event.file
    await this.saveIndividualSignature("clearance", file)
  }

  onChecklistSigned(signatureFile: string): void {
    this.checklistSignatureFile.value = signatureFile

    if (this.checklistRef) {
      let data = this.checklistRef.getApplicationData()
      this.application.value.checklist = new CompanyStrikingOffChecklist(data)
    }

    this.handleOnSigned(signatureFile)
  }

  async onSection550Signed(file: string): Promise<void> {
    await this.saveIndividualSignature("section550", file)
  }

  async getResolutionPdfPages(role: "director" | "shareholder"): Promise<HTMLElement[]> {
    const resolution = role === "director" ? this.dcrRef : this.mcrRef
    const title = role === "director" ? "Directors’ Resolution" : "Members’ Resolution"

    if (!resolution) {
      let error = new Error()
      error.setForDocumentDownload()
      throw error
    }

    const pages: HTMLElement[] = await resolution.getPdfPages()

    if (!pages?.length) {
      let error = new Error()
      error.setForDocumentDownload()
      throw error
    }

    return pages
  }

  async onDcrSigned(file: string): Promise<void> {
    await this.saveIndividualSignature("director", file)
  }

  async onMcrSigned(file: string): Promise<void> {
    await this.saveIndividualSignature("shareholder", file)
  }

  private async saveIndividualSignature(
    source: "section550" | "director" | "shareholder" | "clearance",
    file: string
  ): Promise<void> {
    const applicationId = this.applicationId

    if (!applicationId || !file || this.isSavingIndividualSignature) {
      return
    }

    this.isSavingIndividualSignature = true

    const repository = useCompanyStrikingOffResolutionStore()

    const loadApplication = async (): Promise<CompanyStrikingOffResolution> => {
      const response = await repository.fetch(applicationId)

      if (repository.error || !response) {
        let error = new Error()
        error.setForFetch()
        throw error
      }

      const application = new CompanyStrikingOffResolution(response)

      if (application.id !== applicationId || application.companyId !== this.companyId) {
        let error = new Error()
        error.setForFetch()
        throw error
      }

      return application
    }

    const publish = (application: CompanyStrikingOffResolution): void => {
      if (this.applicationId === applicationId) {
        this.application.value = application
        this.emitEvents("applicationUpdated", application)
      }
    }

    let saveStarted = false

    try {
      const application = await loadApplication()
      const user = await CurrentUser.get()
      const email = (user.email ?? "").trim().toLowerCase()

      if (!user.id || !email) {
        let error = new Error()
        error.setForFetch()
        throw error
      }

      if (
        application.status !== StatusConstants.CONFIRMED &&
        application.status !== StatusConstants.READY &&
        application.status !== StatusConstants.COMPLETED
      ) {
        let error = new Error()
        error.setForFetch()
        throw error
      }

      const directorStore = useDirectorStore()
      const shareholderStore = useShareholderStore()
      const [directors, shareholders] = await Promise.all([
        directorStore.fetchAllForCompany(this.companyId),
        shareholderStore.fetchAllForCompany(this.companyId),
      ])

      if (directorStore.error || shareholderStore.error) {
        let error = new Error()
        error.setForFetch()
        throw error
      }

      const matchesEmail = (value?: string | null): boolean => {
        return (value ?? "").trim().toLowerCase() === email
      }

      const director = directors.find((person: { email?: string }) => matchesEmail(person.email))
      const shareholder = shareholders.find((person: { email?: string }) => matchesEmail(person.email))

      const declaration = application.application
      const applicantId = declaration?.applicantId || application.applicant.id
      const applicantEmail = declaration?.applicant?.email || application.applicant.email
      const isApplicant = applicantId ? applicantId === user.id : matchesEmail(applicantEmail)

      const myClearances = application.clearanceDisclaimerLetter.filter((letter) => {
        return (letter.applicantId || letter.applicant?.id) === user.id
      })

      const canSignSource = {
        section550: isApplicant && !!declaration?.id,
        director: !!director?.id,
        shareholder: !!shareholder?.id,
        clearance: myClearances.length > 0,
      }

      if (!canSignSource[source]) {
        let error = new Error()
        error.setForFetch()
        throw error
      }

      if (isApplicant && !declaration?.id) {
        let error = new Error()
        error.setForFetch()
        throw error
      }

      const hasGroupSignature = (
        record: CompanyStrikingOffResolution,
        role: "director" | "shareholder",
        signerId: string
      ): boolean => {
        return record.signatureGroups.some((signature) => {
          return signature.group?.target === role && (signature.group.id === signerId || matchesEmail(signature.email))
        })
      }

      const signatureDate = this.time.currentDataTimeForSignature()
      let fileId = ""

      const getFileId = async (): Promise<string> => {
        if (!fileId) {
          const uploaded = await new SignatureGroup().uploadSignatureFile(file, useFileStore(), signatureDate)

          if (!uploaded?.id) {
            let error = new Error()
            error.setForFetch()
            throw error
          }

          fileId = uploaded.id
        }

        return fileId
      }

      saveStarted = true

      if (isApplicant && declaration && !declaration.signatureId && !declaration.signature) {
        declaration.strikingOffId = applicationId
        declaration.signatureId = await getFileId()
        declaration.signatureDate = signatureDate
        await declaration.update(useCompanyStrikingOffApplicationStore())
      }

      for (const clearance of myClearances) {
        if (clearance.signatureId || clearance.signature) {
          continue
        }

        clearance.strikingOffId = applicationId
        clearance.signatureId = await getFileId()
        clearance.signatureDate = signatureDate
        await clearance.update(useCompanyStrikingOffClearanceStore())
      }

      const roles = [
        { role: "director", signerId: director?.id },
        { role: "shareholder", signerId: shareholder?.id },
      ] as const

      const signatureStore = useSignatureStore()

      for (const { role, signerId } of roles) {
        if (!signerId || hasGroupSignature(application, role, signerId)) {
          continue
        }

        const signature = new SignatureGroup()
        signature.target = new SignatureGroupTarget(applicationId, this.target)
        signature.group = new SignatureGroupGroup(signerId, role)

        await signatureStore.create(signature.getRequestBody(await getFileId()))

        if (signatureStore.error) {
          let error = new Error()
          error.setForFetch()
          throw error
        }
      }

      const saved = await loadApplication()
      publish(saved)
      saveStarted = false

      const missingDeclaration = isApplicant && !(saved.application?.signatureId || saved.application?.signature)
      const missingClearance = myClearances.some((original) => {
        const letter = saved.clearanceDisclaimerLetter.find((item) => item.id === original.id)
        return !(letter?.signatureId || letter?.signature)
      })
      const missingResolution = roles.some(({ role, signerId }) => {
        return !!signerId && !hasGroupSignature(saved, role, signerId)
      })

      if (missingDeclaration || missingClearance || missingResolution) {
        let error = new Error()
        error.setForCUD()
        throw error
      }
    } catch (e) {
      if (saveStarted) {
        try {
          publish(await loadApplication())
        } catch {
          // The original save error is shown below.
        }
      }

      if (e instanceof Error) {
        e.handle()
      } else {
        const error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isSavingIndividualSignature = false
    }
  }

  override async onSigned(signatureFile: string): Promise<void> {
    // do nothing
  }

  get isSigningBlocked(): boolean {
    return StringUtil.isNullOrEmpty(this.application.value.id) || this.application.value.status === StatusConstants.PAID
  }

  handleOnSigned(signatureFile: string): void {
    if (this.isSigningBlocked) {
      return
    }

    this.latestSignatureFile.value = signatureFile
    this.isSignAll.value = false
    this.handleSignSubmit()
  }

  onSignAll(): void {
    if (this.isSigningBlocked) {
      return
    }

    this.isSignAll.value = true
    if (this.isApplicant()) {
      this.supportingLetterSignatureFile.value = this.latestSignatureFile.value
      this.clearanceLetterSignatureFile.value = this.latestSignatureFile.value
      this.checklistSignatureFile.value = this.latestSignatureFile.value
      this.section550SignatureFile.value = this.latestSignatureFile.value
    }

    this.signatureFile.value = this.latestSignatureFile.value
    if (this.isADirector.value) {
      this.dcrSignatureFile.value = this.latestSignatureFile.value
    }

    if (this.isAShareholder.value) {
      this.mcrSignatureFile.value = this.latestSignatureFile.value
    }

    this.handleSignSubmit()
  }

  async handleSignSubmit(): Promise<void> {
    if (!this.isSignAll.value && this.isApplicant()) {
      if (
        StringUtil.isNullOrEmpty(this.supportingLetterSignatureFile.value) ||
        StringUtil.isNullOrEmpty(this.clearanceLetterSignatureFile.value) ||
        StringUtil.isNullOrEmpty(this.checklistSignatureFile.value) ||
        StringUtil.isNullOrEmpty(this.section550SignatureFile.value)
      ) {
        return
      }
    }

    if (this.isADirector.value && StringUtil.isNullOrEmpty(this.dcrSignatureFile.value)) {
      return
    }

    if (this.isAShareholder.value && StringUtil.isNullOrEmpty(this.mcrSignatureFile.value)) {
      return
    }

    await this.onSubmitClicked()
  }

  isApplicant(): boolean {
    return this.application.value.applicant.id === this.currentUser.value.id
  }

  async submitSupportingLetterSignature(): Promise<void> {
    if (
      StringUtil.isNullOrEmpty(this.supportingLetterSignatureFile.value) ||
      this.supportingLetterSignatureFile.value === null
    ) {
      return
    }

    let signatureGroup = new SignatureGroup()
    let signatureDate = this.time.currentDataTimeForSignature()

    let uploadedFile = await signatureGroup.uploadSignatureFile(
      this.supportingLetterSignatureFile.value ?? "",
      useFileStore(),
      signatureDate
    )

    if (!this.application.value.registrarLetter) {
      this.application.value.registrarLetter = new CompanyStrikingOffRegistrarLetter()
    }

    this.application.value.registrarLetter.signatureId = uploadedFile.id
  }

  async submitChecklistSignature(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.checklistSignatureFile.value) || this.checklistSignatureFile.value === null) {
      return
    }

    let signatureGroup = new SignatureGroup()
    let signatureDate = this.time.currentDataTimeForSignature()

    let uploadedFile = await signatureGroup.uploadSignatureFile(
      this.checklistSignatureFile.value ?? "",
      useFileStore(),
      signatureDate
    )

    if (!this.application.value.checklist) {
      this.application.value.checklist = new CompanyStrikingOffChecklist()
    }

    this.application.value.checklist.signatureId = uploadedFile.id
    this.application.value.checklist.hasDeclarationByApplicant = true
  }

  async submitApplicationSignature(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.section550SignatureFile.value) || this.section550SignatureFile.value === null) {
      return
    }

    let signatureGroup = new SignatureGroup()
    let signatureDate = this.time.currentDataTimeForSignature()

    let uploadedFile = await signatureGroup.uploadSignatureFile(
      this.section550SignatureFile.value ?? "",
      useFileStore(),
      signatureDate
    )

    if (!this.application.value.application) {
      this.application.value.application = new CompanyStrikingOffApplication()
    }
    this.application.value.application.signatureId = uploadedFile.id
  }

  override async submitSignature(): Promise<void> {
    let signaturePromises = [
      this.submitChecklistSignature(),
      this.submitApplicationSignature(),
      this.submitSupportingLetterSignature(),
    ]

    let activityLogger = new ActivityLogger()
    await activityLogger.init()
    let role =
      this.isADirector && this.isAShareholder ? "Director & Shareholder" : this.isADirector ? "Director" : "Shareholder"

    if (!this.isADirector && !this.isAShareholder) {
      role = "Applicant"
    }

    let signatureDate = this.time.currentDataTimeForSignature()

    if (this.isADirector.value) {
      if (!this.existingSignatureAsDirector.value) {
        let newSignatureGroup = new SignatureGroup()
        newSignatureGroup.target = new SignatureGroupTarget(this.targetId ?? "", this.target)
        newSignatureGroup.group = new SignatureGroupGroup(this.directorId.value ?? "", "director")
        signaturePromises.push(
          newSignatureGroup.create(
            this.signatureFile.value ?? "",
            this.fileRepository,
            this.signatureRepository,
            signatureDate
          )
        )
      }
    }

    if (this.isAShareholder.value) {
      if (!this.existingSignatureAsShareholder.value) {
        let newSignatureGroup = new SignatureGroup()
        newSignatureGroup.target = new SignatureGroupTarget(this.targetId ?? "", this.target)
        newSignatureGroup.group = new SignatureGroupGroup(this.shareholderId.value ?? "", "shareholder")
        signaturePromises.push(
          newSignatureGroup.update(
            this.signatureFile.value ?? "",
            this.fileRepository,
            this.signatureRepository,
            signatureDate
          )
        )
      }
    }

    await Promise.all(signaturePromises)
      .then(() => {
        activityLogger.addSignLog(this.companyId, role, this.target, this.targetId ?? "", "success")
      })
      .catch(() => {
        activityLogger.addSignLog(this.companyId, role, this.target, this.targetId ?? "", "failed")
      })
  }

  async onSubmitClicked(): Promise<void> {
    try {
      this.emitEvents("back", this.application.value)
      await this.submitSignature()
      await this.onUpdate()

      if (this.isSignAll.value) {
        let toastTitle = this.language.isMalay()
          ? `Tekan 'Hantar' untuk teruskan dengan Permohonan`
          : `Click 'Submit' to proceed with the Striking Off Application.`
        let toastMessage = this.language.isMalay()
          ? `Sebarang pertukaran tidak akan diterima.`
          : `Any change and amendments will no longer be accepted.`
        let toast = new Toast(toastTitle, toastMessage)
        toast.success()
      }

      this.emitEvents("applicationUpdated", this.application.value)
    } catch (error: any) {
      if (error instanceof Error) {
        error.handle()
      } else {
        let errorMessage: Error = new Error()
        errorMessage.setForCUD()
        errorMessage.handle()
      }
    }
  }

  async onCreate(): Promise<void> {
    await this.application.value.create(this.repository)
    this.applicationId = this.application.value.id
    this.targetId = this.application.value.id
  }

  async onUpdate(): Promise<void> {
    let promises = []

    if (!this.application.value.application || StringUtil.isNullOrEmpty(this.application.value.application.id)) {
      if (!this.application.value.application) {
        this.application.value.application = new CompanyStrikingOffApplication()
      }

      this.application.value.application.strikingOffId = this.application.value.id
      this.application.value.application.applicantId = this.application.value.applicant.id
      promises.push(this.application.value.application.create(useCompanyStrikingOffApplicationStore()))
    } else {
      promises.push(this.application.value.application.update(useCompanyStrikingOffApplicationStore()))
    }

    if (
      !this.application.value.registrarLetter ||
      StringUtil.isNullOrEmpty(this.application.value.registrarLetter.id)
    ) {
      if (!this.application.value.registrarLetter) {
        this.application.value.registrarLetter = new CompanyStrikingOffRegistrarLetter()
      }

      this.application.value.registrarLetter.strikingOffId = this.application.value.id
      this.application.value.registrarLetter.applicantId = this.application.value.applicant.id
      promises.push(this.application.value.registrarLetter.create(useCompanyStrikingOffRegistrarLetterStore()))
    } else {
      promises.push(this.application.value.registrarLetter.update(useCompanyStrikingOffRegistrarLetterStore()))
    }

    if (!this.application.value.checklist || StringUtil.isNullOrEmpty(this.application.value.checklist.id)) {
      if (!this.application.value.checklist) {
        this.application.value.checklist = new CompanyStrikingOffChecklist()
      }

      this.application.value.checklist.strikingOffId = this.application.value.id
      this.application.value.checklist.applicantId = this.application.value.applicant.id
      promises.push(this.application.value.checklist.create(useCompanyStrikingOffChecklistStore()))
    } else {
      promises.push(this.application.value.checklist.update(useCompanyStrikingOffChecklistStore()))
    }

    promises.push(this.application.value.update(this.repository))

    await Promise.all(promises)
  }

  async onRemove(): Promise<void> {
    if (this.applicationId === null) {
      this.emitEvents("back")
    }
    // TODO: update function
    // Must ask for confirmation before it proceeds to delete
    // await this.application.value.remove(this.repository)
    this.emitEvents("back")
  }

  // document function
  onGoToCoverLetter(): void {
    this.emitEvents("coverLetter")
    // let parentDiv = document.getElementById("striking-off-service")
    // if (!parentDiv) {
    //   return
    // }

    // let targetDivs = parentDiv.getElementsByClassName("legal-document-striking-off-supporting-letter")
    // if (!targetDivs || targetDivs.length === 0) {
    //   return
    // }

    // let targetDiv = targetDivs[0] as HTMLElement

    // targetDiv.scrollIntoView({
    //   behavior: "smooth",
    //   block: "start",
    //   inline: "nearest",
    // })
  }

  onGoToDeclaration(): void {
    this.emitEvents("declaration")
    // let parentDiv = document.getElementById("striking-off-service")
    // if (!parentDiv) {
    //   return
    // }

    // let targetDivs = parentDiv.getElementsByClassName("legal-document-section-550")
    // if (!targetDivs || targetDivs.length === 0) {
    //   return
    // }

    // let targetDiv = targetDivs[0] as HTMLElement

    // targetDiv.scrollIntoView({
    //   behavior: "smooth",
    //   block: "start",
    //   inline: "nearest",
    // })
  }

  onGoToResolution(): void {
    this.emitEvents("resolutions")
    // let parentDiv = document.getElementById("striking-off-service")
    // if (!parentDiv) {
    //   return
    // }

    // let targetDivs = parentDiv.getElementsByClassName("dcr-striking-off")
    // if (!targetDivs || targetDivs.length === 0) {
    //   return
    // }

    // let targetDiv = targetDivs[0] as HTMLElement

    // targetDiv.scrollIntoView({
    //   behavior: "smooth",
    //   block: "start",
    //   inline: "nearest",
    // })
  }

  showWatermark(): boolean {
    return this.application.value.signatureGroups.length <= 0
  }

  watermarkText(): string {
    if (!this.showWatermark()) {
      return ""
    }

    return this.isInPreviewMode.value ? "PREVIEW" : "DRAFT"
  }

  async downloadSupportingLetter(): Promise<void> {
    if (!this.supportingLetterRef) {
      return
    }

    try {
      let pages = await this.supportingLetterRef.getPdfPages()

      await PdfPaperUtil.generatePdfFile(pages, 19, "Supporting Letter.pdf", PaperSize.A4, PaperOrientation.Portrait)
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForDocumentDownload()
        error.handle()
      }
    }
  }

  async downloadSection550(): Promise<void> {
    if (!this.section550Ref) {
      return
    }

    try {
      let pages = await this.section550Ref.getPdfPages()

      await PdfPaperUtil.generatePdfFile(pages, 19, "Section 550.pdf", PaperSize.A4, PaperOrientation.Portrait)
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForDocumentDownload()
        error.handle()
      }
    }
  }

  get resolutionDocumentProps() {
    return new PropsResolutionDocument<CompanyStrikingOffResolution>(
      this.companyId,
      this.applicationId,
      this.application.value as CompanyStrikingOffResolution,
      this.showWatermark(),
      this.watermarkText(),
      this.isInPreviewMode.value,
      false
    )
  }
}
