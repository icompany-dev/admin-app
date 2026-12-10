import { SdnBhdLegalDocumentController } from "./SdnBhdLegalDocumentController"
import { PaperOrientation } from "~/scripts/constants/Paper"
import type { CompanyStrikingOffResolution } from "~/scripts/models/CompanyStrikingOffResolution"
import { StatusConstants } from "~/scripts/constants/Status"
import { CurrentUser } from "~/scripts/utils/CurrentUser"
import { Director } from "~/scripts/models/Director"

export class StrikingOffProgressChecklistController extends SdnBhdLegalDocumentController {
  language = useLanguage()

  checklistProps: {
    companyId: string
    application: CompanyStrikingOffResolution
    isCoveringLetterInformationComplete: boolean
    isDeclarationInformationComplete: boolean
  }

  ssmForYouId = ref("")
  ssmForYouPassword = ref("")
  isSavingSsmForYou = ref(false)
  ssmForYouSaveError = ref("")

  checklistUserEmail = ref("")
  checklistSignerCompanyId = ref("")
  checklistDirectors = ref<{ email: string }[]>([])
  checklistShareholders = ref<{ email: string }[]>([])

  constructor(props: {
    companyId: string
    application: CompanyStrikingOffResolution
    isCoveringLetterInformationComplete: boolean
    isDeclarationInformationComplete: boolean
  }) {
    super("StrikingOffProgressChecklist", props.companyId, PaperOrientation.Portrait)
    this.checklistProps = props

    watch(
      () => props.companyId,
      (companyId) => this.loadChecklistSigners(companyId),
      { immediate: true }
    )

    watch(
      () => [props.application.id, props.application.ssmForYouId, props.application.ssmForYouPassword] as const,
      ([id, email, password], previous) => {
        const changedApplication = !previous || previous[0] !== id

        if (changedApplication || this.ssmForYouId.value === (previous[1] ?? "")) {
          this.ssmForYouId.value = email ?? ""
        }

        if (changedApplication || this.ssmForYouPassword.value === (previous[2] ?? "")) {
          this.ssmForYouPassword.value = password ?? ""
        }

        this.ssmForYouSaveError.value = ""
      },
      { immediate: true }
    )
  }

  async loadChecklistSigners(companyId: string): Promise<void> {
    this.checklistSignerCompanyId.value = ""

    if (!companyId) {
      return
    }

    try {
      const [user, directors, shareholders] = await Promise.all([
        CurrentUser.get(),
        useDirectorStore().fetchAllForCompany(companyId),
        useShareholderStore().fetchAllForCompany(companyId),
      ])

      if (this.checklistProps.companyId !== companyId) {
        return
      }

      this.checklistDirectors.value = directors
        .map((director: Director) => new Director(director))
        .filter((director: Director) => !director.isResignationInProgress)

      this.checklistShareholders.value = shareholders
      this.checklistUserEmail.value = user.email ?? ""
      this.checklistSignerCompanyId.value = companyId
    } catch {
      // Leave waiting badges hidden until the required signers are known.
    }
  }

  get isSsmForYouSaved(): boolean {
    const application = this.checklistProps.application

    return (
      this.isSsm4uAccountComplete &&
      this.ssmForYouId.value.trim() === application.ssmForYouId &&
      this.ssmForYouPassword.value === application.ssmForYouPassword
    )
  }

  get showReadOnlySsmForYou(): boolean {
    const status = this.checklistProps.application.status

    return !!status && status !== StatusConstants.PAID
  }

  async saveSsmForYou(): Promise<void> {
    const application = this.checklistProps.application

    if (!application.id || !this.isSsm4uAccountComplete || this.isSsmForYouSaved || this.isSavingSsmForYou.value) {
      return
    }

    const applicationId = application.id
    const email = this.ssmForYouId.value.trim()
    const password = this.ssmForYouPassword.value

    this.isSavingSsmForYou.value = true
    this.ssmForYouSaveError.value = ""

    try {
      const repository = useCompanyStrikingOffResolutionStore()

      await repository.update(applicationId, {
        ...application.getRequestBody(),
        ssm_for_you_id: email,
        ssm_for_you_password: password,
      })

      if (repository.error) {
        throw new Error("Unable to save SSM4U account.")
      }

      const currentApplication = this.checklistProps.application

      if (currentApplication.id === applicationId) {
        currentApplication.ssmForYouId = email
        currentApplication.ssmForYouPassword = password
      }
    } catch {
      if (this.checklistProps.application.id === applicationId) {
        this.ssmForYouSaveError.value = "Unable to save. Please try again."
      }
    } finally {
      this.isSavingSsmForYou.value = false
    }
  }

  canOpenSupportingItem(item: { actionLabel: string }): boolean {
    return item.actionLabel.length > 0
  }

  get checklistRegistrationNumber(): string {
    const registrationNumberNew = this.company.value.registrationNumberNew
    const registrationNumberOld = this.company.value.registrationNumberOld

    if (registrationNumberNew && registrationNumberOld) {
      return `${registrationNumberNew} (${registrationNumberOld})`
    }

    return registrationNumberNew || registrationNumberOld || ""
  }

  get coveringLetterItem() {
    const application = this.checklistProps.application
    const coveringLetter = application.registrarLetter
    let isComplete = !!(coveringLetter?.signatureId || coveringLetter?.signature)
    let statusLabel = isComplete ? "Signed" : "Pending signature"

    if (application.status === StatusConstants.PAID) {
      isComplete = this.checklistProps.isCoveringLetterInformationComplete
      statusLabel = isComplete ? "" : "Complete this"
    }

    return {
      id: "striking-off-covering-letter",
      title: "Covering Letter",
      description: "State the company’s reason for applying to strike off its name.",
      statusLabel: statusLabel,
      isComplete: isComplete,
    }
  }

  get declarationItem() {
    const application = this.checklistProps.application
    const declaration = application.application
    let isComplete = !!(declaration?.signatureId || declaration?.signature)
    let statusLabel = isComplete ? "Signed" : "Pending signature"
    let description = "Review the applicant’s particulars and sign the declaration supporting the application."

    if (application.status === StatusConstants.PAID) {
      isComplete = this.checklistProps.isDeclarationInformationComplete
      statusLabel = isComplete ? "" : "Complete this"
      description = "Review the applicant’s particulars and complete the declaration on both pages."
    }

    return {
      id: "striking-off-section-550",
      title: "Declaration by Applicant (Section 550)",
      description: description,
      statusLabel: statusLabel,
      isComplete: isComplete,
    }
  }

  get isSsm4uAccountComplete(): boolean {
    return this.ssmForYouId.value.trim().length > 0 && this.ssmForYouPassword.value.length > 0
  }

  get documentItems() {
    const application = this.checklistProps.application
    const signersLoaded = this.checklistSignerCompanyId.value === this.checklistProps.companyId
    const userEmail = signersLoaded ? this.checklistUserEmail.value.trim().toLowerCase() : ""

    const directors = application.getResolutionSignatureProgress(
      "director",
      signersLoaded ? this.checklistDirectors.value : [],
      userEmail
    )

    const shareholders = application.getResolutionSignatureProgress(
      "shareholder",
      signersLoaded ? this.checklistShareholders.value : [],
      userEmail
    )

    const isSigning = application.status === StatusConstants.CONFIRMED
    const declaration = this.declarationItem
    const applicantEmail = (application.application?.applicant?.email || application.applicant?.email || "")
      .trim()
      .toLowerCase()

    const waitingForApplicant =
      isSigning && !declaration.isComplete && !!userEmail && !!applicantEmail && applicantEmail !== userEmail

    const letters = application.clearanceDisclaimerLetter
    const unsignedLetters = letters.filter((letter) => !letter.signatureId && !letter.signature)
    const clearanceComplete = letters.length > 0 && unsignedLetters.length === 0

    const showClearanceProgress =
      application.status === StatusConstants.CONFIRMED ||
      application.status === StatusConstants.READY ||
      application.status === StatusConstants.COMPLETED

    const waitingForClearance =
      showClearanceProgress &&
      !!userEmail &&
      unsignedLetters.length > 0 &&
      unsignedLetters.every((letter) => {
        const signerEmail = (letter.applicant?.email ?? "").trim().toLowerCase()
        return !!signerEmail && signerEmail !== userEmail
      })

    return [
      {
        ...declaration,
        statusLabel: waitingForApplicant ? "Waiting for applicant signature" : "",
      },
      {
        id: "striking-off-dcr",
        title: "Directors’ Resolution",
        description: "Review the directors’ decision to apply for striking off and record their signatures.",
        statusLabel: directors.isWaitingForOthers ? "Waiting for other directors to sign" : "",
        isComplete: directors.isComplete,
      },
      {
        id: "striking-off-mcr",
        title: "Members’ Resolution",
        description: "Review the members’ consent to the striking off application and record their signatures.",
        statusLabel: shareholders.isWaitingForOthers ? "Waiting for other shareholders to sign" : "",
        isComplete: shareholders.isComplete,
      },
      {
        id: "striking-off-clearance-letter",
        title: "Clearance Letter",
        description: "Review and sign the company’s clearance and disclaimer letter to the company secretary.",
        statusLabel: waitingForClearance ? "Waiting for other applicants to sign" : "",
        isComplete: clearanceComplete,
      },
    ]
  }

  getChecklistPaperTags(
    showSsm4uInputs: boolean,
    supportingItems: ReadonlyArray<{ id: string; isComplete: boolean; statusLabel: string }>
  ): { id: string; label: string }[] {
    const application = this.checklistProps.application
    const tags: { id: string; label: string }[] = []

    if (this.checklistSignerCompanyId.value !== this.checklistProps.companyId) {
      return tags
    }

    const userEmail = this.checklistUserEmail.value.trim().toLowerCase()

    if (!userEmail) {
      return tags
    }

    const isCurrentUser = (email?: string | null): boolean => {
      return (email ?? "").trim().toLowerCase() === userEmail
    }

    const declaration = application.application
    const isApplicant = isCurrentUser(declaration?.applicant?.email || application.applicant?.email)

    if (application.status === StatusConstants.PAID) {
      if (!isApplicant) {
        return tags
      }

      if (showSsm4uInputs && !this.isSsmForYouSaved) {
        tags.push({ id: "striking-off-ssm4u", label: "Complete this" })
      }

      if (!this.checklistProps.isDeclarationInformationComplete) {
        tags.push({ id: "striking-off-section-550", label: "Complete this" })
      }

      const managementAccount = supportingItems.find((item) => {
        return item.id === "striking-off-management-account"
      })

      // The service sets this row's statusLabel when an upload is required.
      if (managementAccount && !managementAccount.isComplete && managementAccount.statusLabel) {
        tags.push({ id: managementAccount.id, label: "Upload document" })
      }

      return tags
    }

    if (application.status !== StatusConstants.CONFIRMED) {
      return tags
    }

    if (isApplicant && !declaration?.signatureId && !declaration?.signature) {
      tags.push({ id: "striking-off-section-550", label: "Sign here" })
    }

    const myDirectorEntries = this.checklistDirectors.value.filter((director) => isCurrentUser(director.email))
    const myShareholderEntries = this.checklistShareholders.value.filter((holder) => isCurrentUser(holder.email))

    if (myDirectorEntries.length > 0) {
      const progress = application.getResolutionSignatureProgress("director", myDirectorEntries, userEmail)

      if (!progress.isComplete) {
        tags.push({ id: "striking-off-dcr", label: "Sign here" })
      }
    }

    if (myShareholderEntries.length > 0) {
      const progress = application.getResolutionSignatureProgress("shareholder", myShareholderEntries, userEmail)

      if (!progress.isComplete) {
        tags.push({ id: "striking-off-mcr", label: "Sign here" })
      }
    }

    const myUnsignedClearance = application.clearanceDisclaimerLetter.some((letter) => {
      return isCurrentUser(letter.applicant?.email) && !letter.signatureId && !letter.signature
    })

    if (myUnsignedClearance) {
      tags.push({ id: "striking-off-clearance-letter", label: "Sign here" })
    }

    return tags
  }

  // Copywriting
  get managementAccountButtonLabel(): string {
    return this.language.isMalay() ? "Sediakan" : "Prepare"
  }

  get uploadManagementAccountPlaceholder(): string {
    return this.language.isMalay() ? "Muat Naik Akaun Pengurusan" : "Upload Management Account"
  }
}
