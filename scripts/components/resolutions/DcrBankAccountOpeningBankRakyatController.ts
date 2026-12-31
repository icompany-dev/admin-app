import { CompanyBankAccountOpening } from "~/scripts/models/CompanyBankAccountOpening"
import { OpenBankAccountResolutionController } from "./OpenBankAccountResolutionController"
import { DocumentTemplate } from "~/scripts/models/DocumentTemplate"
import { StringUtil } from "~/scripts/utils/String"
import { Company } from "~/scripts/models/Company"
import { Bank } from "~/scripts/models/Bank"
import { BankBranch } from "~/scripts/models/BankBranch"
import { Error } from "~/scripts/library/Error"
import { TemplateProcessor } from "~/scripts/library/TemplateProcessor"
import { Director } from "~/scripts/models/Director"
import _ from "lodash"
import type { SignatureItem } from "~/scripts/types/SignatureItem"
import { CompanyBankSignatory } from "~/scripts/models/CompanyBankSignatory"
import { ObjectUtil } from "~/scripts/utils/Object"
import type { State } from "~/scripts/models/Location"
import type { User } from "~/scripts/models/User"
import { BankRakyatAuthorisedGroup } from "~/scripts/types/banks/BankRakyatAuthorisedGroup"
import { BankRakyatApplicationDetails } from "~/scripts/types/banks/BankRakyatApplicationDetails"
import type { OnlineBanking } from "~/scripts/types/banks/OnlineBanking"
import { NumberToWords } from "~/scripts/utils/Number"

export class DcrBankAccountOpeningBankRakyatController extends OpenBankAccountResolutionController<CompanyBankAccountOpening> {
  companyBankAccountOpeningRepository = useCompanyBankAccountOpeningStore()
  companyRepository = useCompanyStore()
  documentTemplateRepository = useDocumentTemplateStore()
  bankRepository = useBankStore()

  documentTemplate = ref<DocumentTemplate>(new DocumentTemplate())

  pages = ref<string[]>([])

  originalTemplateContent: string = ""

  private documentTemplateId: string = "b6ccf3a4-78a1-4833-95c6-d40324039837"

  // Editable fields
  selectedBranchId = ref<string>("")
  bankRakyatApplicationDetails = ref<BankRakyatApplicationDetails>(new BankRakyatApplicationDetails())

  time = useLocalTime()
  language = useLanguage()

  bankId = ref<string>("")
  bank = ref<Bank>(new Bank())
  bankBranches = ref<BankBranch[]>([])
  bankBranchSearchText = ref<string>("")
  showBranchOption = ref<boolean>(false)

  directors: Ref<Director[]> = ref<Director[]>([])
  directorUsers = ref<User[]>([])

  groupLimit: number = 2

  constructor(
    companyId: string,
    applicationId: string | null,
    application: CompanyBankAccountOpening | null,
    isInPreviewMode: boolean,
    showWatermark: boolean,
    watermarkText: string,
    emitEvents: any | null,
    bankId: string = ""
  ) {
    super(companyId, application, CompanyBankAccountOpening, isInPreviewMode, showWatermark, watermarkText, emitEvents)
    this.isDcr.value = true
    this.bankId.value = bankId

    this.signatureStartOnPage.value = 2
    this.maxSignatureOnFirstPage.value = 2
    this.maxSignatureOnOtherPages.value = 6

    this.initializeResolution(applicationId, companyId)
  }

  async setApplicationId(id: string | null): Promise<void> {
    if (StringUtil.isNullOrEmpty(id)) {
      await this.setApplication()
      return
    } else {
      await this.fetchApplication(id ?? "")
    }
  }

  async initializeApplication(applicationId: string | null, companyId: string): Promise<void> {
    if (!StringUtil.isNullOrEmpty(applicationId) && applicationId !== null) {
      await this.fetchApplication(applicationId)
    } else {
      await this.setApplication()
    }
    this.initializeData()
  }

  async initializeResolution(applicationId: string | null, companyId: string): Promise<void> {
    try {
      this.isLoading.value = true
      await Promise.all([
        this.initializeApplication(applicationId, companyId),
        this.fetchDocumentTemplate(),
        this.fetchBank(),
        this.fetchDirectors(),
      ])

      this.setDefaultAuthorisedSignatoryGroup()
      this.syncBankRakyatSignatories()
      this.assignSignaturePage()
      this.setContent()
    } catch (e) {
      console.error(e)
    } finally {
      this.isLoading.value = false
    }
  }

  async fetchBank(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.bankId.value)) {
      return
    }

    try {
      let response = await this.bankRepository.fetch(this.bankId.value)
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

  async fetchDirectors(): Promise<void> {
    try {
      let response = await this.directorRepository.fetchAllForCompany(this.companyId.value)
      this.directors.value = response.map((d: Director) => {
        return new Director(d)
      })

      // directorUsers backs the name <datalist> in the authorised-signatory and
      // online-banking tables below. Without this, signatoryNameSelected()/
      // onlineBankingNameSelected() can never find a match and NRIC autofill breaks.
      for (let i = 0; i < this.directors.value.length; i++) {
        let director = this.directors.value[i]
        let user = await director.getRegisteredUser(useUserStore())
        if (!user) {
          continue
        }
        this.directorUsers.value.push(user)
      }
    } catch (e) {
      console.error("Failed to fetch directors:", e)
    }
  }

  async fetchApplication(id: string): Promise<void> {
    let response = await this.companyBankAccountOpeningRepository.fetch(id)
    if (!this.companyBankAccountOpeningRepository.error && response !== null) {
      this.application.value = new CompanyBankAccountOpening(response)
      this.selectedBranchId.value = this.application.value.bankBranchId

      this.bankRakyatApplicationDetails.value = new BankRakyatApplicationDetails(
        this.application.value.bankRakyatApplicationDetails
      )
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

    this.application.value.bankId = this.bankId.value
    if (this.bank.value?.id) {
      this.application.value.bank = this.bank.value
    }

    this.bankRakyatApplicationDetails.value = new BankRakyatApplicationDetails(
      this.application.value.bankRakyatApplicationDetails
    )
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

  setDefaultAuthorisedSignatoryGroup(): void {
    const details = this.bankRakyatApplicationDetails.value

    if (!Array.isArray(details.bankRakyatAuthorisedGroups)) {
      details.bankRakyatAuthorisedGroups = []
    }

    if (details.bankRakyatAuthorisedGroups.length === 0) {
      const group = new BankRakyatAuthorisedGroup()
      let defaultSignatory = new CompanyBankSignatory()
      defaultSignatory.type = "checker"
      group.name = "A"
      group.signatories = [defaultSignatory]
      details.bankRakyatAuthorisedGroups.push(group)
    }

    details.bankRakyatAuthorisedGroups.forEach((group: BankRakyatAuthorisedGroup) => {
      if (!Array.isArray(group.signatories)) {
        group.signatories = []
      }

      if (group.signatories.length === 0) {
        let defaultSignatory = new CompanyBankSignatory()
        defaultSignatory.type = "checker"
        group.signatories.push(defaultSignatory)
      }
    })
  }

  setContent(): void {
    let splitPages = this.documentTemplate.value.content.split(TemplateProcessor.BREAKPAGE_MARKER)

    this.pages.value = splitPages.map((raw: string) => {
      let p = this.processCustomPlaceholders(raw)
      let mockTemplate = new DocumentTemplate()
      mockTemplate.content = p
      let templateProcessor = new TemplateProcessor(mockTemplate)

      if (this.isInPreviewMode.value) {
        return templateProcessor.getContentForPreview(this.application.value)
      } else {
        return this.isDocumentEditable()
          ? templateProcessor.getContent(this.application.value, this.isInPreviewMode.value)
          : templateProcessor.getContentForPrint(this.application.value)
      }
    })
  }

  getContentPageCount(): number {
    return this.pages.value.length
  }

  processCustomPlaceholders(content: string): string {
    if (!content) {
      return content
    }

    content = content.replace("$textarea.&lt;name=authorisedSignatory&gt;$", this.getAuthorisedSignatory())

    content = content.replace("$text.&lt;name=bankBranchId&gt;$", this.getBankBranchSelect())

    content = content.replace("$text.&lt;name=signatoryType&gt;$", this.getAuthorisedAmountInput())

    content = content.replace("$textarea.&lt;name=modeOfOperation&gt;$", this.getModeOfOperation())

    content = content.replace(/<p>%c-child-start%([\s\S]*?)%c-child-end%<\/p>/g, (match, markerText) => {
      if (markerText) {
        return `<ol start="3"><li>${markerText}</li></ol>`
      }
      return ``
    })

    return content
  }

  getBranchId(): string {
    if (!this.application.value) {
      return ""
    }

    return this.application.value.bankBranchId ?? ""
  }

  getOtherDetails(): any {
    if (!this.application.value) {
      return null
    }

    return this.bankRakyatApplicationDetails.value
  }

  getAuthorisedPersonsForOnlineBanking(): OnlineBanking[] {
    return this.application.value?.onlineBanking ?? []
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

    return this.application.value.signatories || []
  }

  getSignatoryDatalist(groupIndex: number, itemIndex: number): string {
    const selectedNames: string[] = this.bankRakyatApplicationDetails.value.bankRakyatAuthorisedGroups
      .flatMap((group, currentGroupIndex) => {
        return group.signatories.map((signatory, currentItemIndex) => {
          const isCurrentSignatory = currentGroupIndex === groupIndex && currentItemIndex === itemIndex
          return isCurrentSignatory ? "" : (signatory.name ?? "")
        })
      })
      .filter((name: string) => {
        return !StringUtil.isNullOrEmpty(name)
      })

    const options = this.directorUsers.value
      .map((director: User) => {
        if (StringUtil.inArray(director.name, selectedNames)) {
          return ""
        }

        return `<option value="${director.name}"></option>`
      })
      .join("")

    return `<datalist id="signatory-list-${groupIndex}-${itemIndex}">${options}</datalist>`
  }

  getAuthorisedSignatory(): string {
    if (!this.application.value === null || this.isInPreviewMode.value) {
      return `<table class="signatory-table">
          <thead>
            <tr>
              <th class="name-header">
                Name
              </th>
              <th class="identification-header">
                NRIC No./Passport
              </th>
              <th class="signature-header">
                Specimen Signatures
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><span class="placeholder">Authorised Person Name </span></td>
              <td><span class="placeholder">Identification </span></td>
              <td class="signature-cell"></td>
            </tr>
          </tbody>
        </table>`
    }

    let contents: string[] = []
    this.bankRakyatApplicationDetails.value.bankRakyatAuthorisedGroups.forEach(
      (groups: BankRakyatAuthorisedGroup, groupIndex) => {
        let specimenSignatures: string[] = []

        const hasMultipleGroups = this.bankRakyatApplicationDetails.value.bankRakyatAuthorisedGroups.length > 1

        const removeGroupButton =
          this.isDocumentEditable() && groupIndex > 0
            ? `<i class="fa-regular fa-trash-alt remove-button remove-authorised-group" data-group-index="${groupIndex}"></i>`
            : ""

        const title = hasMultipleGroups
          ? `<div class="group-title"><span>Group ${groups.name}</span>${removeGroupButton}</div>`
          : ""

        groups.signatories.forEach((signatory, index) => {
          const canRemove = index > 0 && index === groups.signatories.length - 1

          const signatoryRowItem = this.getSignatoryRowForItem(signatory, index, groupIndex, canRemove)
          specimenSignatures.push(signatoryRowItem)
        })

        let table = `
        <div class="signatory-group">
          ${title}
          <table class="signatory-table">
            <thead>
              <tr>
                <th class="name-header">
                  Name
                </th>
                <th class="identification-header">
                  NRIC No./Passport
                </th>
                <th class="signature-header">
                  Specimen Signatures
                </th>
              </tr>
            </thead>
            <tbody>
              ${specimenSignatures.join("")}
            </tbody>
          </table>

          ${
            this.isDocumentEditable()
              ? `<div class="add-more-signatory action-link" data-group-index="${groupIndex}">
                  <i class="fa-solid fa-plus"> </i> Add Authorised Signatories
                </div>`
              : ""
          }
        </div>`

        contents.push(table)
      }
    )

    return `
        <div>
          ${contents.join("")}
          ${
            this.isDocumentEditable() && contents.length >= this.groupLimit
              ? ``
              : `<div class="add-authorised-group-container">
                  <div class="add-authorised-group action-link">
                    <i class="fa-solid fa-plus"></i>
                    Add Authorised Signatory Group
                  </div>
                </div>`
          }
        </div>`
  }

  getSignatoryRowForItem(
    item: CompanyBankSignatory,
    itemIndex: number,
    groupIndex: number,
    canRemove: boolean
  ): string {
    const datalist = this.getSignatoryDatalist(groupIndex, itemIndex)

    if (this.isDocumentEditable()) {
      let removeButton = canRemove
        ? `<i 
              class='fa-regular fa-trash-alt remove-button remove-authorised-signatories' 
              data-group-index="${groupIndex}"
              data-item-index="${itemIndex}"
            ></i>`
        : ""

      return `
        <tr>
          <td class="name-cell">
            ${removeButton}
            <input 
              type="text" 
              value="${item?.name ?? ""}" 
              class="form-control in-resolution signatory-name" 
              id="signatory-name-${groupIndex}-${itemIndex}"
              data-group-index="${groupIndex}"
              data-item-index="${itemIndex}"
              list="signatory-list-${groupIndex}-${itemIndex}"
              placeholder="AUTHORISED PERSON NAME"
              autocomplete="off"
            >
            ${datalist}
          </td>
          <td class="identification-cell">
            <input 
              type="text" 
              value="${item?.identification ?? ""}" 
              class="form-control in-resolution signatory-id" 
              id="signatory-id-${groupIndex}-${itemIndex}"
              data-group-index="${groupIndex}"
              data-item-index="${itemIndex}"
              placeholder="IDENTIFICATION NO"
              >
          </td>
          <td class="signature-cell">
            
          </td>
        </tr>`
    }

    return `
        <tr>
          <td>${!StringUtil.isNullOrEmpty(item.name) ? item.name : ""}</td>
          <td>${!StringUtil.isNullOrEmpty(item.identification) ? item.identification : ""}</td>
          <td class="signature-cell"></td>
        </tr>`
  }

  getHasAuthorisedGroup(): boolean {
    return this.bankRakyatApplicationDetails.value.bankRakyatAuthorisedGroups.length > 1
  }

  getBankBranchSelect(): string {
    if (this.application.value === null) {
      return `<span class='value-placeholder'>YOUR SELECTED BRANCH</span>`
    }

    if (this.isInPreviewMode.value) {
      return `<span class='value-placeholder'>YOUR SELECTED BRANCH</span>`
    }

    if (!this.isDocumentEditable()) {
      return this.application.value.bankBranch.address
    }

    if (this.bankBranches.value.length <= 0) {
      return ""
    }

    let content: string[] = []

    let states = this.bankBranches.value.map((b: BankBranch) => {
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
      let branchesInState = this.bankBranches.value.filter((b: BankBranch) => {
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

          return `<span id='${b.id}' class="branch-to-select dropdown-item">${b.name}</span>`
        })
        .filter((s: string) => {
          return !StringUtil.isNullOrEmpty(s)
        })

      options = [...new Set(options)]

      if (options.length <= 0) {
        return
      }

      content.push(`<span class="dropdown-divider">${stateName}</span>${options.join("")}`)
    })

    let selectedValue = StringUtil.isNullOrEmpty(this.application.value.bankBranchId)
      ? "YOUR SELECTED BRANCH"
      : this.application.value.bankBranch.address

    let placeholderClass = StringUtil.isNullOrEmpty(this.application.value.bankBranchId) ? "value-placeholder" : ""

    let showClass = this.showBranchOption.value ? "show" : ""
    let visibleClass = this.showBranchOption.value ? "dropdown-visible" : ""

    return `
        <div class="searchable-dropdown branch-select ${visibleClass}">
          <div class="selected-value dropdown">
            <span class="selected-value-name ${placeholderClass}">${selectedValue}</span>
            <i class="fa-solid fa-caret-down ${this.showBranchOption.value ? "rotate" : ""}"></i>
          </div>
          <div class="dropdown-menu ${showClass}">
            <input type="text" class="form-control search-field" value="${this.bankBranchSearchText.value}">
            ${content.join("")}
          </div>
        </div>
      `
  }

  getAuthorisedAmountInput(): string {
    if (this.isInPreviewMode.value || this.application.value === null) {
      return `<span class='value-placeholder'>ONE(1)</span>`
    }

    if (this.isDocumentEditable()) {
      return `<input type="number" placeholder="NUMBER" class=" form-control in-resolution authorised-amount" />`
    }

    return `<b>${NumberToWords.apply(this.bankRakyatApplicationDetails.value.amountAuthorised).toUpperCase()}(${this.bankRakyatApplicationDetails.value.amountAuthorised})</b>`
  }

  getModeOfOperation(): string {
    const options = [
      {
        value: "anyone",
        label: "To be signed by Any ONE (1) of the Authorised Signatories.",
      },
      {
        value: "oneFromEachGroup",
        label: "To be signed by ONE EACH from Group A and Group B JOINTLY.",
      },
      {
        value: "anyTwoFromGroupA",
        label: "To be signed by ANY TWO of the Authorised Signatories from Group A JOINTLY.",
      },
    ]

    if (!this.application.value || this.isInPreviewMode.value) {
      return `
      <div class="mode-of-operation-section">
        ${options
          .map((option, index) => {
            return `
            <label class="mode-of-operation disabled">
              <span class="checkbox-indicator"></span>
              <span>${option.label}</span>
            </label>`
          })
          .join("")}
      </div>
    `
    }

    const hasMultipleGroups = this.bankRakyatApplicationDetails.value.bankRakyatAuthorisedGroups.length > 1

    if (!hasMultipleGroups && this.application.value.signatoryType !== "anyone") {
      this.application.value.signatoryType = "anyone"
    }

    const selectedValue = this.application.value.signatoryType

    if (!this.isDocumentEditable()) {
      const selectedOption = options.find((option) => {
        return option.value === selectedValue
      })

      if (!selectedOption) {
        return ""
      }

      return `
        <div class="mode-of-operation-section">
          <label class="mode-of-operation">
            <span class="checkbox-indicator"></span>
            <span>${selectedOption.label}</span>
          </label>
        </div>`
    }

    return `
    <div class="mode-of-operation-section">
      ${options
        .map((option, index) => {
          const isDisabled = !hasMultipleGroups && index > 0
          return `
            <label class="mode-of-operation ${isDisabled ? "disabled" : ""}">
              <input
                type="radio"
                name="mode-of-operation"
                class="signatory-type-option"
                data-value="${option.value}"
                ${selectedValue === option.value ? "checked" : ""}
                ${isDisabled ? "disabled" : ""}
              />

              <span class="checkbox-indicator"></span>
              <span>${option.label}</span>
            </label>`
        })
        .join("")}
    </div>
  `
  }

  totalPages(): number {
    if (this.directorRepository.isLoading || this.signatureItems.value.length <= 0) {
      return this.getContentPageCount()
    }

    const additionalPage = this.getIsAuthorisedSignatoriesOverflow() ? 1 : 0
    const contentPageCount = this.getContentPageCount()
    const signaturePages = Math.ceil(
      (this.signatureItems.value.length - this.maxSignatureOnFirstPage.value) / this.maxSignatureOnOtherPages.value
    )

    return contentPageCount + signaturePages + additionalPage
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

  handleEnlargedSignaturePad(isEnlarged: any): void {
    if (isEnlarged) {
      document.body.classList.add("no-scroll")
    } else {
      document.body.classList.remove("no-scroll")
    }
  }

  pageRangeForSignatures(): number[] {
    let startRange = this.pages.value.length + 1
    let length = this.totalPages() - this.pages.value.length
    return Array.from({ length: length }, (_, i) => i + startRange)
  }

  // Event Listener
  attachEventListeners(): void {
    if (!this.isDocumentEditable()) {
      return
    }

    const container = document.getElementById("dcr-bank-account-opening-bank-rakyat")
    if (!container) {
      return
    }

    const branchSelect = document.querySelectorAll(".dropdown")
    branchSelect.forEach((bs) => {
      bs.removeEventListener("click", this.handleBranchSelectClick.bind(this))
      bs.addEventListener("click", this.handleBranchSelectClick.bind(this))
    })

    const branchesToSelect = document.querySelectorAll(".branch-to-select")
    branchesToSelect.forEach((branchToSelect) => {
      branchToSelect.removeEventListener("click", this.handleBranchSelect.bind(this))
      branchToSelect.addEventListener("click", this.handleBranchSelect.bind(this))
    })

    const searchField = document.querySelectorAll(".search-field")
    searchField.forEach((sf) => {
      sf.removeEventListener("change", this.handleSearchSelect.bind(this))
      sf.addEventListener("change", this.handleSearchSelect.bind(this))
    })

    const authorisedAmount = document.querySelectorAll(".authorised-amount")
    authorisedAmount.forEach((authorisedAmount) => {
      authorisedAmount.removeEventListener("change", this.handleAuthorisedAmountChange.bind(this))
      authorisedAmount.addEventListener("change", this.handleAuthorisedAmountChange.bind(this))
    })

    // Mode Of Operation (Signatory Type)
    const signatoryTypes = document.querySelectorAll(".signatory-type-option")
    signatoryTypes.forEach((signatoryType) => {
      signatoryType.removeEventListener("change", this.handleSignatoryTypeSelect.bind(this))
      signatoryType.addEventListener("change", this.handleSignatoryTypeSelect.bind(this))
    })

    //Signatories
    const signatoryNameInputs = document.querySelectorAll(".signatory-name")
    signatoryNameInputs.forEach((input) => {
      input.removeEventListener("change", this.handleSignatoryNameSelected.bind(this))
      input.addEventListener("change", this.handleSignatoryNameSelected.bind(this))
    })

    const signatoryIdInputs = document.querySelectorAll(".signatory-id")
    signatoryIdInputs.forEach((input) => {
      input.removeEventListener("change", this.handleSignatoryIdChanged.bind(this))
      input.addEventListener("change", this.handleSignatoryIdChanged.bind(this))
    })

    const addMoreSignatoryButtons = document.querySelectorAll(".add-more-signatory")
    addMoreSignatoryButtons.forEach((btn) => {
      btn.removeEventListener("click", this.handleAddMoreSignatoryClick.bind(this))
      btn.addEventListener("click", this.handleAddMoreSignatoryClick.bind(this))
    })

    const removeSignatoryButtons = document.querySelectorAll(".remove-authorised-signatories")
    removeSignatoryButtons.forEach((btn) => {
      btn.removeEventListener("click", this.handleRemoveSignatoryClick.bind(this))
      btn.addEventListener("click", this.handleRemoveSignatoryClick.bind(this))
    })

    const addAuthorisedGroup = document.querySelectorAll(".add-authorised-group")
    addAuthorisedGroup.forEach((btn) => {
      btn.removeEventListener("click", this.handleAddAuthorisedGroupClick.bind(this))
      btn.addEventListener("click", this.handleAddAuthorisedGroupClick.bind(this))
    })

    const removeAuthorisedGroup = document.querySelectorAll(".remove-authorised-group")
    removeAuthorisedGroup.forEach((btn) => {
      btn.removeEventListener("click", this.handleRemoveAuthorisedGroupClick.bind(this))
      btn.addEventListener("click", this.handleRemoveAuthorisedGroupClick.bind(this))
    })
  }

  // Handler
  handleAddAuthorisedGroupClick(): void {
    if (!this.application.value) {
      return
    }

    const groups = this.bankRakyatApplicationDetails.value.bankRakyatAuthorisedGroups

    if (groups.length >= this.groupLimit) {
      return
    }

    const names = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    const newGroup = new BankRakyatAuthorisedGroup()

    newGroup.name = names[groups.length]
    newGroup.signatories = [new CompanyBankSignatory()]

    groups.push(newGroup)

    this.syncBankRakyatSignatories()
    this.assignSignaturePage()

    nextTick(() => {
      this.setContent()
    })

    this.emitEvents("updated")
  }

  handleRemoveAuthorisedGroupClick(event: Event): void {
    if (!this.application.value) {
      return
    }

    const element = event.currentTarget as HTMLElement
    const groupIndex = Number(element.dataset.groupIndex)

    const groups = this.bankRakyatApplicationDetails.value.bankRakyatAuthorisedGroups

    // Group A cannot be removed.
    if (groupIndex <= 0 || !groups[groupIndex]) {
      return
    }

    groups.splice(groupIndex, 1)

    this.syncBankRakyatSignatories()
    this.assignSignaturePage()

    nextTick(() => {
      this.setContent()
    })

    this.emitEvents("updated")
  }

  handleAddMoreSignatoryClick(event: Event): void {
    if (!this.application.value) {
      return
    }

    const element = event.currentTarget as HTMLElement
    const groupIndex = Number(element.dataset.groupIndex)

    const group = this.bankRakyatApplicationDetails.value.bankRakyatAuthorisedGroups[groupIndex]

    if (!group) {
      return
    }

    let newSignatory = new CompanyBankSignatory()
    newSignatory.type = "checker"
    group.signatories.push(newSignatory)

    this.syncBankRakyatSignatories()
    this.assignSignaturePage()

    nextTick(() => {
      this.setContent()
    })

    this.emitEvents("updated")
  }

  handleRemoveSignatoryClick(event: Event): void {
    if (!this.application.value) {
      return
    }

    const element = event.currentTarget as HTMLElement
    const groupIndex = Number(element.dataset.groupIndex)
    const itemIndex = Number(element.dataset.itemIndex)

    const group = this.bankRakyatApplicationDetails.value.bankRakyatAuthorisedGroups[groupIndex]

    if (!group || itemIndex < 0) {
      return
    }

    group.signatories.splice(itemIndex, 1)
    this.syncBankRakyatSignatories()
    this.assignSignaturePage()

    nextTick(() => {
      this.setContent()
    })

    this.emitEvents("updated")
  }

  handleSignatoryNameSelected(event: Event): void {
    if (!this.application.value) {
      return
    }

    const input = event.currentTarget as HTMLInputElement
    const groupIndex = Number(input.dataset.groupIndex)
    const itemIndex = Number(input.dataset.itemIndex)

    const signatory =
      this.bankRakyatApplicationDetails.value.bankRakyatAuthorisedGroups[groupIndex]?.signatories[itemIndex]

    if (!signatory) {
      return
    }

    signatory.name = input.value.toUpperCase()

    const identificationInput = document.getElementById(
      `signatory-id-${groupIndex}-${itemIndex}`
    ) as HTMLInputElement | null

    const selectedDirector = this.directorUsers.value.find((director: User) => {
      return director.name === input.value
    })

    if (!selectedDirector) {
      signatory.identification = ""
      signatory.role = "-"

      if (identificationInput) {
        identificationInput.value = ""
      }
    } else {
      signatory.identification = selectedDirector.detail?.identification ?? "-"

      signatory.type = selectedDirector.detail?.identificationType ?? "nric"

      signatory.role = "Director"

      if (identificationInput) {
        identificationInput.value = signatory.identification
      }
    }

    this.bankRakyatApplicationDetails.value.bankRakyatAuthorisedGroups[groupIndex].signatories[itemIndex] =
      new CompanyBankSignatory(signatory)

    nextTick(() => {
      this.syncBankRakyatSignatories()
      this.assignSignaturePage()
      this.setContent()
    })

    this.emitEvents("updated")
  }

  handleSignatoryIdChanged(event: Event): void {
    if (!this.application.value) {
      return
    }

    const input = event.currentTarget as HTMLInputElement
    const groupIndex = Number(input.dataset.groupIndex)
    const itemIndex = Number(input.dataset.itemIndex)

    const signatory =
      this.bankRakyatApplicationDetails.value.bankRakyatAuthorisedGroups[groupIndex]?.signatories[itemIndex]

    if (!signatory) {
      return
    }

    signatory.identification = input.value

    this.syncBankRakyatSignatories()
    this.emitEvents("updated")
  }

  handleAuthorisedAmountChange(event: Event): void {
    if (!this.application.value) {
      return
    }

    const input = event.currentTarget as HTMLInputElement
    this.bankRakyatApplicationDetails.value.amountAuthorised = Number(input.value)

    nextTick(() => {
      this.setContent()
    })

    this.emitEvents("updated")
  }

  handleBranchSelectClick(event: Event): void {
    if (!this.application.value) {
      return
    }

    this.showBranchOption.value = !this.showBranchOption.value

    nextTick(() => {
      this.setContent()
    })

    this.emitEvents("updated")
  }

  handleSearchSelect(event: Event): void {
    let target = event.target as HTMLInputElement
    let value = target.value

    this.bankBranchSearchText.value = value

    nextTick(() => {
      this.setContent()
    })

    this.emitEvents("updated")
  }

  handleBranchSelect(event: Event): void {
    if (this.application.value === null) {
      return
    }

    let target = event.target as HTMLSpanElement
    let value = target.id

    let selectedBranch = this.bankBranches.value.find((b: BankBranch) => {
      return b.id === value
    })

    if (!selectedBranch) {
      return
    }

    this.application.value.bankBranchId = value
    this.application.value.bankBranch = selectedBranch

    this.showBranchOption.value = false

    nextTick(() => {
      this.setContent()
    })

    this.emitEvents("updated")
  }

  handleSignatoryTypeSelect(event: Event): void {
    if (!this.application.value) {
      return
    }

    const input = event.currentTarget as HTMLInputElement

    if (!input.checked) {
      return
    }

    const value = input.dataset.value ?? ""

    this.application.value.signatoryType = value

    nextTick(() => {
      this.setContent()
    })

    this.emitEvents("updated")
  }

  syncBankRakyatSignatories(): void {
    if (!this.application.value) {
      return
    }

    const details = this.bankRakyatApplicationDetails.value

    this.application.value.bankRakyatApplicationDetails = details

    this.application.value.signatories = details.bankRakyatAuthorisedGroups
      .flatMap((group: BankRakyatAuthorisedGroup) => {
        return group.signatories.map((signatory) => {
          return new CompanyBankSignatory(signatory)
        })
      })
      .filter((signatory: CompanyBankSignatory) => {
        return (
          !StringUtil.isNullOrEmpty(signatory.name) &&
          !StringUtil.isNullOrEmpty(signatory.identification) &&
          !StringUtil.isNullOrEmpty(signatory.type) &&
          !StringUtil.isNullOrEmpty(signatory.role)
        )
      })
  }

  getIsAuthorisedSignatoriesOverflow(): boolean {
    if (!this.application.value || this.isInPreviewMode.value) {
      return false
    }

    let bankRakyatApplicationDetails = this.bankRakyatApplicationDetails.value
    let groupCount = bankRakyatApplicationDetails?.bankRakyatAuthorisedGroups.length ?? 0
    let signatoriesCount =
      bankRakyatApplicationDetails?.bankRakyatAuthorisedGroups.flatMap((group: BankRakyatAuthorisedGroup) => {
        return group.signatories.map((signatory) => {
          return new CompanyBankSignatory(signatory)
        })
      }).length ?? 0

    if (groupCount >= 2 && signatoriesCount > 4) {
      return true
    }

    if (signatoriesCount > 6) {
      return true
    }

    return false
  }

  assignSignaturePage(): void {
    if (this.getIsAuthorisedSignatoriesOverflow()) {
      this.signatureStartOnPage.value = 3
      this.maxSignatureOnFirstPage.value = 6
      this.maxSignatureOnOtherPages.value = 6
      return
    }

    this.signatureStartOnPage.value = 2
    this.maxSignatureOnFirstPage.value = 2
    this.maxSignatureOnOtherPages.value = 6
  }

  get loaderLabel(): string {
    return "Preparing Your"
  }

  get loaderSublabel(): string {
    return "Resolution"
  }

  override resolutionDate(): string {
    return this.application.value?.bankDocumentDateLabel ?? "To be determined"
  }
}
