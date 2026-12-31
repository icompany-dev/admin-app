import { CompanyBankAccountOpening } from "~/scripts/models/CompanyBankAccountOpening"
import { ResolutionController } from "./ResolutionController"
import { StringUtil } from "~/scripts/utils/String"
import { Company } from "~/scripts/models/Company"
import { BankBranch } from "~/scripts/models/BankBranch"
import { Bank } from "~/scripts/models/Bank"
import { ObjectUtil } from "~/scripts/utils/Object"
import { Director } from "~/scripts/models/Director"
import { CompanyBankSignatory } from "~/scripts/models/CompanyBankSignatory"
import type { User } from "~/scripts/models/User"
import { OnlineBanking } from "~/scripts/types/banks/OnlineBanking"
import type { IPropsResolutionDocument } from "~/scripts/props/PropsResolutionDocument"
import { BankConstants } from "~/scripts/constants/Banks"
import type { State } from "~/scripts/models/Location"
import { PublicBankApplicationDetails } from "~/scripts/types/banks/PublicBankApplicationDetails"
import { SignatureItem } from "~/scripts/types/SignatureItem"
import { SelectOption } from "~/scripts/types/SelectOption"
import { NumberToWords } from "~/scripts/utils/Number"

export class DcrBankAccountOpeningPublicBankController extends ResolutionController<CompanyBankAccountOpening> {
  companyBankAccountOpeningRepository = useCompanyBankAccountOpeningStore()
  companyRepository = useCompanyStore()
  documentTemplateRepository = useDocumentTemplateStore()
  bankRepository = useBankStore()

  private bankId: string = BankConstants.PUBLIC_BANK_DETAIL.id
  bank = ref<Bank>(new Bank())
  bankBranches = ref<BankBranch[]>([])

  directors = ref<Director[]>([])
  directorUsers = ref<User[]>([])
  signatories = ref<CompanyBankSignatory[]>([])

  selectedBranchId: Ref<string> = ref<string>("")
  onlineAccessPersons: Ref<OnlineBanking[]> = ref<OnlineBanking[]>([])

  signatoryPlaceholders = ref<CompanyBankSignatory[]>([])

  isShowBranchOptions: Ref<boolean> = ref<boolean>(false)
  searchBranch: Ref<string> = ref<string>("")

  contentPageCount: number = 2
  additionalCssClass: string = "resolution dcr-public-bank"

  private contentSignatories: CompanyBankSignatory[] | null = null
  private contentOnlineBanking: OnlineBanking[] | null = null

  publicBankApplicationDetails = ref<PublicBankApplicationDetails>(new PublicBankApplicationDetails())

  constructor(props: IPropsResolutionDocument<CompanyBankAccountOpening>, emitEvents: any | null) {
    super(
      props.companyId,
      props.applicationId,
      props.application,
      CompanyBankAccountOpening,
      props.isInPreviewMode,
      true,
      false,
      props.showWatermark,
      props.watermarkText,
      emitEvents
    )

    this.signatureStartOnPage.value = 2
    this.maxSignatureOnFirstPage.value = 4
    this.maxSignatureOnOtherPages.value = 6

    this.signatoryPlaceholders.value = [new CompanyBankSignatory()]
  }

  async fetchApplication(id: string): Promise<void> {
    let response = await this.companyBankAccountOpeningRepository.fetch(id)
    if (!this.companyBankAccountOpeningRepository.error && response !== null) {
      this.application.value = new CompanyBankAccountOpening(response)

      let companyRepository = useCompanyStore()
      let companyResponse = await companyRepository.fetch(this.application.value.companyId)
      this.application.value.company = new Company(companyResponse)

      this.publicBankApplicationDetails.value = new PublicBankApplicationDetails(
        this.application.value.publicBankApplicationDetails
      )

      this.selectedBranchId.value = this.application.value.bankBranchId
      this.setContent()
      this.initializeData()
    }
  }

  async setApplication(): Promise<void> {
    if (this.application.value && !StringUtil.isNullOrEmpty(this.application.value.id)) {
      return
    }

    this.application.value = new CompanyBankAccountOpening()
    this.application.value.companyId = this.companyId.value

    let response = await this.companyRepository.fetch(this.companyId.value)
    if (!this.companyRepository.error) {
      this.application.value.company = new Company(response)
    }

    this.application.value.signatoryType = "any-two"
    this.application.value.bankId = this.bankId
    // Set bank on application if already fetched
    if (this.bank.value?.id) {
      this.application.value.bank = this.bank.value
    }
    this.initializeData()
  }

  async fetchDocumentTemplate(): Promise<void> {
    // do nothing
  }

  override async updateApplicationContent(updatedApplicationData: CompanyBankAccountOpening): Promise<void> {
    if (!this.application.value) {
      this.application.value = new CompanyBankAccountOpening()
    }

    this.application.value.cloneDetails(updatedApplicationData)
    this.setContent()
    await this.getPersonsToSign()
  }

  setContent(): void {
    if (!this.application.value) {
      return
    }

    if (
      this.application.value.publicBankApplicationDetails === null ||
      StringUtil.isNullOrEmpty(this.application.value.publicBankApplicationDetails.selectedAccountType)
    ) {
      this.publicBankApplicationDetails.value.selectedAccountType = "conventional"
    } else {
      this.publicBankApplicationDetails.value = new PublicBankApplicationDetails(
        this.application.value.publicBankApplicationDetails
      )
    }

    this.selectedBranchId.value = this.application.value.bankBranchId

    if (this.contentSignatories !== this.application.value.signatories) {
      this.signatoryPlaceholders.value = this.application.value.signatories.map((s: CompanyBankSignatory) => {
        return new CompanyBankSignatory(s)
      })
      if (this.signatoryPlaceholders.value.length === 0) {
        this.signatoryPlaceholders.value = this.directors.value.map((d: Director) => {
          let signatory = new CompanyBankSignatory()
          signatory.name = d.name
          signatory.identification = d.identification
          signatory.type = d.identificationType || "ic"
          signatory.designation = "DIRECTOR"
          signatory.role = "maker"
          signatory.email = d.email
          signatory.phone = d.phone
          return signatory
        })
      }
      // Keep local blank rows across preview toggles and repeated setContent calls.
      if (this.signatoryPlaceholders.value.length > 0) {
        this.contentSignatories = this.application.value.signatories
      }
    }

    if (this.contentOnlineBanking !== this.application.value.onlineBanking) {
      this.onlineAccessPersons.value = this.application.value.onlineBanking.map((person: OnlineBanking) => {
        return new OnlineBanking(person)
      })
      if (this.onlineAccessPersons.value.length === 0) {
        this.onlineAccessPersons.value = this.directors.value.map((d: Director) => {
          return new OnlineBanking({
            name: d.name,
            identification: d.identification,
            designation: "DIRECTOR",
            role: "authoriser",
          })
        })
      }
      if (this.onlineAccessPersons.value.length > 0) {
        this.contentOnlineBanking = this.application.value.onlineBanking
      }
    }
  }

  async otherDataInitiation(): Promise<void> {
    await Promise.all([this.fetchBank(), this.fetchDirectors()])
  }

  async fetchDirectors(): Promise<void> {
    try {
      let response = await this.directorRepository.fetchAllForCompany(this.companyId.value)
      this.directors.value = response.map((d: Director) => {
        return new Director(d)
      })
    } catch (e) {
      console.error("Failed to fetch directors:", e)
    }
  }

  async fetchBank(): Promise<void> {
    try {
      let response = await this.bankRepository.fetch(this.bankId)
      if (!this.bankRepository.error && response) {
        this.bank.value = new Bank(response)
        if (this.application.value) {
          this.application.value.bank = this.bank.value
        }

        this.bankBranches.value = this.bank.value.branches.map((b: BankBranch) => {
          return new BankBranch(b)
        })

        this.bankBranches.value = ObjectUtil.sort<BankBranch>(this.bankBranches.value, "stateId", "asc")
      }
    } catch (e) {
      console.error("Failed to fetch bank:", e)
    }
  }

  onAddSignatory(isOnlinePerson: boolean = false): void {
    if (this.isInPreviewMode.value) {
      return
    }

    if (isOnlinePerson) {
      this.onlineAccessPersons.value.push(new OnlineBanking({ role: "authoriser" }))
    } else {
      let signatory = new CompanyBankSignatory()
      signatory.role = "maker"
      this.signatoryPlaceholders.value.push(signatory)
    }
  }

  onRemoveSignatory(index: number): void {
    if (this.isInPreviewMode.value) {
      return
    }

    this.signatoryPlaceholders.value.splice(index, 1)
    this.onCompanySignatoryChanged()
  }

  onRemoveOnlinePerson(index: number): void {
    if (this.isInPreviewMode.value) {
      return
    }

    this.onlineAccessPersons.value.splice(index, 1)
    this.onOnlineBankingChanged()
  }

  onCompanySignatoryChanged(): void {
    if (!this.application.value || this.isInPreviewMode.value) {
      return
    }

    const hasIncomplete = this.signatoryPlaceholders.value.some((signatory: CompanyBankSignatory) => {
      return !signatory.canCreate()
    })

    if (hasIncomplete) {
      return
    }

    this.application.value.signatories = this.signatoryPlaceholders.value
      .filter((s: CompanyBankSignatory) => s.canCreate())
      .map((s: CompanyBankSignatory) => new CompanyBankSignatory(s))
    this.contentSignatories = this.application.value.signatories
    this.emitEvents("updated")
  }

  onOnlineBankingChanged(): void {
    if (!this.application.value || this.isInPreviewMode.value) {
      return
    }
    this.application.value.onlineBanking = this.onlineAccessPersons.value
      .filter(
        (person: OnlineBanking) =>
          !StringUtil.isNullOrEmpty(person.name) && !StringUtil.isNullOrEmpty(person.identification)
      )
      .map((person: OnlineBanking) => new OnlineBanking(person))
    this.contentOnlineBanking = this.application.value.onlineBanking
    this.emitEvents("updated")
  }

  onSignatoryNameChange(signatory: CompanyBankSignatory): void {
    if (this.isInPreviewMode.value) {
      return
    }

    signatory.name = (signatory.name ?? "").trim().toUpperCase()
    let director = this.directors.value.find((d: Director) => (d.name ?? "").toUpperCase() === signatory.name)
    signatory.identification = director?.identification ?? ""
    signatory.type = director?.identificationType || "ic"
    signatory.designation = director ? "DIRECTOR" : ""
    signatory.nationality = director?.identificationType === "ic" ? "MALAYSIA" : ""
    signatory.email = director?.email ?? ""
    signatory.phone = director?.phone ?? ""
    signatory.role = "maker"
    this.onCompanySignatoryChanged()
  }

  onOnlinePersonNameChange(person: OnlineBanking): void {
    if (this.isInPreviewMode.value) {
      return
    }

    person.name = person.name.trim().toUpperCase()
    let director = this.directors.value.find((d: Director) => (d.name ?? "").toUpperCase() === person.name)
    person.identification = director?.identification ?? ""
    person.designation = director ? "DIRECTOR" : ""
    person.role = "authoriser"
    this.onOnlineBankingChanged()
  }

  directorDataList(signatoryName: string, isOnlinePerson: boolean = false): string[] {
    const people = isOnlinePerson ? this.onlineAccessPersons.value : this.signatoryPlaceholders.value
    let selectedNames = people
      .filter((person) => person.name !== signatoryName)
      .map((person) => (person.name ?? "").toUpperCase())
    return this.directors.value
      .map((d: Director) => d.name)
      .filter((name): name is string => typeof name === "string" && name.length > 0)
      .filter((name) => !selectedNames.includes(name.toUpperCase()))
  }

  isReadOnlyField(signatory: CompanyBankSignatory | OnlineBanking): boolean {
    return this.directors.value.some(
      (d: Director) => (d.name ?? "").toUpperCase() === (signatory.name ?? "").toUpperCase()
    )
  }

  getOtherDetails(): any {
    if (!this.application.value) {
      return null
    }

    return this.publicBankApplicationDetails.value
  }

  getSigningConditionRows(): SelectOption[] {
    let count = 2

    // Preview uses two placeholder authorised persons.
    if (!this.isInPreviewMode.value && this.application.value) {
      count = this.signatoryPlaceholders.value.length
    }

    return Array.from({ length: count }, (_, index) => {
      const number = index + 1
      const numberInWords = NumberToWords.apply(number)
      const signingMethod = number === 1 ? "SOLELY" : "JOINTLY"

      return new SelectOption(
        number,
        `any-${numberInWords.toLowerCase()}`,
        `Any ${numberInWords.toUpperCase()} of the above Authorised Persons to sign ${signingMethod}`
      )
    })
  }

  onSelectedAccountTypeChanged(): void {
    if (this.isInPreviewMode.value) {
      return
    }
    if (!this.application.value) {
      return
    }

    this.emitEvents("updated")
  }

  onOtherConditionChange(): void {
    if (this.isInPreviewMode.value) {
      return
    }
    if (!this.application.value) {
      return
    }

    this.emitEvents("updated")
  }

  onSignatoryTypeChanged(selectedValue: string): void {
    if (this.isInPreviewMode.value) {
      return
    }

    if (!this.application.value) {
      return
    }

    this.application.value.signatoryType = selectedValue
    this.emitEvents("updated")
  }

  isSignatoryTypeSelected(type: string): boolean {
    if (!this.application.value || StringUtil.isNullOrEmpty(this.application.value.signatoryType)) {
      return false
    }

    return this.application.value.signatoryType === type
  }

  onSelectedBranchChanged(): void {
    if (this.isInPreviewMode.value) {
      return
    }

    if (!this.application.value) {
      return
    }

    this.application.value.bankBranchId = this.selectedBranchId.value
    this.emitEvents("updated")
  }

  override getApplication(): CompanyBankAccountOpening | null {
    if (this.application.value) {
      this.application.value.signatories = this.getSignatories()
      this.application.value.onlineBanking = this.getAuthorisedPersonsForOnlineBanking()
      this.contentSignatories = this.application.value.signatories
      this.contentOnlineBanking = this.application.value.onlineBanking
    }
    return super.getApplication()
  }

  totalPages(): number {
    const secretaryCount = 1

    if (this.directorRepository.isLoading || this.signatureItems.value.length <= 0) {
      return this.contentPageCount
    }

    const maxFirstPage = this.signatoryPlaceholders.value.length <= 2 ? this.maxSignatureOnFirstPage.value : 2

    const signaturePages = Math.ceil(
      (this.signatureItems.value.length + secretaryCount - maxFirstPage) / this.maxSignatureOnOtherPages.value
    )

    return this.contentPageCount + signaturePages
  }

  getSignatureOnCurrentPage(page: number): SignatureItem[] {
    if (page < this.signatureStartOnPage.value) {
      return []
    }

    const maxFirstPage = this.signatoryPlaceholders.value.length <= 2 ? this.maxSignatureOnFirstPage.value : 2

    if (page === this.signatureStartOnPage.value) {
      return this.signatureItems.value.slice(0, maxFirstPage)
    }

    const offsetPage = this.signatureStartOnPage.value + 1
    const skip = (page - offsetPage) * this.maxSignatureOnOtherPages.value + maxFirstPage
    const lastIndex = Math.min(this.signatureItems.value.length, skip + this.maxSignatureOnOtherPages.value)

    return this.signatureItems.value.slice(skip, lastIndex)
  }

  getSecretarySignatureItem(): SignatureItem {
    return new SignatureItem(null, false, false, false, "COMPANY SECRETARY", "", "Company Secretary", false)
  }

  handleEnlargedSignaturePad(isEnlarged: any): void {
    if (isEnlarged) {
      document.body.classList.add("no-scroll")
    } else {
      document.body.classList.remove("no-scroll")
    }
  }

  pageRangeForSignatures(): number[] {
    let startRange = this.contentPageCount + 1
    let length = this.totalPages() - this.contentPageCount
    return Array.from({ length: length }, (_, i) => i + startRange)
  }

  getBranchId(): string {
    return this.selectedBranchId.value
  }

  getAuthorisedPersonsForOnlineBanking(): OnlineBanking[] {
    if (!this.application.value) {
      return []
    }

    return this.onlineAccessPersons.value
      .filter(
        (person: OnlineBanking) =>
          !StringUtil.isNullOrEmpty(person.name) && !StringUtil.isNullOrEmpty(person.identification)
      )
      .map((person: OnlineBanking) => new OnlineBanking(person))
  }

  getSignatoryType(): string {
    if (!this.application.value) {
      return ""
    }

    return this.application.value.signatoryType ?? ""
  }

  getSignatories(): CompanyBankSignatory[] {
    if (!this.application.value) {
      return []
    }

    return this.signatoryPlaceholders.value
      .filter((s: CompanyBankSignatory) => s.canCreate())
      .map((s: CompanyBankSignatory) => new CompanyBankSignatory(s))
  }

  getBranchesInState(stateId: number): BankBranch[] {
    let branches: BankBranch[] = this.bankBranches.value.filter((b: BankBranch) => {
      return (
        b.stateId === stateId &&
        (StringUtil.isNullOrEmpty(this.searchBranch.value) ||
          b.name.toLowerCase().includes(this.searchBranch.value.toLowerCase()) ||
          b.state.name.toLowerCase().includes(this.searchBranch.value.toLowerCase()))
      )
    })

    return ObjectUtil.sort<BankBranch>(branches, "name", "asc")
  }

  onBranchOptionClicked(): void {
    if (this.isInPreviewMode.value) {
      return
    }

    this.isShowBranchOptions.value = !this.isShowBranchOptions.value
    this.searchBranch.value = ""
  }

  onBranchOptionSelected(branchId: string): void {
    if (this.isInPreviewMode.value || !this.application.value) {
      return
    }

    this.selectedBranchId.value = branchId
    this.application.value.bankBranchId = branchId
    this.isShowBranchOptions.value = false
    this.searchBranch.value = ""
    this.onSelectedBranchChanged()
  }

  get loaderLabel(): string {
    return "Preparing Your"
  }

  get loaderSublabel(): string {
    return "Resolution"
  }

  get branchStates(): State[] {
    let states = this.bankBranches.value
      .filter((b: BankBranch) => {
        return (
          StringUtil.isNullOrEmpty(this.searchBranch.value) ||
          b.name.toLowerCase().includes(this.searchBranch.value.toLowerCase()) ||
          b.state.name.toLowerCase().includes(this.searchBranch.value.toLowerCase())
        )
      })
      .map((b: BankBranch) => {
        return b.state
      })

    let uniqueStates: State[] = []
    states.forEach((s: State) => {
      if (!uniqueStates.some((us: State) => us.id === s.id)) {
        uniqueStates.push(s)
      }
    })

    return ObjectUtil.sort<State>(uniqueStates, "name", "asc")
  }

  get selectedBranch(): BankBranch | null {
    if (!this.application.value || StringUtil.isNullOrEmpty(this.application.value.bankBranchId)) {
      return null
    }

    let branch = this.bankBranches.value.find((b: BankBranch) => {
      return b.id === this.application.value?.bankBranchId
    })

    return branch ?? null
  }

  get selectedBranchName(): string {
    return this.selectedBranch?.name ?? "YOUR SELECTED BRANCH"
  }

  get isBranchPlaceholder(): boolean {
    return this.selectedBranch === null
  }

  get constitutionResolutionTitle(): string {
    return this.hasConstitution
      ? `COMPANY'S CONSTITUTION`
      : "PARAGRAPH 15 OF THE THIRD SCHEDULE OF THE COMPANIES ACT 2016"
  }

  override resolutionDate(): string {
    return this.application.value?.bankDocumentDateLabel ?? "To be determined"
  }
}
