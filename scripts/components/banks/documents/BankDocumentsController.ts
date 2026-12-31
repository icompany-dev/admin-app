import { BankDocumentFetcher } from "~/scripts/library/BankDocumentFetcher"
import { PdfRenderer } from "~/scripts/library/PdfRenderer"
import { StringUtil } from "~/scripts/utils/String"
import { CompanyBankAccountOpening } from "~/scripts/models/CompanyBankAccountOpening"
import { CompanyBankSignatory } from "~/scripts/models/CompanyBankSignatory"
import { OnlineBanking } from "~/scripts/types/banks/OnlineBanking"
import type { AllianceBankApplicationDetails } from "~/scripts/types/banks/AllianceBankApplicationDetails"
import { DownloadFileData } from "~/scripts/types/DownloadFileData"
import { FileZipper } from "~/scripts/utils/FileZipper"
import { Director } from "~/scripts/models/Director"
import { PropsIdentificationDocumentWatermark } from "~/scripts/props/PropsIdentificationDocumentWatermark"
import { PaperOrientation, PaperSize } from "~/scripts/constants/Paper"
import { User } from "~/scripts/models/User"
import { Company } from "~/scripts/models/Company"
import { Shareholder } from "~/scripts/models/Shareholder"
import type { CimbBankApplicationDetails } from "~/scripts/types/banks/CimbBankApplicationDetails"
import type { PublicBankApplicationDetails } from "~/scripts/types/banks/PublicBankApplicationDetails"
import type { BankRakyatApplicationDetails } from "~/scripts/types/banks/BankRakyatApplicationDetails"
import { BankConstants } from "~/scripts/constants/Banks"

export class BankDocumentsController {
  companyId: Ref<string> = ref<string>("")
  company: Ref<Company> = ref<Company>(new Company())

  documentFetcher = ref<BankDocumentFetcher>(new BankDocumentFetcher(""))
  hasConstitution: Ref<boolean> = ref<boolean>(false)

  directors: Ref<Director[]> = ref<Director[]>([])
  shareholders: Ref<Shareholder[]> = ref<Shareholder[]>([])

  dcrRef: any | null = null
  currentRef: any | null = null

  noConstiDeclarationRef: any | null = null

  emitEvents: any | null = null

  pdfRenderers = ref<PdfRenderer[]>([])
  identificationRefs = ref<any[]>([])

  language = useLanguage()

  constructor(companyId: string, emitEvents: any) {
    this.setCompanyId(companyId)
    this.emitEvents = emitEvents
  }

  async setCompanyId(companyId: string): Promise<void> {
    this.pdfRenderers.value = []

    if (this.documentFetcher.value.isLoading) {
      setTimeout(() => {
        this.setCompanyId(companyId)
      }, 500)
      return
    }

    this.companyId.value = companyId
    this.documentFetcher.value.setCompanyId(this.companyId.value)
    await Promise.all([
      this.documentFetcher.value.fetchForms(),
      this.fetchCompany(),
      this.fetchDirectors(),
      this.fetchShareholders(),
    ])

    this.setupPdfRenderers()

    let promises = this.pdfRenderers.value
      .map((pdf: PdfRenderer, index: number) => {
        let document = this.documentsToDisplay[index] ?? ""
        if (StringUtil.isNullOrEmpty(document)) {
          return null
        }

        pdf.pdfUrl = document
        return pdf.renderPdf()
      })
      .filter((p: any) => {
        return p !== null
      })

    await Promise.all(promises)

    this.setConstitutionDocument()
  }

  setDcrRef(dcrRef: any): void {
    this.dcrRef = dcrRef
  }

  setCurrentRef(currentRef: any): void {
    this.currentRef = currentRef
  }

  setIdentificationRefs(ref: any, index: number): void {
    this.identificationRefs.value[index] = ref
  }

  setNoConstiDeclarationRef(noConstiDeclarationRef: any): void {
    this.noConstiDeclarationRef = noConstiDeclarationRef
  }

  setupPdfRenderers(): void {
    this.pdfRenderers.value = this.documentsToDisplay.map((s: string) => {
      return new PdfRenderer("")
    })
  }

  setCanvasesForDocument(index: number, pageNumber: number, canvas: HTMLCanvasElement | null): void {
    let pdfRenderer = this.pdfRenderers.value[index] ?? null

    if (!pdfRenderer) {
      return
    }

    pdfRenderer.setPageCanvas(pageNumber, canvas)
  }

  hasDocument(index: number): boolean {
    let document = this.documentsToDisplay[index] ?? ""
    return !StringUtil.isNullOrEmpty(document)
  }

  documentName(index: number): string {
    return this.documentNames[index] ?? "Document Name"
  }

  setConstitutionDocument(): void {
    if (!this.documentFetcher.value) {
      return
    }

    this.hasConstitution.value = !StringUtil.isNullOrEmpty(this.documentFetcher.value.constitutionFileUrl)
  }

  async fetchCompany(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

    let repository = useCompanyStore()
    let response = await repository.fetch(this.companyId.value)
    this.company.value = new Company(response)
  }

  async fetchDirectors(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

    let directorRepository = useDirectorStore()
    let response = await directorRepository.fetchAllForCompany(this.companyId.value)

    this.directors.value = response.map((d: any) => {
      return new Director(d)
    })

    let promises = this.directors.value.map((d: Director) => {
      return d.getRegisteredUser(useUserStore()).then((response) => {
        d.user = new User(response)
      })
    })

    await Promise.allSettled(promises)
  }

  async fetchShareholders(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

    let shareholderRepository = useShareholderStore()
    let response = await shareholderRepository.fetchAllForCompany(this.companyId.value)

    this.shareholders.value = response.map((d: any) => {
      return new Shareholder(d)
    })

    let promises = this.shareholders.value.map((d: Shareholder) => {
      return d.getRegisteredUser(useUserStore()).then((response) => {
        d.user = new User(response)
      })
    })

    await Promise.allSettled(promises)
  }

  getIdentificationDocumentWatermarkProps(director: Director | Shareholder): PropsIdentificationDocumentWatermark {
    let userDetail = director.user?.detail

    return new PropsIdentificationDocumentWatermark(
      this.company.value.getFullName(),
      `${this.company.value.registrationNumberNew} (${this.company.value.registrationNumberOld})`,
      userDetail?.verificationFile?.url ?? "",
      userDetail?.verificationFileAlt?.url ?? "",
      "BANK ACCOUNT OPENING PURPOSES ONLY",
      PaperOrientation.Portrait,
      PaperSize.A4
    )
  }

  getDeclarationRecipient(bankId: string | null, application: CompanyBankAccountOpening | null) {
    const selectedBankId = bankId || application?.bankId

    if (!selectedBankId) {
      return {}
    }

    const bankName = BankConstants.getBankDetailsById(selectedBankId).name || application?.bank?.name || ""
    const branch = application?.bankBranch

    if (!branch?.id || branch.id !== application?.bankBranchId || (branch.bankId && branch.bankId !== selectedBankId)) {
      return {
        toWhom: "To Whom It May Concern,",
        toAddress: bankName,
        showLetterheadNotice: true,
      }
    }

    const parts = (branch.address ?? "")
      .replace(/<br\s*\/?>|\r?\n/gi, ", ")
      .split(/,\s*/)
      .map((part) => part.trim())
      .filter(Boolean)

    const maxLength = Math.max(35, Math.ceil(parts.join(", ").length / 4))
    const lines: string[] = []
    let line = ""

    for (const part of parts) {
      const next = line ? `${line}, ${part}` : part

      if (line && next.length > maxLength && lines.length < 3) {
        lines.push(line)
        line = part
      } else {
        line = next
      }
    }

    if (line) {
      lines.push(line)
    }

    const address = lines.join("\n")

    return {
      toWhom: "The Branch Manager,",
      toAddress: [bankName, branch.name, address].filter(Boolean).join("\n"),
      showLetterheadNotice: true,
    }
  }

  showAllResolutions(isShowAllResolutions: boolean, isShowAllDocuments: boolean): boolean {
    if (isShowAllDocuments) {
      return true
    }

    return isShowAllResolutions
  }

  //getters
  get documentsToDisplay(): string[] {
    if (this.documentFetcher.value.isLoading || StringUtil.isNullOrEmpty(this.companyId.value)) {
      return []
    }

    let documents = [
      this.documentFetcher.value.section14FileUrl,
      this.documentFetcher.value.section15FileUrl,
      this.documentFetcher.value.section17FileUrl,
    ]

    if (!StringUtil.isNullOrEmpty(this.documentFetcher.value.section46FileUrl)) {
      documents.push(this.documentFetcher.value.section46FileUrl)
    }

    documents = documents.concat([
      this.documentFetcher.value.section51FileUrl,
      this.documentFetcher.value.section58FileUrl,
    ])

    if (!StringUtil.isNullOrEmpty(this.documentFetcher.value.section78FileUrl)) {
      documents.push(this.documentFetcher.value.section78FileUrl)
    }

    if (!StringUtil.isNullOrEmpty(this.documentFetcher.value.constitutionFileUrl)) {
      documents.push(this.documentFetcher.value.constitutionFileUrl)
    }

    return documents
  }

  get documentNames(): string[] {
    if (this.documentFetcher.value.isLoading || StringUtil.isNullOrEmpty(this.companyId.value)) {
      return []
    }

    let documents = [
      this.language.isMalay() ? "Seksyen 14<br>Superform" : "Section 14<br>Superform",
      this.language.isMalay()
        ? "Seksyen 15<br>Makluman<br>Pemerbadanan"
        : "Section 15<br>Notification of<br>Incorporation",
      this.language.isMalay() ? "Seksyen 17<br>Sijil Pemerbadanan" : "Section 17<br>Certificate of<br>Incorporation",
    ]

    if (!StringUtil.isNullOrEmpty(this.documentFetcher.value.section46FileUrl)) {
      documents.push(
        this.language.isMalay()
          ? "Seksyen 46<br>Makluman<br>Pertukaran<br>Alamat Berdaftar"
          : "Section 46<br>Notification of<br>Change<br>Registered Address"
      )
    }

    documents = documents.concat([
      this.language.isMalay() ? "Seksyen 51<br>Daftar<br>Pemegang Saham" : "Section 51<br>Register of<br>Members",
      this.language.isMalay() ? "Seksyen 58<br>Daftar<br>Pengarah..." : "Section 58<br>Register of<br>Directors...",
    ])

    if (!StringUtil.isNullOrEmpty(this.documentFetcher.value.section78FileUrl)) {
      documents.push(
        this.language.isMalay() ? "Seksyen 78<br>Return of<br>Allotment" : "Section 78<br>Return of<br>Allotment"
      )
    }

    if (!StringUtil.isNullOrEmpty(this.documentFetcher.value.constitutionFileUrl)) {
      documents.push(this.language.isMalay() ? "Perlembagaan<br>Syarikat" : "Company's<br>Constitution")
    }

    return documents
  }

  getBranchId(): string {
    if (!this.dcrRef) {
      return ""
    }

    return this.dcrRef.getBranchId()
  }

  getSignatories(): CompanyBankSignatory[] {
    if (!this.currentRef) {
      if (this.dcrRef) {
        return this.dcrRef.getSignatories()
      }

      return []
    }

    return this.currentRef.getSignatories()
  }

  getSignatoryType(): string {
    if (!this.dcrRef) {
      return ""
    }

    return this.dcrRef.getSignatoryType()
  }

  getAuthorisedPersonsForOnlineBanking(): OnlineBanking[] {
    if (!this.dcrRef) {
      return []
    }

    return this.dcrRef.getAuthorisedPersonsForOnlineBanking()
  }

  getOtherDetails():
    | AllianceBankApplicationDetails
    | CimbBankApplicationDetails
    | BankRakyatApplicationDetails
    | PublicBankApplicationDetails
    | null {
    if (!this.dcrRef) {
      return null
    }

    return this.dcrRef.getOtherDetails()
  }

  async downloadPdfs(): Promise<void> {
    let files = await this.getDownloadFiles()

    const additionalFiles = await this.getAdditionalDownloadFiles()
    files = files.concat(additionalFiles)

    await FileZipper.zipAndDownload(files, "Bank Account Opening.zip")
  }

  async getPdfPages(): Promise<HTMLElement[]> {
    let pages: HTMLElement[] = []

    if (this.dcrRef) {
      let docPages = await this.dcrRef.getPdfPages()
      pages = pages.concat(docPages)
    }

    if (this.noConstiDeclarationRef) {
      let docPages = await this.noConstiDeclarationRef.getPdfPages()
      pages = pages.concat(docPages)
    }

    for (let i = 0; i <= this.identificationRefs.value.length; i++) {
      let identificationRef = this.identificationRefs.value[i]
      if (!identificationRef) {
        continue
      }

      let identificationPage = await identificationRef.getPdfPages()
      pages = pages.concat(identificationPage)
    }

    return pages
  }

  async getDownloadFiles(): Promise<DownloadFileData[]> {
    let files: DownloadFileData[] = []

    for (let index = 0; index < this.documentsToDisplay.length; index++) {
      let url = this.documentsToDisplay[index]

      if (StringUtil.isNullOrEmpty(url)) {
        continue
      }

      let filename = ""

      switch (url) {
        case this.documentFetcher.value.section14FileUrl:
          filename = "Section 14 - Superform.pdf"
          break

        case this.documentFetcher.value.section15FileUrl:
          filename = "Section 15 - Notification of Incorporation.pdf"
          break

        case this.documentFetcher.value.section17FileUrl:
          filename = "Section 17 - Certificate of Incorporation.pdf"
          break

        case this.documentFetcher.value.section46FileUrl:
          filename = "Section 46 - Notification of Change of Registered Address.pdf"
          break

        case this.documentFetcher.value.section51FileUrl:
          filename = "Section 51 - Register of Members.pdf"
          break

        case this.documentFetcher.value.section58FileUrl:
          filename = "Section 58 & 236(2) - Appointment of First Company Secretary.pdf"
          break

        case this.documentFetcher.value.section78FileUrl:
          filename = "Section 78 - Return of Allotment.pdf"
          break

        case this.documentFetcher.value.constitutionFileUrl:
          filename = "Constitution.pdf"
          break
      }

      if (StringUtil.isNullOrEmpty(filename)) {
        continue
      }

      const response = await fetch(url)

      if (!response.ok) {
        continue
      }

      const blob = await response.blob()

      files.push(new DownloadFileData(URL.createObjectURL(blob), filename))
    }

    return files
  }

  async getAdditionalDownloadFiles(): Promise<DownloadFileData[]> {
    return []
  }

  get shareholdersForIdentification(): Shareholder[] {
    return this.shareholders.value.filter((s: Shareholder) => {
      return !this.directors.value.some((d: Director) => {
        return d.user?.id === s.user?.id
      })
    })
  }
}
