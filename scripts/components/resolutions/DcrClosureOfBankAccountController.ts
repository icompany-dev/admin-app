import { CompanyBankAccountClosure } from "~/scripts/models/CompanyBankAccountClosure"
import { Company } from "~/scripts/models/Company"
import { DocumentTemplate } from "~/scripts/models/DocumentTemplate"
import { ResolutionController } from "./ResolutionController"
import type { IPropsResolutionDocument } from "~/scripts/props/PropsResolutionDocument"
import { StringUtil } from "~/scripts/utils/String"
import { Error } from "~/scripts/library/Error"
import { TemplateProcessor } from "~/scripts/library/TemplateProcessor"
import { Shareholder } from "~/scripts/models/Shareholder"
import { CompanyBank } from "~/scripts/models/CompanyBank"
import { Filter } from "~/scripts/library/Filter"
import { Bank } from "~/scripts/models/Bank"
import { BankBranch } from "~/scripts/models/BankBranch"
import { ObjectUtil } from "~/scripts/utils/Object"
import type { State } from "~/scripts/models/Location"
import { StatusConstants } from "~/scripts/constants/Status"
import { PropsResolution } from "~/scripts/props/PropsResolution"
import type { SignatureItem } from "~/scripts/types/SignatureItem"
import { PdfPaperUtil } from "~/scripts/utils/PdfPaper"

export class DcrClosureOfBankAccountController extends ResolutionController<CompanyBankAccountClosure> {
  companyBankAccountClosureRepository = useCompanyBankAccountClosureStore()
  companyRepository = useCompanyStore()
  documentTemplateRepository = useDocumentTemplateStore()
  language = useLanguage()

  banks: Ref<Bank[]> = ref<Bank[]>([])
  bankBranchSearchText: Ref<string> = ref<string>("")
  showBranchOption: Ref<boolean> = ref<boolean>(false)

  companyBankId: Ref<string | null> = ref<string | null>(null)
  companyBank = ref<CompanyBank | null>(null)

  shareholders = ref<Shareholder[]>([])

  companyBanks = ref<CompanyBank[]>([])

  documentTemplate = ref<DocumentTemplate>(new DocumentTemplate())
  pages = ref<string[]>([])

  originalTemplateContent: string = ""

  private documentTemplateId: string = "bfbad03b-45fe-41fb-a9d2-6cc6f7f8372b"

  constructor(props: IPropsResolutionDocument<CompanyBankAccountClosure>, emitEvents: any | null) {
    super(
      props.companyId,
      props.applicationId,
      props.application,
      CompanyBankAccountClosure,
      props.isInPreviewMode,
      true,
      false,
      props.showWatermark,
      props.watermarkText,
      emitEvents
    )

    this.isDcr.value = true
    this.signatureStartOnPage.value = 1
    this.maxSignatureOnFirstPage.value = 2
    this.maxSignatureOnOtherPages.value = 6
    this.companyBankId.value = props.companyBankId ?? props.application?.companyBankId ?? null

    this.initializeResolution(props.isInPreviewMode)
  }

  async setCompanyBankId(companyBankId: string | null): Promise<void> {
    this.companyBankId.value = companyBankId

    if (this.application.value) {
      this.application.value.companyBankId = companyBankId
    }

    await this.fetchCompanyBank()

    if (!StringUtil.isNullOrEmpty(this.originalTemplateContent)) {
      this.setContent()
    }
  }

  async setApplicationId(id: string | null): Promise<void> {
    this.applicationId.value = id ?? ""

    if (StringUtil.isNullOrEmpty(id)) {
      await this.setApplication()
    } else {
      await this.fetchApplication(id ?? "")
    }

    if (!StringUtil.isNullOrEmpty(this.originalTemplateContent)) {
      this.setContent()
    }
  }

  async fetchApplication(id: string): Promise<void> {
    let response = await this.companyBankAccountClosureRepository.fetch(id)

    if (!this.companyBankAccountClosureRepository.error && response !== null) {
      this.application.value = new CompanyBankAccountClosure(response)
      this.applicationId.value = id
      this.companyBankId.value = this.application.value.companyBankId ?? this.companyBankId.value

      this.initializeData()
    }
  }

  async setApplication(): Promise<void> {
    if (this.application.value && !StringUtil.isNullOrEmpty(this.application.value.id)) {
      return
    }

    this.application.value = new CompanyBankAccountClosure()
    this.application.value.companyId = this.companyId.value
    this.application.value.companyBankId = this.companyBankId.value

    let response = await this.companyRepository.fetch(this.companyId.value)
    if (!this.companyRepository.error) {
      this.application.value.company = new Company(response)
    }

    this.initializeData()
  }

  lockDocumentEdit(application?: CompanyBankAccountClosure): void {
    if (application) {
      this.application.value = new CompanyBankAccountClosure(application)
    }

    if (!this.application.value) {
      return
    }

    this.application.value.status = StatusConstants.CONFIRMED
    this.setContent()
  }

  async fetchDocumentTemplate(): Promise<void> {
    try {
      let response = await this.documentTemplateRepository.fetch(this.documentTemplateId)
      if (this.documentTemplateRepository.error) {
        throw this.documentTemplateRepository.error
      }

      this.documentTemplate.value = new DocumentTemplate(response)
      this.originalTemplateContent = this.documentTemplate.value.content
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let errorMessage: Error = new Error()
        errorMessage.setForFetch()
        errorMessage.handle()
      }
    }
  }

  async otherDataInitiation(): Promise<void> {
    let promises = [this.fetchShareholders(), this.fetchCompanyBanks(), this.fetchBanks()]

    if (!StringUtil.isNullOrEmpty(this.companyBankId.value)) {
      promises.push(this.fetchCompanyBank())
    }

    await Promise.all(promises)
  }

  async fetchShareholders(): Promise<void> {
    let response = await this.shareholderRepository.fetchAllForCompany(this.companyId.value)
    this.shareholders.value = response.map((d: Shareholder) => {
      return new Shareholder(d)
    })
  }

  async fetchCompanyBanks(): Promise<void> {
    let repository = useCompanyBankStore()
    let filter = new Filter()
    filter.companyId = this.companyId.value
    filter.takeAll = true

    let response = await repository.fetchAll(filter)
    this.companyBanks.value = response.data.map((d: any) => {
      return new CompanyBank(d)
    })
  }

  async fetchCompanyBank(): Promise<void> {
    if (!this.companyBankId.value || StringUtil.isNullOrEmpty(this.companyBankId.value)) {
      this.companyBank.value = null
      return
    }

    let repository = useCompanyBankStore()
    let response = await repository.fetch(this.companyBankId.value)
    if (!repository.error && response) {
      this.companyBank.value = new CompanyBank(response)
    }
  }

  async fetchBanks(): Promise<void> {
    let repository = useBankStore()
    let filter = new Filter()
    filter.takeAll = true

    let response = await repository.fetchAll(filter)
    this.banks.value = response.data.map((d: any) => {
      return new Bank(d)
    })

    this.banks.value = ObjectUtil.sort<Bank>(this.banks.value, "name", "asc")
  }

  setContent(): void {
    if (
      this.application.value &&
      this.companyBanks.value.length > 1 &&
      (StringUtil.isNullOrEmpty(this.application.value.transferToBeneficiary) ||
        this.application.value.transferToBeneficiary === "-")
    ) {
      this.application.value.transferToBeneficiary = this.companyName()
    }

    this.resolutionContent.value = this.getContent()
  }

  override isSignatureEditable(group: string): boolean {
    if (!this.application.value || this.application.value.status !== StatusConstants.READY) {
      return false
    }

    return super.isSignatureEditable(group)
  }

  getBankNameOptions(): string {
    if (this.companyBank.value !== null) {
      return this.companyBank.value.bank.name.toUpperCase()
    }

    if (this.isInPreviewMode.value || !this.application.value) {
      return '<span class="value-placeholder">BANK NAME</span>'
    }

    if (this.isDocumentEditable()) {
      if (this.bankNames.length <= 0) {
        return ""
      }

      if (this.bankNames.length === 1) {
        return this.bankNames[0].toUpperCase()
      }

      let options = this.bankNames.map((bankName: string) => {
        let selected = this.application.value && this.application.value.bankName === bankName ? "selected" : ""

        return `
          <option value="${bankName}" ${selected}>
            ${bankName}
          </option>
        `
      })

      return `
        <select name='bankName' id='bankName' placeholder='Select Your Bank' class='form-control in-resolution bank-name'>
          <option></option>
          ${options.join("")}
        </select>
      `
    }

    return this.application.value.bankName
  }

  getBranchOptions(): string {
    if (this.companyBank.value !== null) {
      return this.companyBank.value.bankBranch.name.toUpperCase()
    }

    if (this.isInPreviewMode.value || !this.application.value) {
      return '<span class="value-placeholder">BRANCH NAME</span>'
    }

    if (this.isDocumentEditable()) {
      if (this.bankBranches.length <= 0) {
        return ""
      }

      if (this.bankBranches.length === 1) {
        return this.bankBranches[0].toUpperCase()
      }

      if (this.bankBranches.length <= 5 || this.companyBanks.value.length > 0) {
        let options = this.bankBranches.map((branchName: string) => {
          let selected = this.application.value && this.application.value.bankBranch === branchName ? "selected" : ""

          return `
          <option value="${branchName}" ${selected}>
          ${branchName}
          </option>
          `
        })

        return `
        <select name='bankBranch' id='bankBranch' placeholder='Select Your Branch' class='form-control in-resolution bank-branch'>
        ${options.join("")}
        </select>
        `
      }

      let content: string[] = []

      let states = this.selectedBank?.branches.map((b: BankBranch) => {
        return b.state
      })
      let uniqueStates = new Set(states)
      let orderedStates = ObjectUtil.sort<State>(Array.from(uniqueStates), "name", "asc")

      let stateIds = new Set(
        orderedStates.map((d: State) => {
          return d.id
        })
      )

      stateIds.forEach((stateId: number) => {
        let branchesInState = this.selectedBank?.branches.filter((b: BankBranch) => {
          return b.stateId === stateId
        })

        if (branchesInState.length <= 0) {
          return
        }

        branchesInState = ObjectUtil.sort<BankBranch>(branchesInState, "name", "asc")
        let addedNames: string[] = []

        let stateName = branchesInState[0].state.name
        let options = branchesInState
          .map((b: BankBranch) => {
            if (
              !StringUtil.isNullOrEmpty(this.bankBranchSearchText.value) &&
              !StringUtil.contains(b.name, this.bankBranchSearchText.value) &&
              !StringUtil.contains(stateName, this.bankBranchSearchText.value)
            ) {
              return ""
            }

            if (StringUtil.inArray(b.name.trim(), addedNames)) {
              return ""
            }

            addedNames.push(b.name.trim())

            return `<span id='${b.name}' class='branch-to-select dropdown-item'>${b.name}</span>`
          })
          .filter((s: string) => {
            return !StringUtil.isNullOrEmpty(s)
          })

        options = [...new Set(options)]

        if (options.length <= 0) {
          return
        }

        content.push(`
        <span class='dropdown-divider'>${stateName}</span>
        ${options.join("")}
      `)
      })

      let selectedValue = StringUtil.isNullOrEmpty(this.application?.value?.bankBranch ?? "")
        ? "YOUR SELECTED BRANCH"
        : (this.application.value?.bankBranch ?? "")

      let placeholderClass = StringUtil.isNullOrEmpty(this.application?.value?.bankBranch ?? "")
        ? "value-placeholder"
        : ""

      let showClass = this.showBranchOption.value ? "show" : ""
      let visibleClass = this.showBranchOption.value ? "dropdown-visible" : ""

      return `
      <div class='searchable-dropdown branch-select ${visibleClass}'>
        <div class='selected-value dropdown'>
          <span class='selected-value-name ${placeholderClass}'>${selectedValue}</span>
          <i class='fa-solid fa-caret-down ${this.showBranchOption.value ? "rotate" : ""}'></i>
        </div>
        <div class='dropdown-menu ${showClass}'>
          <input type='text' class='form-control search-field' value='${this.bankBranchSearchText.value}'>
          ${content.join("")}
        </div>
      </div>
    `
    }

    return this.application.value.bankBranch
  }

  getBankAccountNumberOption(): string {
    if (this.companyBank.value !== null) {
      return this.companyBank.value.accountNumber
    }

    if (this.isInPreviewMode.value || !this.application.value) {
      return '<span class="value-placeholder">BANK ACCOUNT NUMBER</span>'
    }

    if (this.isDocumentEditable()) {
      if (this.bankAccountNumbers.length <= 0) {
        return `
          <input 
            type='text' 
            class='form-control in-resolution bank-account-no' 
            name='bankAccountNo'
            id='bankAccountNo' 
            placeholder='Your Bank Account'
            value='${this.application.value.bankAccountNo}'>
        `
      }

      if (this.bankAccountNumbers.length === 1) {
        return this.bankAccountNumbers[0]
      }

      let options = this.bankAccountNumbers.map((bankAccountNumber: string) => {
        let selected =
          this.application.value && this.application.value.bankAccountNo === bankAccountNumber ? "selected" : ""

        return `
          <option value="${bankAccountNumber}" ${selected}>
            ${bankAccountNumber}
          </option>
        `
      })

      return `
        <select name='bankAccountNo' id='bankAccountNo' placeholder='Select Your Bank Account' class='form-control in-resolution bank-account-no'>
          ${options.join("")}
        </select>
      `
    }

    return this.application.value.bankAccountNo
  }

  getBankName(): string {
    if (this.companyBank.value !== null) {
      return this.companyBank.value.bank.name.toUpperCase()
    }

    if (!this.application.value || StringUtil.isNullOrEmpty(this.application.value.bankName)) {
      return "<span class='value-placeholder'>BANK NAME</span>"
    }

    return this.application.value.bankName.toUpperCase()
  }

  getBankAccountNumber(): string {
    if (this.companyBank.value !== null) {
      return this.companyBank.value.accountNumber
    }

    if (!this.application.value || StringUtil.isNullOrEmpty(this.application.value.bankAccountNo)) {
      return "<span class='value-placeholder'>BANK ACCOUNT NUMBER</span>"
    }

    return this.application.value.bankAccountNo
  }

  getTransferToBeneficiaryOptions(): string {
    if (this.isInPreviewMode.value || !this.application.value) {
      return "<span class='value-placeholder'>NAME OF ACCOUNT TO TRANSFER TO</span>"
    }

    if (this.isDocumentEditable()) {
      if (this.companyBanks.value.length > 1) {
        return this.companyName()
      }

      let options = this.shareholders.value.map((s: Shareholder) => {
        let selected =
          this.application.value && this.application.value.transferToBeneficiary === s.fullName() ? "selected" : ""

        return `
          <option value='${s.fullName()}' ${selected}>
            ${s.fullName()}
          </option>
        `
      })

      return `
        <select name='transferToBeneficiary' id='transferToBeneficiary' class='form-control in-resolution'>
          <option selected disabled>
            CHOOSE BENEFICIARY
          </option>
          ${options.join("")}
        </select>
      `
    }

    return this.application.value.transferToBeneficiary
  }

  getTransferDestinationBanks(): CompanyBank[] {
    const closingBankId = this.application.value?.companyBankId || this.companyBankId.value
    const closingAccountNumber = this.application.value?.bankAccountNo ?? ""

    return this.companyBanks.value.filter((companyBank: CompanyBank) => {
      if (!StringUtil.isNullOrEmpty(closingBankId ?? "")) {
        return companyBank.id !== closingBankId
      }

      return companyBank.accountNumber !== closingAccountNumber
    })
  }

  getTransferToBankNameOptions(): string {
    if (this.isInPreviewMode.value || !this.application.value) {
      return "<span class='value-placeholder'>NAME OF BANK</span>"
    }

    if (this.isDocumentEditable()) {
      if (this.companyBanks.value.length > 1) {
        let companyBanks = this.getTransferDestinationBanks()

        let options = companyBanks.map((cb: CompanyBank) => {
          let selected =
            this.application.value && this.application.value.transferToBankName === cb.bank.name.toUpperCase()
              ? "selected"
              : ""

          return `
            <option value='${cb.bank.name.toUpperCase()}' ${selected}>
              ${cb.bank.name.toUpperCase()}
            </option>
          `
        })

        return `
          <select name='transferToBankName' id='transferToBankName' class='form-control in-resolution transfer-to-bank-name'>
            ${options.join("")}
          </select>
        `
      } else {
        let options = this.banks.value.map((b: Bank) => {
          let selected =
            this.application.value && this.application.value.transferToBankName === b.name.toUpperCase()
              ? "selected"
              : ""

          return `
            <option value='${b.name.toUpperCase()}' ${selected}>
              ${b.name.toUpperCase()}
            </option>
          `
        })

        return `
          <select 
            name='transferToBankName' 
            class='form-control in-resolution transfer-to-bank-name'
            placeholder='BANK NAME'
          >
            <option selected disabled>
              CHOOSE BANK
            </option>
            ${options.join("")}
          </select>
        `
      }
    }

    return this.application.value.transferToBankName
  }

  getTransferToBankAccountNoOptions(): string {
    if (this.isInPreviewMode.value || !this.application.value) {
      return "<span class='value-placeholder'>BANK ACCOUNT NUMBER</span>"
    }

    if (this.isDocumentEditable()) {
      if (this.companyBanks.value.length > 1) {
        let companyBanks = this.getTransferDestinationBanks()

        let options = companyBanks.map((cb: CompanyBank) => {
          let selected =
            this.application.value && this.application.value.transferToBankAccountNo === cb.accountNumber
              ? "selected"
              : ""

          return `
            <option value='${cb.accountNumber}' ${selected}>
              ${cb.accountNumber}
            </option>
          `
        })

        return `
          <select name='transferToBankAccountNo' id='transferToBankAccountNo' class='form-control in-resolution transfer-to-bank-account-no'>
            ${options.join("")}
          </select>
        `
      } else {
        return `<input type='text' 
          name='transferToBankAccountNo' 
          class='form-control in-resolution transfer-to-bank-account-no'
          placeholder='BANK ACCOUNT NUMBER'
          value='${this.application.value.transferToBankAccountNo}'>`
      }
    }

    return this.application.value.transferToBankAccountNo
  }

  getContent(): string {
    let template = new DocumentTemplate()
    template.content = this.replaceResolutionLabels(this.originalTemplateContent)

    let bankNameSearchString = "$text.&lt;name=bankName&gt;$"
    template.content = template.content.replace(bankNameSearchString, this.getBankNameOptions())

    let bankBranchSearchString = "$text.&lt;name=bankBranchName&gt;$"
    template.content = template.content.replace(bankBranchSearchString, this.getBranchOptions())

    let bankAccountNumberSearchString = "$text.&lt;name=bankAccountNumber&gt;$"
    template.content = template.content.replace(bankAccountNumberSearchString, this.getBankAccountNumberOption())

    let nameSearchString = `%bankName%`
    template.content = template.content.replace(nameSearchString, this.getBankName())

    let accountNumberSearchString = `%bankAccountNumber%`
    template.content = template.content.replace(accountNumberSearchString, this.getBankAccountNumber())

    let transferToBeneficiarySearchString = "$text.&lt;name=transferToBeneficiary&gt;$"
    template.content = template.content.replace(
      transferToBeneficiarySearchString,
      this.getTransferToBeneficiaryOptions()
    )

    let transferToBankNameSearchString = "$text.&lt;name=transferToBankName&gt;$"
    template.content = template.content.replace(transferToBankNameSearchString, this.getTransferToBankNameOptions())

    let transferToBankAccountNoSearchString = "$text.&lt;name=transferToBankAccountNo&gt;$"
    template.content = template.content.replace(
      transferToBankAccountNoSearchString,
      this.getTransferToBankAccountNoOptions()
    )

    let templateProcessor = new TemplateProcessor(template)

    if (this.isInPreviewMode.value) {
      return templateProcessor.getContentForPreview(this.application.value)
    }

    let content = this.isDocumentEditable()
      ? templateProcessor.getContent(this.application.value, this.isInPreviewMode.value)
      : templateProcessor.getContentForPrint(this.application.value)

    return content
  }

  replaceResolutionLabels(content: string): string {
    return content.replace(/%%([^%]+)%%/g, (_match, value: string) => {
      return `<span class="document-info-label">${value}</span>`
    })
  }

  getContentPageCount(): number {
    return this.pages.value.length
  }

  totalPages(): number {
    const remainingSignatures = Math.max(0, this.signatureItems.value.length - this.maxSignatureOnFirstPage.value)

    return 1 + Math.ceil(remainingSignatures / this.maxSignatureOnOtherPages.value)
  }

  getTargetSelector(): string {
    if (!this.application.value) {
      return ""
    }
    if (
      StringUtil.isNullOrEmpty(this.application.value.transferToBankName) ||
      this.application.value.transferToBankName === "-"
    ) {
      return ".transfer-to-bank-name"
    }

    if (
      StringUtil.isNullOrEmpty(this.application.value.transferToBeneficiary) ||
      this.application.value.transferToBeneficiary === "-"
    ) {
      return "#transferToBeneficiary"
    }

    if (
      StringUtil.isNullOrEmpty(this.application.value.transferToBankAccountNo) ||
      this.application.value.transferToBankAccountNo === "-"
    ) {
      return ".transfer-to-bank-account-no"
    }

    return ""
  }

  getSignatureOnCurrentPage(page: number): SignatureItem[] {
    if (page < this.signatureStartOnPage.value) {
      return []
    }

    if (page === this.signatureStartOnPage.value) {
      return this.signatureItems.value.slice(0, this.maxSignatureOnFirstPage.value)
    }

    const offsetPage = this.signatureStartOnPage.value + 1
    const skip = (page - offsetPage) * this.maxSignatureOnOtherPages.value + this.maxSignatureOnFirstPage.value
    const lastIndex = Math.min(this.signatureItems.value.length, skip + this.maxSignatureOnOtherPages.value)

    return this.signatureItems.value.slice(skip, lastIndex)
  }

  onDocumentDateChange(date: string): void {
    if (!this.application.value) {
      return
    }

    this.application.value.documentDate = date
    this.emitEvents("updated")
  }

  onTransferToDetailsChanged(event: Event): void {
    if (!this.application.value) {
      return
    }

    const target = event.target as HTMLInputElement | HTMLSelectElement

    switch (target.name) {
      case "transferToBankName":
        this.application.value.transferToBankName = target.value
        break

      case "transferToBankAccountNo":
        this.application.value.transferToBankAccountNo = target.value
        break

      case "transferToBeneficiary":
        this.application.value.transferToBeneficiary = target.value
        break

      default:
        return
    }

    this.emitEvents("updated")
  }

  handleBankSelectionChanges(changedValue: string): void {
    if (!this.application.value) {
      return
    }

    if (!StringUtil.isNullOrEmpty(this.application.value.bankName) && changedValue === "name") {
      let companyBanks = this.companyBanks.value.filter((cb: CompanyBank) => {
        if (!this.application.value) {
          return false
        }

        return this.application.value.bankName === cb.bank.name.toUpperCase()
      })

      if (companyBanks.length === 1) {
        this.application.value.bankBranch = companyBanks[0].bankBranch.name
        this.application.value.bankAccountNo = companyBanks[0].accountNumber
      }
    }

    if (!StringUtil.isNullOrEmpty(this.application.value.bankBranch) && changedValue === "branch") {
      let companyBanks = this.companyBanks.value.filter((cb: CompanyBank) => {
        if (!this.application.value) {
          return false
        }

        return this.application.value.bankBranch === cb.bankBranch.name.toUpperCase()
      })

      if (companyBanks.length === 1) {
        this.application.value.bankName = companyBanks[0].bank.name.toUpperCase()
        this.application.value.bankAccountNo = companyBanks[0].accountNumber
      }

      let branch = this.selectedBank?.branches.find((b: BankBranch) => {
        return b.name.toUpperCase() === this.application.value?.bankBranch.toUpperCase()
      })
      if (branch) {
        this.application.value.bankAddress = branch.address
      }
    }

    if (!StringUtil.isNullOrEmpty(this.application.value.bankAccountNo) && changedValue === "account") {
      let companyBanks = this.companyBanks.value.filter((cb: CompanyBank) => {
        if (!this.application.value) {
          return false
        }

        return this.application.value.bankAccountNo === cb.accountNumber
      })

      if (companyBanks.length === 1) {
        this.application.value.bankName = companyBanks[0].bank.name.toUpperCase()
        this.application.value.bankBranch = companyBanks[0].bankBranch.name
      }
    }

    if (
      !StringUtil.isNullOrEmpty(this.application.value.bankName) &&
      !StringUtil.isNullOrEmpty(this.application.value.bankBranch) &&
      !StringUtil.isNullOrEmpty(this.application.value.bankAccountNo)
    ) {
      let selectedCompanyBank = this.companyBanks.value.find((cb: CompanyBank) => {
        if (!this.application.value) {
          return false
        }

        return (
          cb.bank.name === this.application.value.bankName &&
          cb.bankBranch.name === this.application.value.bankBranch &&
          cb.accountNumber === this.application.value.bankAccountNo
        )
      })

      this.application.value.companyBankId = selectedCompanyBank?.id ?? ""
    }
  }

  handleBankName(event: Event): void {
    if (!this.application.value) {
      return
    }

    const selectField = event.target as HTMLSelectElement

    this.application.value.bankName = selectField.value
    this.handleBankSelectionChanges("name")
    this.emitEvents("updated")

    nextTick(() => {
      this.setContent()
    })
  }

  handlebranchSelectClick(event: Event): void {
    this.showBranchOption.value = !this.showBranchOption.value

    nextTick(() => {
      this.setContent()
    })
  }

  handleSearchSelect(event: Event): void {
    let target = event.target as HTMLInputElement
    let value = target.value

    this.bankBranchSearchText.value = value

    nextTick(() => {
      this.setContent()
    })
  }

  handleBranchSelect(event: Event): void {
    if (this.application.value === null) {
      return
    }

    let target = event.target as HTMLSpanElement
    let value = target.id

    this.application.value.bankBranch = value

    this.showBranchOption.value = false
    nextTick(() => {
      this.setContent()
    })

    this.handleBankSelectionChanges("branch")
    this.emitEvents("updated")
  }

  handleBankBranch(event: Event): void {
    if (!this.application.value) {
      return
    }

    const selectField = event.target as HTMLSelectElement

    this.application.value.bankBranch = selectField.value

    this.handleBankSelectionChanges("branch")
    this.emitEvents("updated")

    nextTick(() => {
      this.setContent()
    })
  }

  handleBankAccountNo(event: Event): void {
    if (!this.application.value) {
      return
    }

    const selectField = event.target as HTMLInputElement

    this.application.value.bankAccountNo = selectField.value

    this.handleBankSelectionChanges("account")
    this.emitEvents("updated")

    nextTick(() => {
      this.setContent()
    })
  }

  handleTransferToBankName(event: Event): void {
    if (!this.application.value) {
      return
    }

    const selectField = event.target as HTMLSelectElement

    this.application.value.transferToBankName = selectField.value

    nextTick(() => {
      this.setContent()
    })
  }

  attachEventListeners(): void {
    if (!this.isDocumentEditable() || this.isInPreviewMode.value) {
      return
    }

    const container = document.getElementById("dcr-closure-of-bank-account")

    if (!container) {
      return
    }

    container.querySelectorAll(".bank-name").forEach((element) => {
      ;(element as HTMLSelectElement).onchange = this.handleBankName.bind(this)
    })

    container.querySelectorAll(".branch-select .selected-value").forEach((element) => {
      ;(element as HTMLElement).onclick = this.handlebranchSelectClick.bind(this)
    })

    container.querySelectorAll(".branch-to-select").forEach((element) => {
      ;(element as HTMLElement).onclick = this.handleBranchSelect.bind(this)
    })

    container.querySelectorAll(".search-field").forEach((element) => {
      ;(element as HTMLInputElement).onchange = this.handleSearchSelect.bind(this)
    })

    container.querySelectorAll(".bank-branch").forEach((element) => {
      ;(element as HTMLSelectElement).onchange = this.handleBankBranch.bind(this)
    })

    container.querySelectorAll(".bank-account-no").forEach((element) => {
      ;(element as HTMLInputElement).onchange = this.handleBankAccountNo.bind(this)
    })

    container.querySelectorAll(".transfer-to-bank-name").forEach((element) => {
      ;(element as HTMLSelectElement).onchange = this.handleTransferToBankName.bind(this)
    })
  }

  get isTransferToComplete(): boolean {
    if (!this.application.value) {
      return false
    }

    return (
      !StringUtil.isNullOrEmpty(this.application.value.transferToBankName) &&
      this.application.value.transferToBankName !== "-" &&
      !StringUtil.isNullOrEmpty(this.application.value.transferToBankAccountNo) &&
      this.application.value.transferToBankAccountNo !== "-" &&
      !StringUtil.isNullOrEmpty(this.application.value.transferToBeneficiary) &&
      this.application.value.transferToBeneficiary !== "-"
    )
  }

  get bankNames(): string[] {
    if (this.companyBanks.value.length <= 0) {
      return this.banks.value.map((b: Bank) => {
        return b.name.toUpperCase()
      })
    }

    return this.companyBanks.value.map((cb: CompanyBank) => {
      return cb.bank.name.toUpperCase()
    })
  }

  get bankBranches(): string[] {
    if (this.companyBanks.value.length <= 0 && this.banks.value.length > 0) {
      let bank = new Bank()
      if (!this.application.value || StringUtil.isNullOrEmpty(this.application.value.bankName)) {
        bank = this.banks.value[0]
      } else {
        bank =
          this.banks.value.find((b: Bank) => {
            return b.name.toUpperCase() === this.application.value?.bankName.toUpperCase()
          }) ?? this.banks.value[0]
      }

      return bank.branches.map((b: BankBranch) => {
        return b.name.toUpperCase()
      })
    }

    return this.companyBanks.value.map((cb: CompanyBank) => {
      return cb.bankBranch.name.toUpperCase()
    })
  }

  get selectedBank(): Bank {
    if (this.companyBanks.value.length > 0) {
      return new Bank()
    }

    return (
      this.banks.value.find((b: Bank) => {
        return b.name.toUpperCase() === this.application.value?.bankName.toUpperCase()
      }) ?? this.banks.value[0]
    )
  }

  get bankAccountNumbers(): string[] {
    return this.companyBanks.value.map((cb: CompanyBank) => {
      return cb.accountNumber
    })
  }

  handleEnlargedSignaturePad(isEnlarged: boolean): void {
    if (isEnlarged) {
      document.body.classList.add("no-scroll")
    } else {
      document.body.classList.remove("no-scroll")
    }
  }

  pageRangeForSignatures(): number[] {
    const startRange = this.pages.value.length + 1
    const length = Math.max(0, this.totalPages() - this.pages.value.length)
    return Array.from({ length }, (_, index) => index + startRange)
  }

  override resolutionDate(): string {
    const documentDate = this.application.value?.documentDate

    if (StringUtil.isNullOrEmpty(documentDate ?? "")) {
      return "To be determined"
    }

    return useDayjs()(documentDate).format("D MMMM YYYY")
  }

  override async getPdfPages(): Promise<HTMLElement[]> {
    if (!this.documentRef) {
      return []
    }

    this.isGettingPdfPages.value = true

    let originalResolutionContent = this.resolutionContent.value
    await this.setContent()

    await nextTick()

    let pdfPages = await PdfPaperUtil.getPdfElements(this.documentRef)

    this.resolutionContent.value = originalResolutionContent

    this.isGettingPdfPages.value = false

    return pdfPages
  }

  override get resolutionProps() {
    let props = new PropsResolution(
      this.companyName(),
      this.registrationNumberOld(),
      this.registrationNumberNew(),
      this.resolutionTitle(),
      "",
      this.signatureTitle(),
      this.signatureItems.value,
      this.resolutionDate(),
      this.totalPages(),
      this.signatureStartOnPage.value,
      this.maxSignatureOnFirstPage.value,
      this.maxSignatureOnOtherPages.value,
      this.hasAccompanyingDocument.value,
      this.isDcr.value,
      this.showWatermark.value,
      this.watermarkText.value,
      [],
      this.isUsingTemplate.value,
      this.isLoading.value
    )

    return props
  }
}
