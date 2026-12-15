import { Application } from "./Application"
import { Error } from "../library/Error"
import { StringUtil } from "../utils/String"
import { CompanyStrikingOffApplication } from "./CompanyStrikingOffApplication"
import { CompanyStrikingOffChecklist } from "./CompanyStrikingOffChecklist"
import { CompanyStrikingOffClearance } from "./CompanyStrikingOffClearance"
import { CompanyStrikingOffDocument } from "./CompanyStrikingOffDocument"
import { CompanyStrikingOffRegistrarLetter } from "./CompanyStrikingOffRegistrarLetter"
import { CompanyStrikingOffUser } from "./CompanyStrikingOffUser"
import { CompanyStrikingOffWaiver } from "./CompanyStrikingOffWaiver"
import { StatusConstants } from "../constants/Status"

export class CompanyStrikingOffResolution extends Application {
  initiator: CompanyStrikingOffUser = new CompanyStrikingOffUser()
  ssmForYouId: string | null = null
  ssmForYouPassword: string | null = null
  applicant: CompanyStrikingOffUser = new CompanyStrikingOffUser()
  application: CompanyStrikingOffApplication | null = null
  checklist: CompanyStrikingOffChecklist | null = null
  registrarLetter: CompanyStrikingOffRegistrarLetter | null = null
  waiverLetters: CompanyStrikingOffWaiver[] = []
  clearanceDisclaimerLetter: CompanyStrikingOffClearance[] = []
  uploadedDocuments: CompanyStrikingOffDocument[] = []
  type: string = ""

  preparationData: string = ""

  constructor(data: any | null = null) {
    super()
    if (!data) {
      return
    }

    if (data instanceof CompanyStrikingOffResolution) {
      this.cloneDetails(data)
    } else {
      this.convertFromResponseDetails(data)
    }
  }

  convertFromResponseDetails(data: any): void {
    super.convertFromResponse(data)
    this.initiator = new CompanyStrikingOffUser(data.initiator)
    this.ssmForYouId = data.ssm_for_you_id ?? null
    this.ssmForYouPassword = data.ssm_for_you_password ?? null
    this.applicant = new CompanyStrikingOffUser(data.applicant)
    this.application = data.application ? new CompanyStrikingOffApplication(data.application) : null
    this.checklist = data.checklist ? new CompanyStrikingOffChecklist(data.checklist) : null
    this.registrarLetter = data.registrar_letter ? new CompanyStrikingOffRegistrarLetter(data.registrar_letter) : null
    this.waiverLetters =
      data.waiver_letters && Array.isArray(data.waiver_letters)
        ? data.waiver_letters.map((d: any) => {
            return new CompanyStrikingOffWaiver(d)
          })
        : []
    this.clearanceDisclaimerLetter =
      data.clearance_disclaimer_letter && Array.isArray(data.clearance_disclaimer_letter)
        ? data.clearance_disclaimer_letter.map((d: any) => {
            return new CompanyStrikingOffClearance(d)
          })
        : []
    this.uploadedDocuments =
      data.uploaded_documents && Array.isArray(data.uploaded_documents)
        ? data.uploaded_documents.map((d: any) => {
            return new CompanyStrikingOffDocument(d)
          })
        : []
    this.type = !StringUtil.isNullOrEmpty(data.type) ? data.type.split(",") : []

    this.paidAt = data.created_at ?? "" // There is no paid_at on the backend.
  }

  cloneDetails(data: CompanyStrikingOffResolution): void {
    super.clone(data)
    this.initiator = new CompanyStrikingOffUser(data.initiator)
    this.ssmForYouId = data.ssmForYouId
    this.ssmForYouPassword = data.ssmForYouPassword
    this.applicant = new CompanyStrikingOffUser(data.applicant)
    this.application = data.application ? new CompanyStrikingOffApplication(data.application) : null
    this.checklist = data.checklist ? new CompanyStrikingOffChecklist(data.checklist) : null
    this.registrarLetter = data.registrarLetter ? new CompanyStrikingOffRegistrarLetter(data.registrarLetter) : null
    this.waiverLetters = data.waiverLetters.map((d: CompanyStrikingOffWaiver) => {
      return new CompanyStrikingOffWaiver(d)
    })
    this.clearanceDisclaimerLetter = data.clearanceDisclaimerLetter.map((d: CompanyStrikingOffClearance) => {
      return new CompanyStrikingOffClearance(d)
    })
    this.uploadedDocuments = data.uploadedDocuments.map((d: CompanyStrikingOffDocument) => {
      return new CompanyStrikingOffDocument(d)
    })
    this.type = data.type
  }

  getRequestBody(): object {
    return {
      company_id: this.companyId,
      ssm_for_you_id: this.ssmForYouId,
      ssm_for_you_password: this.ssmForYouPassword,
      applicant_id: this.applicant.id,
      type: this.preparationData,
      // type: this.type.join(","),
    }
  }

  canSubmit(): boolean {
    return !StringUtil.isNullOrEmpty(this.companyId)
  }

  async create(repository: ReturnType<typeof useCompanyStrikingOffResolutionStore>): Promise<void> {
    if (!this.canSubmit()) {
      let error: Error = new Error()
      error.setForIncompleteData()
      throw error
    }

    let data = this.getRequestBody()
    const response = await repository.create(data)
    if (repository.error) {
      let error: Error = new Error()
      error.setForCUD()
      throw error
    }

    this.convertFromResponseDetails(response)
  }

  async update(repository: ReturnType<typeof useCompanyStrikingOffResolutionStore>): Promise<void> {
    if (!this.canSubmit() || StringUtil.isNullOrEmpty(this.id)) {
      let error: Error = new Error()
      error.setForIncompleteData()
      throw error
    }

    let data = this.getRequestBody()
    const response = await repository.update(this.id, data)
    if (repository.error) {
      let error: Error = new Error()
      error.setForCUD()
      throw error
    }

    this.convertFromResponseDetails(response)
  }

  async remove(repository: ReturnType<typeof useCompanyStrikingOffResolutionStore>): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.id)) {
      let error: Error = new Error()
      error.setForIncompleteData()
      throw error
    }

    const response = await repository.remove(this.id)
    if (repository.error) {
      let error: Error = new Error()
      error.setForCUD()
      throw error
    }

    return response
  }

  async retry(repository: ReturnType<typeof useCompanyStrikingOffResolutionStore>): Promise<void> {
    if (!this.id || this.status !== StatusConstants.CANCELLED) {
      let error: Error = new Error()
      error.setForIncompleteData()
      throw error
    }

    const application = new CompanyStrikingOffResolution(this)
    application.preparationData = this.preparationData || this.type
    application.status = StatusConstants.PAID

    await application.update(repository)

    if (application.status !== StatusConstants.PAID) {
      let error: Error = new Error()
      error.setForIncompleteData()
      throw error
    }

    this.cloneDetails(application)
    this.preparationData = application.type
  }

  // Utilities
  get isDeclarationInformationComplete(): boolean {
    return this.application?.isDeclarationInformationComplete ?? false
  }

  get uploadedManagementAccounts(): CompanyStrikingOffDocument[] {
    return this.uploadedDocuments.filter((document) => {
      return document.type === "management-account"
    })
  }

  get hasUploadedManagementAccount(): boolean {
    return this.uploadedManagementAccounts.length > 0
  }

  getResolutionSignatureProgress(
    role: "director" | "shareholder",
    requiredSigners: ReadonlyArray<{ email: string }>,
    currentUserEmail: string
  ) {
    const normalizeEmail = (email: string) => (email ?? "").trim().toLowerCase()

    const signedEmails = new Set(
      this.signatureGroups
        .filter((signature) => signature.group?.target === role)
        .map((signature) => normalizeEmail(signature.email))
        .filter(Boolean)
    )

    const pendingSigners = requiredSigners.filter((signer) => {
      return !signedEmails.has(normalizeEmail(signer.email))
    })

    const userEmail = normalizeEmail(currentUserEmail)
    const isComplete = requiredSigners.length > 0 && pendingSigners.length === 0

    const showSignatureProgress =
      this.status === StatusConstants.CONFIRMED ||
      this.status === StatusConstants.READY ||
      this.status === StatusConstants.COMPLETED

    const isWaitingForOthers =
      showSignatureProgress &&
      !!userEmail &&
      pendingSigners.length > 0 &&
      pendingSigners.every((signer) => {
        const email = normalizeEmail(signer.email)
        return !!email && email !== userEmail
      })

    return { isComplete, isWaitingForOthers }
  }

  hasCompletedMySignatures(
    userId: string,
    userEmail: string,
    directors: ReadonlyArray<{ email: string; isResignationInProgress: boolean }>,
    shareholders: ReadonlyArray<{ email: string }>
  ): boolean {
    const email = (userEmail ?? "").trim().toLowerCase()

    if (!userId || !email) {
      return false
    }

    const matchesEmail = (value?: string | null): boolean => {
      return (value ?? "").trim().toLowerCase() === email
    }

    const hasSignedRole = (role: "director" | "shareholder"): boolean => {
      return this.signatureGroups.some((signature) => {
        return signature.group?.target === role && matchesEmail(signature.email)
      })
    }

    const myRequiredSignatures: boolean[] = []

    if (directors.some((director) => !director.isResignationInProgress && matchesEmail(director.email))) {
      myRequiredSignatures.push(hasSignedRole("director"))
    }

    if (shareholders.some((shareholder) => matchesEmail(shareholder.email))) {
      myRequiredSignatures.push(hasSignedRole("shareholder"))
    }

    const declaration = this.application
    const declarationApplicantId = declaration?.applicantId || this.applicant.id
    const declarationApplicantEmail = declaration?.applicant?.email || this.applicant.email

    if (declarationApplicantId === userId || matchesEmail(declarationApplicantEmail)) {
      myRequiredSignatures.push(!!(declaration?.signatureId || declaration?.signature))
    }

    for (const letter of this.clearanceDisclaimerLetter) {
      if (letter.applicantId === userId || matchesEmail(letter.applicant?.email)) {
        myRequiredSignatures.push(!!(letter.signatureId || letter.signature))
      }
    }

    return myRequiredSignatures.length > 0 && myRequiredSignatures.every(Boolean)
  }

  get canUploadManagementAccount(): boolean {
    return (
      !!this.id && !!this.status && this.status !== StatusConstants.DRAFT && this.status !== StatusConstants.PENDING
    )
  }
}
