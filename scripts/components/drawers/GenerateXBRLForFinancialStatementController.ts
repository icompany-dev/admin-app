import type { PropsGenerateXBRLForFS } from "~/scripts/props/PropsGenerateXBRLForFS"
import { BaseDrawerController } from "./BaseDrawerController"
import { FinancialStatementXBRLGenerator } from "~/scripts/library/FinancialStatementXBRLGenerator"
import type { AccountingStandard } from "~/scripts/types/AnnualReturnXBRLGenerator"
import { StringUtil } from "~/scripts/utils/String"
import type {
  DirectorsReportDisclosures,
  MbrsFinancialData,
} from "~/scripts/types/financial-statement-xbrl-generator/Mbrs"
import { Error } from "~/scripts/library/Error"
import { MsicCode } from "~/scripts/models/MsicCode"
import type {
  AccountingPolicyRowDef,
  CashFlowRowDef,
  CiRowDef,
  IssuedCapitalColumnDef,
  IssuedCapitalRowDef,
  OtherNoteRowDef,
  RelatedPartyColumnDef,
  RelatedPartyRowDef,
  SocieColumnDef,
  SocieRowDef,
  SofpDetailRowDef,
  SofpRowDef,
  SoplDetailRowDef,
  SoplRowDef,
  ValidationIssue,
  XbrlNavGroup,
  XbrlRowItem,
  XbrlTabId,
  XbrlTabItem,
} from "~/scripts/types/financial-statement-xbrl-generator/XbrlForm"
import { Director } from "~/scripts/models/Director"

export class GenerateXBRLForFinancialStatementController extends BaseDrawerController {
  fsFileUrl: Ref<string> = ref<string>("")
  fsFileName: Ref<string> = ref<string>("")
  msicCodes: Ref<MsicCode[]> = ref<MsicCode[]>([])
  directors: Ref<Director[]> = ref<Director[]>([])

  xbrlGenerator = ref<FinancialStatementXBRLGenerator>(new FinancialStatementXBRLGenerator("MPERS"))

  isUseMpers: Ref<boolean> = ref<boolean>(true)
  isGeneratingXBRL: Ref<boolean> = ref<boolean>(false)

  activeTab: Ref<XbrlTabId> = ref<XbrlTabId>("filing_info")
  isYearEndEditable: Ref<boolean> = ref<boolean>(false)
  isEditingDirectorsReport: Ref<boolean> = ref<boolean>(false)
  isEditingStatementByDirectors: Ref<boolean> = ref<boolean>(false)
  isEditingBusinessReview: Ref<boolean> = ref<boolean>(false)
  isEditingAuditorsReport: Ref<boolean> = ref<boolean>(false)
  editingTextBlocks: Ref<Record<string, boolean>> = ref<Record<string, boolean>>({})

  showAllSocieColumns: Ref<boolean> = ref<boolean>(false)
  showAllIssuedCapitalColumns: Ref<boolean> = ref<boolean>(false)
  showAllRelatedPartyColumns: Ref<boolean> = ref<boolean>(false)

  mappedData: Ref<MbrsFinancialData | null> = ref<MbrsFinancialData | null>(null)
  validationErrors: Ref<string[]> = ref<string[]>([])
  ocrError: Ref<string> = ref<string>("")

  constructor(props: PropsGenerateXBRLForFS, emitEvents: any) {
    super(emitEvents)

    this.setDataFromProps(props)
  }

  async setDataFromProps(props: PropsGenerateXBRLForFS): Promise<void> {
    this.fsFileUrl.value = props.fsFileUrl
    this.fsFileName.value = props.fsFileName
    this.mappedData.value = props.mappedData
    this.msicCodes.value = props.msicCodes
    this.directors.value = props.directors

    if (this.mappedData.value !== null) {
      this.mappedData.value.dei.businessActivities = this.msicCodes.value.map((msicCode: MsicCode) => {
        return {
          msicCode: msicCode.code,
          businessDescription: msicCode.descriptionEn,
        }
      })
      return
    }

    await this.runOcr()

    this.initDirectorsReport()
  }

  resetValues(): void {
    //NOTE (Bahiyah): We don't reset because this is specific to the submission
    // this.cleanup()
    // this.fsFileUrl.value = ""
    // this.fsFileName.value = ""
    // this.mappedData.value = null
    // this.validationErrors.value = []
    // this.ocrError.value = ""
    // this.isGeneratingXBRL.value = false
    // this.activeTab.value = "bs"
  }

  cleanup(): void {
    this.xbrlGenerator.value.cleanup()
  }

  setActiveTab(tabId: XbrlTabId): void {
    this.activeTab.value = tabId
  }

  onUseMpersClicked(isUseMpers: boolean): void {
    this.isUseMpers.value = isUseMpers

    const accountingStandard: AccountingStandard = this.isUseMpers.value ? "MPERS" : "MFRS"
    this.xbrlGenerator.value.setStandard(accountingStandard)

    if (this.mappedData.value) {
      this.mappedData.value.dei.standard = accountingStandard
    }
  }

  async runOcr(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.fsFileUrl.value)) {
      return
    }

    this.ocrError.value = ""
    this.validationErrors.value = []
    this.mappedData.value = null

    await this.xbrlGenerator.value.runOcr(
      this.fsFileUrl.value,
      this.fsFileName.value,
      (data: MbrsFinancialData | null, err?: string) => {
        if (err || !data) {
          this.ocrError.value =
            err ||
            (this.language.isMalay()
              ? "Gagal mengekstrak data penyata kewangan."
              : "Failed to extract financial statement data.")
          return
        }

        this.mappedData.value = JSON.parse(JSON.stringify(data)) as MbrsFinancialData
        this.emitEvents("dataMapped", this.mappedData.value)
      }
    )
  }

  initDirectorsReport(): void {
    if (this.mappedData.value && !this.mappedData.value.directorsReport) {
      this.mappedData.value.directorsReport = {
        dividendStatus: "Not applicable",
        contingentLiabilityWithin12Months: "No",
        materialUnusualItemsOccurred: "No",
        directorsOtherBenefitsByContract: "No",
        dateOfSigning: this.mappedData.value.dei.dates.boardApproval || "",
      }
    }
  }

  addMsicCode(): void {
    if (!this.mappedData.value || !this.canAddMsicCode) {
      return
    }

    this.mappedData.value.dei.businessActivities.push({
      msicCode: "",
      businessDescription: "",
    })
  }

  removeMsicCode(index: number): void {
    const list = this.mappedData.value?.dei.businessActivities
    if (!list || list.length <= 1) {
      return // Keep at least 1 row
    }

    list.splice(index, 1)
  }

  async onProceedClicked(): Promise<void> {
    if (!this.mappedData.value) return

    if (this.hasBlockingErrors) {
      const firstError = this.validationIssues.find((i) => i.severity === "error")
      if (firstError) {
        this.jumpToIssue(firstError)
      }
      this.validationErrors.value = this.validationIssues.filter((i) => i.severity === "error").map((i) => i.message)
      return
    }

    this.validationErrors.value = []
    const { isValid, errors } = this.xbrlGenerator.value.confirmData(this.mappedData.value)
    if (!isValid) {
      this.validationErrors.value = errors
      return
    }

    this.isGeneratingXBRL.value = true

    try {
      const response = await this.xbrlGenerator.value.generateZipPackage()
      this.triggerBrowserDownload(response.zipBlob, response.filename)
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        const error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isGeneratingXBRL.value = false
    }
  }

  private triggerBrowserDownload(blob: Blob, filename: string): void {
    if (!import.meta.client) return
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  toggleYearEndEdit(): void {
    this.isYearEndEditable.value = !this.isYearEndEditable.value
  }

  toggleDirectorsReportEdit(): void {
    this.isEditingDirectorsReport.value = !this.isEditingDirectorsReport.value
  }

  toggleStatementByDirectorsEdit(): void {
    this.isEditingStatementByDirectors.value = !this.isEditingStatementByDirectors.value
  }

  toggleBusinessReviewEdit(): void {
    this.isEditingBusinessReview.value = !this.isEditingBusinessReview.value
  }

  toggleAuditorsReportEdit(): void {
    this.isEditingAuditorsReport.value = !this.isEditingAuditorsReport.value
  }

  toggleSocieColumns(): void {
    this.showAllSocieColumns.value = !this.showAllSocieColumns.value
  }

  toggleTextBlock(key: string): void {
    this.editingTextBlocks.value[key] = !this.editingTextBlocks.value[key]
  }

  toggleIssuedCapitalColumns(): void {
    this.showAllIssuedCapitalColumns.value = !this.showAllIssuedCapitalColumns.value
  }

  toggleRelatedPartyColumns(): void {
    this.showAllRelatedPartyColumns.value = !this.showAllRelatedPartyColumns.value
  }

  onDirectorCountChanged(count: number): void {
    if (!this.mappedData.value) return
    const list = this.mappedData.value.directors

    if (count === 2 && list.length < 2) {
      list.push({
        name: "",
        idType: "MyKad",
        idNumber: "",
        isPrimarilyResponsibleForFinance: false,
      })
    } else if (count === 1 && list.length > 1) {
      list.splice(1)
    }
  }

  goToSofpDetail(sectionId: string): void {
    this.activeTab.value = "sofp_details"
    nextTick(() => {
      const el = document.getElementById(sectionId)
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" })
      }
    })
  }

  goToSoplDetail(sectionId: string): void {
    this.activeTab.value = "sopl_details"
    nextTick(() => {
      const el = document.getElementById(sectionId)
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" })
      }
    })
  }

  getSocieCellValue(period: "current" | "prior", row: SocieRowDef, col: SocieColumnDef): number {
    if (!this.mappedData.value || !row.source) return 0
    const p = this.mappedData.value[period]
    const prev = this.mappedData.value.prior

    if (row.source === "opening") {
      if (period === "prior") return 0
      if (col.field === "issuedCapital") return prev.balanceSheet.issuedCapital
      if (col.field === "retainedEarnings") return prev.balanceSheet.retainedEarnings
      return prev.balanceSheet.equityAttributableToOwners
    }
    if (row.source === "profitLoss") {
      if (col.field === "issuedCapital") return 0
      return p.incomeStatement.profitLossFromContinuingOperations
    }
    if (row.source === "issue") {
      if (period === "prior") return 0
      const issued = this.mappedData.value.current.sharesIssuedDuringPeriodAmount
      if (col.field === "retainedEarnings") return 0
      return issued
    }
    if (row.source === "closing") {
      if (col.field === "issuedCapital") return p.balanceSheet.issuedCapital
      if (col.field === "retainedEarnings") return p.balanceSheet.retainedEarnings
      return p.balanceSheet.equityAttributableToOwners
    }
    return 0
  }

  setDirectorCount(count: number): void {
    if (!this.mappedData.value) {
      return
    }

    const dirs = this.mappedData.value.directors
    if (count === 2 && dirs.length < 2) {
      this.mappedData.value.directors.push({
        name: "",
        idType: "MyKad",
        idNumber: "",
        isPrimarilyResponsibleForFinance: false,
      })
    } else if (count === 1 && dirs.length > 1) {
      this.mappedData.value.directors.splice(1)
    }
  }

  onSelectDirector(index: number, selectedName: string): void {
    if (!this.mappedData.value) {
      return
    }

    const dirs = this.mappedData.value.directors
    if (!dirs[index]) {
      dirs[index] = {
        name: "",
        idType: "MyKad",
        idNumber: "",
        isPrimarilyResponsibleForFinance: index === 0,
      }
    }

    dirs[index].name = selectedName

    const match = (this.directors.value || []).find((d) => d?.name === selectedName)
    if (match) {
      dirs[index].idType = match.identificationType?.toLowerCase() === "passport" ? "Passport" : "MyKad"
      dirs[index].idNumber = match.identification ?? ""
    } else {
      dirs[index].idType = "MyKad"
      dirs[index].idNumber = ""
    }
  }

  // --- State Getters ---

  get isOcrRunning(): boolean {
    return this.xbrlGenerator.value.isOcrRunning || !this.mappedData.value
  }

  get isCurrentBalanced(): boolean {
    const bs = this.mappedData.value?.current.balanceSheet
    if (!bs) return false
    return (
      bs.assets === bs.equityAndLiabilities &&
      bs.equityAndLiabilities === bs.equityAttributableToOwners + bs.liabilities
    )
  }

  get isPriorBalanced(): boolean {
    const bs = this.mappedData.value?.prior.balanceSheet
    if (!bs) return false
    return (
      bs.assets === bs.equityAndLiabilities &&
      bs.equityAndLiabilities === bs.equityAttributableToOwners + bs.liabilities
    )
  }

  get canProceed(): boolean {
    return (
      !this.isOcrRunning &&
      !this.isGeneratingXBRL.value &&
      this.mappedData.value !== null &&
      this.isCurrentBalanced &&
      this.isPriorBalanced &&
      !this.hasBlockingErrors
    )
  }

  // --- Label & Config Getters ---

  get drawerTitle(): string {
    return this.language.isMalay() ? "Jana XBRL bagi Penyata Kewangan" : "Generate XBRL for Financial Statements"
  }

  get retryOcrLabel(): string {
    return this.language.isMalay() ? "Cuba Semula OCR" : "Retry OCR"
  }

  get validationErrorTitle(): string {
    return this.language.isMalay()
      ? "Sila selesaikan ralat berikut:"
      : "Please resolve the following before generating:"
  }

  get ocrLoadingTitle(): string {
    return this.language.isMalay() ? "Mengekstrak data penyata kewangan..." : "Extracting financial statement data..."
  }

  get ocrLoadingHint(): string {
    return this.language.isMalay()
      ? "Sila tunggu sebentar sementara AI memproses PDF."
      : "Please wait while Gemini AI processes your PDF."
  }

  get emptyDataHint(): string {
    return this.language.isMalay() ? "Tiada data yang diekstrak lagi." : "No extracted data available yet."
  }

  get currentBalanceLabel(): string {
    const prefix = this.language.isMalay() ? "Semasa" : "Current"
    const status = this.isCurrentBalanced
      ? this.language.isMalay()
        ? "Seimbang"
        : "Balanced"
      : this.language.isMalay()
        ? "Tidak Seimbang"
        : "Out of Balance"
    return `${prefix}: ${status}`
  }

  get priorBalanceLabel(): string {
    const prefix = this.language.isMalay() ? "Terdahulu" : "Prior"
    const status = this.isPriorBalanced
      ? this.language.isMalay()
        ? "Seimbang"
        : "Balanced"
      : this.language.isMalay()
        ? "Tidak Seimbang"
        : "Out of Balance"
    return `${prefix}: ${status}`
  }

  get lineItemHeader(): string {
    return this.language.isMalay() ? "Butiran" : "Line Item"
  }

  get deiLabels() {
    const my = this.language.isMalay()
    return {
      entityName: my ? "Nama Entiti" : "Entity Name",
      newRegNo: my ? "No. Pendaftaran Baru" : "New Reg No (12-digit)",
      oldRegNo: my ? "No. Pendaftaran Lama" : "Old Reg No",
      msicHeading: my ? "Kod MSIC & Aktiviti Perniagaan" : "MSIC Codes & Business Activities",
      msicCode: my ? "Kod MSIC" : "MSIC Code",
      businessDescription: my ? "Keterangan Perniagaan" : "Business Description",
      addMsic: my ? "+ Tambah Kod MSIC" : "+ Add MSIC Code",
      removeMsic: my ? "Buang" : "Remove",
      currentStart: my ? "Mula Tahun Kewangan Semasa" : "Current FY Start",
      currentEnd: my ? "Tamat Tahun Kewangan Semasa" : "Current FY End",
      priorStart: my ? "Mula Tahun Kewangan Terdahulu" : "Prior FY Start",
      priorEnd: my ? "Tamat Tahun Kewangan Terdahulu" : "Prior FY End",
      employees: my ? "Bilangan Pekerja" : "Number of Employees",
      rounding: my ? "Tahap Pembundaran" : "Rounding Level",
    }
  }

  get signerLabels() {
    const my = this.language.isMalay()
    return {
      directorHeading: my ? "Pengarah Penandatangan" : "Director Signing Report",
      directorName: my ? "Nama Pengarah" : "Director Name",
      idType: my ? "Jenis ID" : "ID Type",
      idNumber: my ? "No. ID" : "ID Number",
      auditorHeading: my ? "Butiran Juruaudit" : "Auditor Details",
      firmName: my ? "Nama Firma Audit" : "Audit Firm Name",
      firmRegNo: my ? "No. Pendaftaran Firma" : "Firm Reg No (e.g. AF1300)",
      auditorName: my ? "Nama Juruaudit" : "Auditor Name",
      licenseNo: my ? "No. Lesen" : "License Number",
      opinionType: my ? "Jenis Pendapat" : "Opinion Type",
      reportDate: my ? "Tarikh Laporan" : "Report Date",
    }
  }

  // get tabs(): XbrlTabItem[] {
  //   const my = this.language.isMalay()
  //   return [
  //     { id: "dei", label: my ? "Entiti & DEI" : "Entity & DEI" },
  //     { id: "bs", label: my ? "Kunci Kira-Kira" : "Balance Sheet" },
  //     { id: "is", label: my ? "Penyata Pendapatan" : "Income Statement" },
  //     { id: "signers", label: my ? "Pengarah & Juruaudit" : "Director & Auditor" },
  //   ]
  // }

  get balanceSheetRows(): XbrlRowItem<keyof MbrsFinancialData["current"]["balanceSheet"]>[] {
    const my = this.language.isMalay()
    return [
      { key: "nonCurrentAssets", label: my ? "Aset Bukan Semasa" : "Non-Current Assets", bold: false },
      {
        key: "propertyPlantAndEquipment",
        label: my ? "Hartanah, Loji & Peralatan" : "Property, Plant & Equipment",
        bold: false,
      },
      { key: "currentAssets", label: my ? "Aset Semasa" : "Current Assets", bold: false },
      {
        key: "tradeAndOtherCurrentReceivables",
        label: my ? "Penghutang Dagangan & Lain" : "Trade & Other Receivables",
        bold: false,
      },
      { key: "cashAndBankBalances", label: my ? "Tunai & Baki Bank" : "Cash & Bank Balances", bold: false },
      { key: "assets", label: my ? "Jumlah Aset" : "Total Assets", bold: true },
      { key: "issuedCapital", label: my ? "Modal Diterbitkan" : "Issued Capital", bold: false },
      { key: "retainedEarnings", label: my ? "Perolehan Tertahan" : "Retained Earnings", bold: false },
      { key: "equityAttributableToOwners", label: my ? "Jumlah Ekuiti" : "Total Equity", bold: true },
      { key: "nonCurrentLiabilities", label: my ? "Liabiliti Bukan Semasa" : "Non-Current Liabilities", bold: false },
      { key: "currentLiabilities", label: my ? "Liabiliti Semasa" : "Current Liabilities", bold: false },
      { key: "liabilities", label: my ? "Jumlah Liabiliti" : "Total Liabilities", bold: true },
      {
        key: "equityAndLiabilities",
        label: my ? "Jumlah Ekuiti & Liabiliti" : "Total Equity & Liabilities",
        bold: true,
      },
    ]
  }

  get incomeStatementRows(): XbrlRowItem<keyof MbrsFinancialData["current"]["incomeStatement"]>[] {
    const my = this.language.isMalay()
    return [
      { key: "revenue", label: my ? "Hasil" : "Revenue", bold: true },
      { key: "costOfSales", label: my ? "Kos Jualan" : "Cost of Sales", bold: false },
      { key: "grossProfit", label: my ? "Untung Kasar" : "Gross Profit", bold: true },
      { key: "otherIncome", label: my ? "Pendapatan Lain" : "Other Income", bold: false },
      { key: "administrativeExpense", label: my ? "Perbelanjaan Pentadbiran" : "Administrative Expenses", bold: false },
      {
        key: "profitLossFromOperatingActivities",
        label: my ? "Untung / (Rugi) Operasi" : "Operating Profit / (Loss)",
        bold: false,
      },
      { key: "financeCosts", label: my ? "Kos Kewangan" : "Finance Costs", bold: false },
      {
        key: "profitLossBeforeTax",
        label: my ? "Untung / (Rugi) Sebelum Cukai" : "Profit / (Loss) Before Tax",
        bold: true,
      },
      { key: "incomeTaxExpense", label: my ? "Perbelanjaan Cukai" : "Income Tax Expense", bold: false },
      {
        key: "profitLossFromContinuingOperations",
        label: my ? "Untung / (Rugi) Selepas Cukai" : "Profit / (Loss) After Tax",
        bold: true,
      },
    ]
  }

  get navGroups(): XbrlNavGroup[] {
    const my = this.language.isMalay()
    return [
      {
        id: "disclosure",
        title: my ? "PENDEDAHAN" : "DISCLOSURE",
        items: [
          { id: "filing_info", label: my ? "Maklumat Pemfailan" : "Filing Information" },
          { id: "scope_of_filing", label: my ? "Skop Pemfailan" : "Scope Of Filing" },
          { id: "directors_report", label: my ? "Laporan Pengarah" : "Directors Report" },
          { id: "statement_by_directors", label: my ? "Penyata Pengarah" : "Statement By Directors" },
          { id: "business_review", label: my ? "Semakan Perniagaan" : "Business Review" },
          { id: "auditors_report", label: my ? "Laporan Juruaudit" : "Auditors Report" },
        ],
      },
      {
        id: "statements",
        title: my ? "PENYATA" : "STATEMENTS",
        items: [
          { id: "sofp", label: "SOFP CurNonCu" },
          { id: "sofp_details", label: "SOFP CurNonCu - Details" },
          { id: "sopl", label: "SOPL Function" },
          { id: "sopl_details", label: "SOPL Function - Details" },
          { id: "ci", label: "CI - After Tax" },
          { id: "cash_flow", label: "Cash Flow - Indirect" },
          { id: "socie", label: "SOCIE" },
        ],
      },
      {
        id: "notes",
        title: my ? "NOTA" : "NOTES",
        items: [
          { id: "note_corporate", label: "Note - Corporate Info" },
          { id: "note_accounting", label: "Note - Accounting Policy" },
          { id: "note_other", label: "Note - Other" },
          { id: "note_issued_capital", label: "Note - Issued Capital" },
          { id: "note_related_party", label: "Note - Related Party" },
        ],
      },
    ]
  }

  get filingInfoLabels() {
    const my = this.language.isMalay()
    return {
      sectionTitle: my ? "Maklumat Pemfailan Am" : "General Filing Information",
      warningBadge: my ? "Penting" : "Important",
      warningText: my
        ? "Sahkan tarikh akhir tahun dahulu — mengubahnya kemudian mungkin menjejaskan suntingan lain."
        : "Verify the year-end dates first — changing them later may affect your other edits.",
      modifyYearEnd: this.isYearEndEditable.value
        ? my
          ? "Kunci Tarikh"
          : "Lock Year End"
        : my
          ? "Ubah Tarikh Akhir"
          : "Modify Year End",
      newRegNo: my ? "No. Pendaftaran Syarikat Baru" : "New Company registration number",
      oldRegNo: my ? "No. Pendaftaran Syarikat" : "Company registration number",
      entityName: my ? "Nama syarikat" : "Name of company",
      origin: my ? "Asal syarikat" : "Origin of company",
      status: my ? "Status syarikat" : "Status of company",
      type: my ? "Jenis syarikat" : "Types of company",
      application: my ? "Permohonan penyerahan" : "Application of submission",
      currentStart: my ? "Tarikh mula tahun kewangan semasa" : "Company's current financial year start date",
      currentEnd: my ? "Tarikh tamat tahun kewangan semasa" : "Company's current financial year end date",
      priorStart: my ? "Tarikh mula tahun kewangan terdahulu" : "Company's previous financial year start date",
      priorEnd: my ? "Tarikh tamat tahun kewangan terdahulu" : "Company's previous financial year end date",
      auditStatus: my ? "Status audit penyata kewangan" : "Disclosure of financial statements audit status",
      basis: my ? "Asas piawaian perakaunan" : "Basis of accounting standards applied",
      submissionType: my ? "Jenis penyerahan" : "Type of submission",
      natureOfFS: my ? "Sifat penyata kewangan" : "Nature of financial statements",
      currency: my ? "Mata wang persembahan" : "Description of presentation currency",
      functionalCurrency: my ? "Mata wang fungsian" : "Description of functional currency",
      rounding: my ? "Tahap pembundaran" : "Level of rounding used in financial statements",
      software: my ? "Nama dan versi perisian" : "Name and version of software used to generate XBRL file",
      taxonomyVersion: my ? "Versi taksonomi" : "Taxonomy version",
    }
  }

  get scopeOfFilingLabels() {
    const my = this.language.isMalay()
    return {
      // Section 1
      particularsHeading: my
        ? "Butiran Penyata Kewangan dan Laporan"
        : "Particulars of Financial Statements and Reports",
      boardApproval: my
        ? "Tarikh penyata kewangan diluluskan oleh Lembaga Pengarah"
        : "Date of financial statements approved by Board of Directors",
      circulation: my
        ? "Tarikh edaran penyata kewangan dan laporan kepada ahli"
        : "Date of circulation of financial statements and reports to members",
      agmDate: my
        ? "Tarikh penyata kewangan dan laporan dibentangkan di AGM"
        : "Date of financial statements and reports laid in annual general meeting",
      statutoryDeclaration: my ? "Tarikh Akuan Berkanun" : "Date of Statutory Declaration",
      stockExchange: my
        ? "Pendedahan sama ada saham syarikat didagangkan di bursa saham"
        : "Disclosure on whether company's shares are traded on any official stock exchange",
      incorporationReg: my
        ? "Pendedahan peraturan yang diguna pakai semasa pemerbadanan"
        : "Disclosure of the regulation applied during incorporation of the company",
      interestScheme: my
        ? "Pendedahan penglibatan sebagai syarikat pengurusan di bawah Akta Skim Kepentingan 2016"
        : "Disclosure on whether company involved as management company under Interest Scheme Act 2016",
      bnmRegulated: my
        ? "Pendedahan sama ada syarikat dikawal selia oleh Bank Negara Malaysia"
        : "Disclosure of whether company regulated by Bank Negara Malaysia at the financial year end",

      // Section 2
      natureOfBusinessHeading: my ? "Sifat perniagaan" : "Nature of business",
      msicCode: my ? "Kod MSIC" : "MSIC Code",
      businessDescription: my ? "Keterangan perniagaan" : "Description of business",
      addMsic: my ? "+ Tambah Perniagaan" : "+ Add Business",
      removeMsic: my ? "Buang" : "Remove",

      // Section 3
      approvedAppHeading: my
        ? "Permohonan Diluluskan Daripada Pendaftar Atau Menteri"
        : "Approved Application From The Registrar Or Minister",
      exemptionWaiver: my
        ? "Penerangan sama ada syarikat memohon pengecualian, penepian atau lanjutan masa"
        : "Description on whether company had applied for any exemption, waiver, relief or extension of time",
      sofpMethod: my
        ? "Kaedah penyediaan Penyata Kedudukan Kewangan"
        : "Method used for preparing Statement of Financial Position",
      soplMethod: my
        ? "Kaedah penyediaan Penyata Untung atau Rugi"
        : "Method used for preparing Statement of Profit or Loss",
      ciMethod: my
        ? "Kaedah penyediaan Penyata Pendapatan Komprehensif"
        : "Method used for preparing Statement of Comprehensive Income",
      socieMethod: my
        ? "Kaedah mewakili perubahan dalam ekuiti entiti"
        : "Method used for representing changes in an entity's equity",
      cfMethod: my ? "Kaedah penyediaan Penyata Aliran Tunai" : "Method used for preparing Statement of Cash Flows",

      // Section 4
      changesHeading: my
        ? "Perubahan Daripada Pemfailan Penyata Kewangan XBRL Terkemudian"
        : "Changes From Subsequent XBRL Financial Statements Filing",
      restated: my
        ? "Pendedahan sama ada nilai tempoh perbandingan dinyatakan semula"
        : "Disclosure on whether comparative period values are restated",
      openingChanged: my
        ? "Pendedahan sama ada penyata pembukaan berubah akibat piawaian perakaunan"
        : "Disclosure on whether opening statements changed due to changes in accounting standards",
      reclassChanged: my
        ? "Pendedahan sama ada pengelasan semula penyata kewangan terdahulu berubah"
        : "Disclosure on whether reclassification of previous financial statements changed",
      durationChanged: my
        ? "Penerangan sama ada syarikat menukar tempoh pelaporan kewangan"
        : "Description on whether company changed the duration of financial reporting period",
    }
  }

  get directorsReportLabels() {
    const my = this.language.isMalay()
    return {
      sectionTitle: my ? "Laporan Pengarah" : "Director's Report",
      textBlock: my ? "Pendedahan Laporan Pengarah [blok teks]" : "Disclosure of Director's Report [text block]",
      editBtn: this.isEditingDirectorsReport.value ? (my ? "Selesai" : "Done") : my ? "Sunting" : "Edit",
      numDirectors: my
        ? "Bilangan pengarah yang menandatangani laporan Pengarah"
        : "Number of directors signing Director's report",
      firstName: my
        ? "Nama pengarah pertama yang menandatangani laporan Pengarah"
        : "Name of first director who signed Director's report",
      firstIdType: my
        ? "Jenis pengenalan pengarah pertama"
        : "Type of identification of first director who signed director's report",
      firstIdNo: my
        ? "Nombor pengenalan pengarah pertama"
        : "Identification number of the first director who signed director's report",
      secondName: my
        ? "Nama pengarah kedua yang menandatangani laporan Pengarah"
        : "Name of second director who signed the director's report",
      secondIdType: my
        ? "Jenis pengenalan pengarah kedua"
        : "Type of identification of second director who signed Director's report",
      secondIdNo: my
        ? "Nombor pengenalan pengarah kedua"
        : "Identification number of the second director who signed the director's report",
      dividendStatus: my
        ? "Pendedahan status dividen (dividen akhir)"
        : "Disclosure of status of dividend (final dividend)",
      contingentLiability: my
        ? "Pendedahan liabiliti luar jangka atau lain-lain yang boleh dikuatkuasakan dalam tempoh 12 bulan"
        : "Disclosure of contingent or other liability being enforceable within twelve months after the end of financial year",
      materialItems: my
        ? "Pendedahan berlakunya sebarang perkara, transaksi atau peristiwa yang penting atau luar biasa"
        : "Disclosure of occurrence of any substantial, material or unusual in nature items, transactions or events",
      directorsBenefits: my
        ? "Pendedahan pengarah menerima atau berhak menerima manfaat lain melalui kontrak"
        : "Disclosure of directors received or become entitled to receive other benefits by reason of contract made by company or related corporation",
      signingDate: my ? "Tarikh menandatangani laporan pengarah" : "Date of signing director's report",
    }
  }

  get statementByDirectorsLabels() {
    const my = this.language.isMalay()
    return {
      sectionTitle: my ? "Penyata oleh Pengarah" : "Statement by Directors",
      textBlock: my
        ? "Pendedahan Penyata oleh Pengarah [blok teks]"
        : "Disclosure of Statement by Directors [text block]",
      editBtn: this.isEditingStatementByDirectors.value ? (my ? "Selesai" : "Done") : my ? "Sunting" : "Edit",
      directorsOpinion: my
        ? "Pendedahan pendapat pengarah bahawa penyata kewangan disediakan mengikut piawaian perakaunan yang diluluskan"
        : "Disclosure of directors opinion that the financial statements or consolidated financial statements are drawn up in accordance with approved accounting standards and reflect true and fair view of financial position and performance of the company and the group",
      numDirectors: my
        ? "Bilangan pengarah yang menandatangani Penyata oleh Pengarah"
        : "Number of directors signing Statement by Directors",
      firstName: my
        ? "Nama pengarah pertama yang menandatangani Penyata oleh Pengarah"
        : "Name of first director who signed Statement by Directors",
      firstFinanceResp: my
        ? "Pendedahan sama ada pengarah pertama juga bertanggungjawab terutamanya ke atas pengurusan kewangan syarikat"
        : "Disclosure whether the first director is also primarily responsible for financial management of the company",
      firstIdType: my
        ? "Jenis pengenalan pengarah pertama"
        : "Type of identification of first director who signed Statement by Directors",
      firstIdNo: my
        ? "Nombor pengenalan pengarah pertama"
        : "Identification number of the first director who signed Statement by Directors",
      secondName: my
        ? "Nama pengarah kedua yang menandatangani Penyata oleh Pengarah"
        : "Name of second director who signed Statement by Directors",
      secondFinanceResp: my
        ? "Pendedahan sama ada pengarah kedua juga bertanggungjawab terutamanya ke atas pengurusan kewangan syarikat"
        : "Disclosure whether the second director is also primarily responsible for financial management of the company",
      secondIdType: my
        ? "Jenis pengenalan pengarah kedua"
        : "Type of identification of second director who signed Statement by Directors",
      secondIdNo: my
        ? "Nombor pengenalan pengarah kedua"
        : "Identification number of second director who signed Statement by Directors",
      otherPersonName: my
        ? "Nama individu lain yang bertanggungjawab terutamanya ke atas pengurusan kewangan syarikat"
        : "Name of other person primarily responsible for financial management of the company",
      otherPersonIdType: my
        ? "Jenis pengenalan individu lain tersebut"
        : "Type of identification of other person primarily responsible for financial management of the company",
      otherPersonIdNo: my
        ? "Nombor pengenalan individu lain tersebut"
        : "Identification number of other person primarily responsible for financial management of the company",
      signingDate: my ? "Tarikh menandatangani penyata oleh pengarah" : "Date of signing statement by directors",
      respYes: my
        ? "Bertanggungjawab terutamanya ke atas pengurusan kewangan syarikat"
        : "Primarily responsible for financial management of the company",
      respNo: my
        ? "Tidak bertanggungjawab terutamanya ke atas pengurusan kewangan syarikat"
        : "Not primarily responsible for financial management of the company",
      pleaseSelect: my ? "Sila Pilih" : "Please Select",
    }
  }

  get businessReviewLabels() {
    const my = this.language.isMalay()
    return {
      textBlock: my
        ? "Pendedahan penyata oleh pengarah bagi semakan perniagaan [blok teks]"
        : "Disclosure of statement by directors for business review [text block]",
      editBtn: this.isEditingBusinessReview.value ? (my ? "Selesai" : "Done") : my ? "Sunting" : "Edit",
      reviewSummary: my
        ? "Pendedahan semakan perniagaan sama ada mengenai isu alam sekitar, pekerja atau sosial dan komuniti"
        : "Disclosure of business review either on environmental, employees or social and community issues",
      environmental: my ? "Hal ehwal alam sekitar" : "Environmental matters",
      employees: my ? "Pekerja syarikat" : "Company's employees",
      social: my ? "Isu sosial dan komuniti" : "Social and community issues",
      others: my ? "Lain-lain" : "Others",
      otherReview: my
        ? "Pendedahan semakan perniagaan lain yang diguna pakai"
        : "Disclosure of other business review applied",
      employeesHeading: my ? "Butiran pekerja syarikat" : "Details of company's employees",
      numberOfEmployees: my ? "Bilangan pekerja" : "Number of employees",
      pleaseSelect: my ? "Sila Pilih" : "Please Select",
    }
  }

  get malaysianStates(): string[] {
    return [
      "JOHOR",
      "KEDAH",
      "KELANTAN",
      "MELAKA",
      "NEGERI SEMBILAN",
      "PAHANG",
      "PERAK",
      "PERLIS",
      "PULAU PINANG",
      "SABAH",
      "SARAWAK",
      "SELANGOR",
      "TERENGGANU",
      "W.P. KUALA LUMPUR",
      "W.P. LABUAN",
      "W.P. PUTRAJAYA",
    ]
  }

  get auditorsReportLabels() {
    const my = this.language.isMalay()
    return {
      reportHeading: my ? "Laporan Juruaudit" : "Auditor's report",
      textBlock: my
        ? "Pendedahan laporan juruaudit kepada ahli [blok teks]"
        : "Disclosure of auditor's report to members [text block]",
      editBtn: this.isEditingAuditorsReport.value ? (my ? "Selesai" : "Done") : my ? "Sunting" : "Edit",
      opinionType: my ? "Jenis pendapat juruaudit" : "Type of auditor's opinion",
      signingDate: my ? "Tarikh menandatangani laporan juruaudit" : "Date of signing auditor's report",
      infoHeading: my ? "Maklumat juruaudit" : "Auditors information",
      licenseNo: my ? "Nombor lesen juruaudit" : "License number of auditor",
      auditorName: my ? "Nama juruaudit yang menandatangani laporan" : "Name of auditor signing report",
      firmRegNo: my ? "Nombor pendaftaran firma audit" : "Registration number of audit firm",
      firmName: my ? "Nama firma audit" : "Name of audit firm",
      addressOne: my ? "Alamat baris 1" : "Address line 1",
      addressTwo: my ? "Alamat baris 2" : "Address line 2",
      addressThree: my ? "Alamat baris 3" : "Address line 3",
      postcode: my ? "Poskod" : "Postcode",
      town: my ? "Bandar" : "Town",
      state: my ? "Negeri" : "State",
      pleaseSelect: my ? "Sila Pilih" : "Please Select",
    }
  }

  get sofpLabels() {
    const my = this.language.isMalay()
    return {
      heading: my ? "Penyata kedudukan kewangan" : "Statement of financial position",
      currentYear: my ? "Tahun Semasa" : "Current Year",
      previousYear: my ? "Tahun Terdahulu" : "Previous Year",
      seeDetails: my ? "Lihat butiran" : "See details",
      balanced: my ? "Seimbang" : "Balanced",
      outOfBalance: my ? "Tidak Seimbang" : "Out of Balance",
    }
  }

  get sofpRows(): SofpRowDef[] {
    const my = this.language.isMalay()
    return [
      { id: "sec_assets", label: my ? "Aset" : "Assets", type: "section" },

      // --- Non-current assets ---
      { id: "sub_nca", label: my ? "Aset bukan semasa" : "Non-current assets", type: "subsection" },
      {
        id: "ppe",
        label: my ? "Hartanah, loji dan peralatan" : "Property, plant and equipment",
        type: "item",
        key: "propertyPlantAndEquipment",
        hasDetails: true,
        detailSectionId: "detail-ppe",
      },
      {
        id: "inv_prop",
        label: my ? "Hartanah pelaburan" : "Investment properties",
        type: "item",
        key: "investmentProperties",
        hasDetails: true,
        detailSectionId: "detail-inv-prop",
      },
      {
        id: "bio_assets_nc",
        label: my ? "Aset biologi" : "Biological assets",
        type: "item",
        key: "nonCurrentBiologicalAssets",
      },
      {
        id: "intangibles",
        label: my ? "Aset tidak ketara" : "Intangible assets",
        type: "item",
        key: "intangibleAssets",
        hasDetails: true,
        detailSectionId: "detail-intangibles",
      },
      {
        id: "inv_subsidiaries",
        label: my ? "Pelaburan dalam anak syarikat" : "Investments in subsidiaries",
        type: "item",
        key: "investmentsInSubsidiaries",
        hasDetails: true,
        detailSectionId: "detail-investments",
      },
      {
        id: "inv_associates",
        label: my ? "Pelaburan dalam syarikat bersekutu" : "Investments in associates",
        type: "item",
        key: "investmentsInAssociates",
        hasDetails: true,
        detailSectionId: "detail-inv-associates",
      },
      {
        id: "inv_jv",
        label: my ? "Pelaburan dalam usaha sama" : "Investments in joint ventures",
        type: "item",
        key: "investmentsInJointVentures",
        hasDetails: true,
        detailSectionId: "detail-inv-jv",
      },
      {
        id: "other_inv_nc",
        label: my ? "Pelaburan lain" : "Other investments",
        type: "item",
        key: "nonCurrentOtherInvestments",
      },
      {
        id: "nc_receivables",
        label: my ? "Penghutang dagangan dan lain-lain bukan semasa" : "Trade and other non-current receivables",
        type: "item",
        key: "tradeAndOtherNonCurrentReceivables",
        hasDetails: true,
        detailSectionId: "detail-nc-receivables",
      },
      {
        id: "deferred_tax_assets",
        label: my ? "Aset cukai tertunda" : "Deferred tax assets",
        type: "item",
        key: "deferredTaxAssets",
      },
      {
        id: "other_nca",
        label: my ? "Aset bukan semasa lain" : "Other non-current assets",
        type: "item",
        key: "otherNonCurrentAssets",
      },
      {
        id: "total_nca",
        label: my ? "Jumlah aset bukan semasa" : "Total non-current assets",
        type: "subtotal",
        key: "nonCurrentAssets",
      },

      // --- Current assets ---
      { id: "sub_ca", label: my ? "Aset semasa" : "Current assets", type: "subsection" },
      {
        id: "inventories",
        label: my ? "Inventori" : "Inventories",
        type: "item",
        key: "inventoriesTotal",
        hasDetails: true,
        detailSectionId: "detail-inventories",
      },
      {
        id: "bio_assets_c",
        label: my ? "Aset biologi" : "Biological assets",
        type: "item",
        key: "currentBiologicalAssets",
      },
      {
        id: "other_inv_c",
        label: my ? "Pelaburan lain" : "Other investments",
        type: "item",
        key: "currentOtherInvestments",
      },
      {
        id: "receivables",
        label: my ? "Penghutang dagangan dan lain-lain semasa" : "Trade and other current receivables",
        type: "item",
        key: "tradeAndOtherCurrentReceivables",
        hasDetails: true,
        detailSectionId: "detail-receivables",
      },
      {
        id: "tax_assets",
        label: my ? "Aset cukai semasa" : "Current tax assets",
        type: "item",
        key: "currentTaxAssetsCurrent",
      },
      {
        id: "deriv_assets_c",
        label: my ? "Aset kewangan derivatif" : "Derivative financial assets",
        type: "item",
        key: "currentDerivativeFinancialAssets",
      },
      {
        id: "cash",
        label: my ? "Tunai dan kesetaraan tunai" : "Cash and cash equivalents",
        type: "item",
        key: "cashAndBankBalances",
        hasDetails: true,
        detailSectionId: "detail-cash",
      },
      {
        id: "other_ca",
        label: my ? "Aset semasa lain" : "Other current assets",
        type: "item",
        key: "otherCurrentAssets",
      },
      {
        id: "total_ca",
        label: my ? "Jumlah aset semasa" : "Total current assets",
        type: "subtotal",
        key: "currentAssets",
      },

      {
        id: "total_assets",
        label: my ? "Jumlah aset" : "Total assets",
        type: "total",
        key: "assets",
      },

      // --- Equity and liabilities ---
      { id: "sec_el", label: my ? "Ekuiti dan liabiliti" : "Equity and liabilities", type: "section" },

      // Equity
      { id: "sub_eq", label: my ? "Ekuiti" : "Equity", type: "subsection" },
      {
        id: "issued_cap",
        label: my ? "Modal diterbitkan" : "Issued capital",
        type: "item",
        key: "issuedCapital",
        hasDetails: true,
        detailSectionId: "detail-issued-capital",
      },
      {
        id: "retained",
        label: my ? "Perolehan tertahan" : "Retained earnings",
        type: "item",
        key: "retainedEarnings",
      },
      {
        id: "treasury_shares",
        label: my ? "Saham perbendaharaan" : "Treasury shares",
        type: "item",
        key: "treasuryShares",
      },
      {
        id: "reserves",
        label: my ? "Rizab" : "Reserves",
        type: "item",
        key: "reserves",
        hasDetails: true,
        detailSectionId: "detail-reserves",
      },
      {
        id: "total_eq_owners",
        label: my ? "Jumlah ekuiti boleh diagihkan kepada pemilik" : "Total equity attributable to owners",
        type: "subtotal",
        key: "equityAttributableToOwners",
      },
      {
        id: "eq_other_components",
        label: my ? "Ekuiti - komponen lain" : "Equity - other components",
        type: "item",
        key: "equityOtherComponents",
        hasDetails: true,
        detailSectionId: "detail-eq-other",
      },
      {
        id: "nci",
        label: my ? "Kepentingan bukan kawalan" : "Non-controlling interests",
        type: "item",
        key: "nonControllingInterests",
      },
      {
        id: "total_eq",
        label: my ? "Jumlah ekuiti" : "Total equity",
        type: "subtotal",
        key: "totalEquity",
      },

      // Liabilities
      { id: "sub_liab_root", label: my ? "Liabiliti" : "Liabilities", type: "subsection" },

      // Non-current liabilities
      { id: "sub_ncl", label: my ? "Liabiliti bukan semasa" : "Non-current liabilities", type: "subsection" },
      {
        id: "nc_borrowings",
        label: my ? "Pinjaman dan peminjaman" : "Loans and borrowings",
        type: "item",
        key: "noncurrentBorrowings",
        hasDetails: true,
        detailSectionId: "detail-nc-borrowings",
      },
      {
        id: "nc_emp_benefits",
        label: my ? "Manfaat pekerja" : "Employee benefits",
        type: "item",
        key: "nonCurrentEmployeeBenefits",
        hasDetails: true,
        detailSectionId: "detail-nc-emp-benefits",
      },
      {
        id: "nc_provisions",
        label: my ? "Peruntukan" : "Provisions",
        type: "item",
        key: "nonCurrentProvisions",
        hasDetails: true,
        detailSectionId: "detail-nc-provisions",
      },
      {
        id: "deferred_tax_liab",
        label: my ? "Liabiliti cukai tertunda" : "Deferred tax liabilities",
        type: "item",
        key: "deferredTaxLiabilities",
      },
      {
        id: "nc_payables",
        label: my ? "Pemiutang dagangan dan lain-lain bukan semasa" : "Trade and other non-current payables",
        type: "item",
        key: "tradeAndOtherNonCurrentPayables",
        hasDetails: true,
        detailSectionId: "detail-nc-payables",
      },
      {
        id: "other_ncl",
        label: my ? "Liabiliti bukan semasa lain" : "Other non-current liabilities",
        type: "item",
        key: "otherNonCurrentLiabilities",
      },
      {
        id: "total_ncl",
        label: my ? "Jumlah liabiliti bukan semasa" : "Total non-current liabilities",
        type: "subtotal",
        key: "nonCurrentLiabilities",
      },

      // Current liabilities
      { id: "sub_cl", label: my ? "Liabiliti semasa" : "Current liabilities", type: "subsection" },
      {
        id: "c_borrowings",
        label: my ? "Pinjaman dan peminjaman" : "Loans and borrowings",
        type: "item",
        key: "shorttermBorrowings",
        hasDetails: true,
        detailSectionId: "detail-c-borrowings",
      },
      {
        id: "c_emp_benefits",
        label: my ? "Manfaat pekerja" : "Employee benefits",
        type: "item",
        key: "currentEmployeeBenefits",
        hasDetails: true,
        detailSectionId: "detail-c-emp-benefits",
      },
      {
        id: "c_provisions",
        label: my ? "Peruntukan" : "Provisions",
        type: "item",
        key: "currentProvisions",
        hasDetails: true,
        detailSectionId: "detail-c-provisions",
      },
      {
        id: "payables",
        label: my ? "Pemiutang dagangan dan lain-lain semasa" : "Trade and other current payables",
        type: "item",
        key: "tradeAndOtherCurrentPayables",
        hasDetails: true,
        detailSectionId: "detail-payables",
      },
      {
        id: "tax_liab",
        label: my ? "Liabiliti cukai semasa" : "Current tax liabilities",
        type: "item",
        key: "currentTaxLiabilitiesCurrent",
      },
      {
        id: "deriv_liab_c",
        label: my ? "Liabiliti kewangan derivatif" : "Derivative financial liabilities",
        type: "item",
        key: "currentDerivativeFinancialLiabilities",
      },
      {
        id: "other_cl",
        label: my ? "Liabiliti semasa lain" : "Other current liabilities",
        type: "item",
        key: "otherCurrentLiabilities",
      },
      {
        id: "total_cl",
        label: my ? "Jumlah liabiliti semasa" : "Total current liabilities",
        type: "subtotal",
        key: "currentLiabilities",
      },

      {
        id: "total_liab",
        label: my ? "Jumlah liabiliti" : "Total liabilities",
        type: "subtotal",
        key: "liabilities",
      },
      {
        id: "total_el",
        label: my ? "Jumlah ekuiti dan liabiliti" : "Total equity and liabilities",
        type: "total",
        key: "equityAndLiabilities",
      },
    ]
  }

  get sofpDetailsLabels() {
    const my = this.language.isMalay()
    return {
      heading: my
        ? "Penyata sub-pengelasan aset, liabiliti dan ekuiti"
        : "Statement on sub-classification of assets, liabilities and equity",
      currentYear: my ? "Tahun Semasa" : "Current Year",
      previousYear: my ? "Tahun Terdahulu" : "Previous Year",
    }
  }

  get sofpDetailsRows(): SofpDetailRowDef[] {
    const my = this.language.isMalay()
    return [
      // 1. Property, plant and equipment
      {
        id: "detail-ppe",
        label: my ? "Hartanah, loji dan peralatan" : "Property, plant and equipment",
        type: "section",
      },
      { id: "ppe_land_bld", label: my ? "Tanah dan bangunan" : "Land and buildings", type: "subsection", level: 1 },
      { id: "ppe_land_sub", label: my ? "Tanah" : "Land", type: "subsection", level: 2 },
      { id: "ppe_land_freehold", label: my ? "Tanah pegangan bebas" : "Freehold land", type: "item", level: 2 },
      {
        id: "ppe_land_lt_lease",
        label: my ? "Tanah pajakan jangka panjang" : "Long term leasehold land",
        type: "item",
        level: 2,
      },
      {
        id: "ppe_land_st_lease",
        label: my ? "Tanah pajakan jangka pendek" : "Short term leasehold land",
        type: "item",
        level: 2,
      },
      { id: "ppe_land_total", label: my ? "Jumlah tanah" : "Total land", type: "subtotal", level: 2 },
      { id: "ppe_bld_sub", label: my ? "Bangunan" : "Buildings", type: "subsection", level: 2 },
      {
        id: "ppe_bld_freehold",
        label: my ? "Bangunan di atas tanah pegangan bebas" : "Building on freehold land",
        type: "item",
        level: 2,
      },
      {
        id: "ppe_bld_lt_lease",
        label: my ? "Bangunan di atas tanah pajakan jangka panjang" : "Building on long term leasehold land",
        type: "item",
        level: 2,
      },
      {
        id: "ppe_bld_st_lease",
        label: my ? "Bangunan di atas tanah pajakan jangka pendek" : "Building on short term leasehold land",
        type: "item",
        level: 2,
      },
      { id: "ppe_bld_leased", label: my ? "Hartanah dipajak" : "Leased properties", type: "item", level: 2 },
      { id: "ppe_bld_total", label: my ? "Jumlah bangunan" : "Total buildings", type: "subtotal", level: 2 },
      {
        id: "ppe_land_bld_total",
        label: my ? "Jumlah tanah dan bangunan" : "Total land and buildings",
        type: "subtotal",
        level: 1,
      },
      { id: "ppe_machinery", label: my ? "Jentera" : "Machinery", type: "item", level: 1 },
      { id: "ppe_vehicles", label: my ? "Kenderaan" : "Vehicles", type: "item", level: 1 },
      {
        id: "ppe_office",
        label: my ? "Peralatan pejabat, lekapan dan lengkapan" : "Office equipment, fixture and fittings",
        type: "item",
        level: 1,
      },
      { id: "ppe_plant", label: my ? "Loji dan peralatan" : "Plant and equipment", type: "item", level: 1 },
      {
        id: "ppe_cip",
        label: my
          ? "Pembinaan dalam kemajuan / Kerja dalam kemajuan"
          : "Construction in progress/Asset work-in progress",
        type: "item",
        level: 1,
      },
      {
        id: "ppe_other",
        label: my ? "Hartanah, loji dan peralatan lain" : "Other property, plant and equipment",
        type: "item",
        level: 1,
      },
      {
        id: "ppe_total",
        label: my ? "Jumlah hartanah, loji dan peralatan" : "Total property, plant and equipment",
        type: "total",
        key: "propertyPlantAndEquipment",
        level: 1,
      },

      // 2. Investment properties
      { id: "detail-inv-prop", label: my ? "Hartanah pelaburan" : "Investment properties", type: "section" },
      { id: "ip_freehold", label: my ? "Tanah pegangan bebas" : "Freehold land", type: "item", level: 1 },
      {
        id: "ip_long_lease",
        label: my ? "Tanah pajakan jangka panjang" : "Long term leasehold land",
        type: "item",
        level: 1,
      },
      {
        id: "ip_short_lease",
        label: my ? "Tanah pajakan jangka pendek" : "Short term leasehold land",
        type: "item",
        level: 1,
      },
      { id: "ip_buildings", label: my ? "Bangunan" : "Buildings", type: "item", level: 1 },
      { id: "ip_other", label: my ? "Hartanah pelaburan lain" : "Other investment property", type: "item", level: 1 },
      {
        id: "ip_total",
        label: my ? "Jumlah hartanah pelaburan" : "Total investment properties",
        type: "total",
        key: "investmentProperties",
        level: 1,
      },

      // 3. Intangible assets and goodwill
      {
        id: "detail-intangibles",
        label: my ? "Aset tidak ketara dan muhibah" : "Intangible assets and goodwill",
        type: "section",
      },
      {
        id: "int_other_than_gw",
        label: my ? "Aset tidak ketara selain muhibah" : "Intangible assets other than goodwill",
        type: "subsection",
        level: 1,
      },
      {
        id: "int_copyrights",
        label: my
          ? "Hak cipta, paten dan hak harta perindustrian lain"
          : "Copyrights, patents and other industrial property rights, service and operating rights",
        type: "item",
        level: 2,
      },
      { id: "int_other", label: my ? "Aset tidak ketara lain" : "Other intangible assets", type: "item", level: 2 },
      {
        id: "int_other_total",
        label: my ? "Jumlah aset tidak ketara selain muhibah" : "Total intangible assets other than goodwill",
        type: "subtotal",
        level: 2,
      },
      { id: "int_goodwill", label: my ? "Muhibah" : "Goodwill", type: "item", level: 1 },
      {
        id: "int_total",
        label: my ? "Jumlah aset tidak ketara dan muhibah" : "Total intangible assets and goodwill",
        type: "total",
        key: "intangibleAssets",
        level: 1,
      },

      // 4. Investments in subsidiaries
      {
        id: "detail-investments",
        label: my ? "Pelaburan dalam anak syarikat" : "Investments in subsidiaries",
        type: "section",
      },
      {
        id: "inv_sub_unquoted",
        label: my
          ? "Saham tidak disebut harga, bersih daripada kerugian rosot nilai"
          : "Unquoted shares, net of impairment losses",
        type: "item",
        level: 1,
      },
      {
        id: "inv_sub_quoted_my",
        label: my ? "Saham disebut harga di Malaysia" : "Quoted shares in Malaysia",
        type: "item",
        level: 1,
      },
      {
        id: "inv_sub_quoted_out",
        label: my ? "Saham disebut harga di luar Malaysia" : "Quoted shares outside Malaysia",
        type: "item",
        level: 1,
      },
      {
        id: "inv_sub_other",
        label: my ? "Pelaburan lain dalam anak syarikat" : "Other investments in subsidiaries",
        type: "item",
        level: 1,
      },
      {
        id: "inv_sub_total",
        label: my ? "Jumlah pelaburan dalam anak syarikat" : "Total investments in subsidiaries",
        type: "total",
        key: "investmentsInSubsidiaries",
        level: 1,
      },

      // 5. Investments in associates
      {
        id: "detail-inv-associates",
        label: my ? "Pelaburan dalam syarikat bersekutu" : "Investments in associates",
        type: "section",
      },
      {
        id: "inv_assoc_unquoted",
        label: my
          ? "Saham tidak disebut harga, bersih daripada kerugian rosot nilai"
          : "Unquoted shares, net of impairment losses",
        type: "item",
        level: 1,
      },
      {
        id: "inv_assoc_quoted_my",
        label: my ? "Saham disebut harga di Malaysia" : "Quoted shares in Malaysia",
        type: "item",
        level: 1,
      },
      {
        id: "inv_assoc_quoted_out",
        label: my ? "Saham disebut harga di luar Malaysia" : "Quoted shares outside Malaysia",
        type: "item",
        level: 1,
      },
      {
        id: "inv_assoc_post_acq",
        label: my
          ? "Bahagian keuntungan dan rizab pasca-pemerolehan"
          : "Share of post-acquisition profits and reserves",
        type: "item",
        level: 1,
      },
      {
        id: "inv_assoc_other",
        label: my ? "Pelaburan lain dalam syarikat bersekutu" : "Other investments in associates",
        type: "item",
        level: 1,
      },
      {
        id: "inv_assoc_total",
        label: my ? "Jumlah pelaburan dalam syarikat bersekutu" : "Total investments in associates",
        type: "total",
        key: "investmentsInAssociates",
        level: 1,
      },

      // 6. Investments in joint ventures
      {
        id: "detail-inv-jv",
        label: my ? "Pelaburan dalam usaha sama" : "Investments in joint ventures",
        type: "section",
      },
      {
        id: "inv_jv_unquoted",
        label: my
          ? "Saham tidak disebut harga, bersih daripada kerugian rosot nilai"
          : "Unquoted shares, net of impairment losses",
        type: "item",
        level: 1,
      },
      {
        id: "inv_jv_quoted_my",
        label: my ? "Saham disebut harga di Malaysia" : "Quoted shares in Malaysia",
        type: "item",
        level: 1,
      },
      {
        id: "inv_jv_quoted_out",
        label: my ? "Saham disebut harga di luar Malaysia" : "Quoted shares outside Malaysia",
        type: "item",
        level: 1,
      },
      {
        id: "inv_jv_post_acq",
        label: my
          ? "Bahagian keuntungan dan rizab pasca-pemerolehan"
          : "Share of post-acquisition profits and reserves",
        type: "item",
        level: 1,
      },
      {
        id: "inv_jv_other",
        label: my ? "Pelaburan lain dalam usaha sama" : "Other investments in joint ventures",
        type: "item",
        level: 1,
      },
      {
        id: "inv_jv_total",
        label: my ? "Jumlah pelaburan dalam usaha sama" : "Total of investments in joint ventures",
        type: "total",
        key: "investmentsInJointVentures",
        level: 1,
      },

      // 7. Trade and other non-current receivables
      {
        id: "detail-nc-receivables",
        label: my ? "Penghutang dagangan dan lain-lain bukan semasa" : "Trade and other non-current receivables",
        type: "section",
      },
      {
        id: "nc_rec_trade_sub",
        label: my ? "Penghutang dagangan bukan semasa" : "Non-current trade receivables",
        type: "subsection",
        level: 1,
      },
      {
        id: "nc_rec_t_holding",
        label: my ? "Penghutang dagangan daripada syarikat induk" : "Trade receivables due from holding company",
        type: "item",
        level: 2,
      },
      {
        id: "nc_rec_t_sub",
        label: my ? "Penghutang dagangan daripada anak syarikat" : "Trade receivables due from subsidiaries",
        type: "item",
        level: 2,
      },
      {
        id: "nc_rec_t_assoc",
        label: my ? "Penghutang dagangan daripada syarikat bersekutu" : "Trade receivables from associates",
        type: "item",
        level: 2,
      },
      {
        id: "nc_rec_t_jv",
        label: my ? "Penghutang dagangan daripada usaha sama" : "Trade receivables due from joint ventures",
        type: "item",
        level: 2,
      },
      {
        id: "nc_rec_t_rp",
        label: my
          ? "Penghutang dagangan daripada pihak berkaitan lain"
          : "Trade receivables due from other related parties",
        type: "item",
        level: 2,
      },
      {
        id: "nc_rec_t_other",
        label: my ? "Penghutang dagangan bukan semasa lain" : "Other non-current trade receivables",
        type: "item",
        level: 2,
      },
      {
        id: "nc_rec_t_total",
        label: my ? "Jumlah penghutang dagangan bukan semasa" : "Total non-current trade receivables",
        type: "subtotal",
        level: 2,
      },

      {
        id: "nc_rec_other_sub",
        label: my ? "Penghutang bukan semasa lain" : "Other non-current receivables",
        type: "subsection",
        level: 1,
      },
      {
        id: "nc_rec_rp_sub",
        label: my
          ? "Penghutang bukan semasa lain daripada pihak berkaitan"
          : "Other non-current receivables due from related parties",
        type: "subsection",
        level: 2,
      },
      {
        id: "nc_rec_rp_holding",
        label: my ? "Penghutang lain daripada syarikat induk" : "Other receivables due from holding company",
        type: "item",
        level: 2,
      },
      {
        id: "nc_rec_rp_sub2",
        label: my ? "Penghutang lain daripada anak syarikat" : "Other receivables due from subsidiaries",
        type: "item",
        level: 2,
      },
      {
        id: "nc_rec_rp_assoc",
        label: my ? "Penghutang lain daripada syarikat bersekutu" : "Other receivables due from associates",
        type: "item",
        level: 2,
      },
      {
        id: "nc_rec_rp_jv",
        label: my ? "Penghutang lain daripada usaha sama" : "Other receivables due from joint ventures",
        type: "item",
        level: 2,
      },
      {
        id: "nc_rec_rp_other",
        label: my
          ? "Penghutang lain daripada pihak berkaitan lain"
          : "Other receivables due from other related parties",
        type: "item",
        level: 2,
      },
      {
        id: "nc_rec_rp_total",
        label: my
          ? "Jumlah penghutang bukan semasa lain daripada pihak berkaitan"
          : "Total other non-current receivables due from related parties",
        type: "subtotal",
        level: 2,
      },

      {
        id: "nc_rec_nt_sub",
        label: my ? "Penghutang bukan dagangan bukan semasa" : "Non-current non-trade receivables",
        type: "subsection",
        level: 2,
      },
      { id: "nc_rec_nt_accrued", label: my ? "Pendapatan terakru" : "Accrued income", type: "item", level: 2 },
      {
        id: "nc_rec_nt_lease",
        label: my ? "Penghutang pajakan dan sewa beli" : "Lease and hire purchase receivables",
        type: "item",
        level: 2,
      },
      {
        id: "nc_rec_nt_other",
        label: my ? "Penghutang bukan dagangan bukan semasa lain" : "Other non-current non-trade receivables",
        type: "item",
        level: 2,
      },
      {
        id: "nc_rec_nt_total",
        label: my
          ? "Jumlah penghutang bukan dagangan bukan semasa lain"
          : "Total other non-current non-trade receivables",
        type: "subtotal",
        level: 2,
      },
      {
        id: "nc_rec_other_total",
        label: my ? "Jumlah penghutang bukan semasa lain" : "Total other non-current receivables",
        type: "subtotal",
        level: 1,
      },
      {
        id: "nc_rec_total",
        label: my
          ? "Jumlah penghutang dagangan dan lain-lain bukan semasa"
          : "Total trade and other non-current receivables",
        type: "total",
        key: "tradeAndOtherNonCurrentReceivables",
        level: 1,
      },

      // 8. Inventories
      { id: "detail-inventories", label: my ? "Inventori" : "Inventories", type: "section" },
      { id: "inv_raw", label: my ? "Bahan mentah" : "Raw materials", type: "item", level: 1 },
      { id: "inv_wip", label: my ? "Kerja dalam kemajuan" : "Work in progress", type: "item", level: 1 },
      { id: "inv_finished", label: my ? "Barang siap" : "Finished goods", type: "item", level: 1 },
      { id: "inv_spares", label: my ? "Alat ganti" : "Spare parts", type: "item", level: 1 },
      { id: "inv_other", label: my ? "Inventori lain" : "Other inventories", type: "item", level: 1 },
      {
        id: "inv_total",
        label: my ? "Jumlah inventori" : "Total inventories",
        type: "total",
        key: "inventoriesTotal",
        level: 1,
      },

      // 9. Trade and other current receivables
      {
        id: "detail-receivables",
        label: my ? "Penghutang dagangan dan lain-lain semasa" : "Trade and other current receivables",
        type: "section",
      },
      {
        id: "rec_trade_sub",
        label: my ? "Penghutang dagangan semasa" : "Current trade receivables",
        type: "subsection",
        level: 1,
      },
      {
        id: "rec_t_contract",
        label: my ? "Penghutang dagangan daripada pelanggan kontrak" : "Trade receivables due from contract customers",
        type: "item",
        level: 2,
      },
      {
        id: "rec_t_holding",
        label: my ? "Penghutang dagangan daripada syarikat induk" : "Trade receivables due from holding company",
        type: "item",
        level: 2,
      },
      {
        id: "rec_t_sub",
        label: my ? "Penghutang dagangan daripada anak syarikat" : "Trade receivables due from subsidiaries",
        type: "item",
        level: 2,
      },
      {
        id: "rec_t_assoc",
        label: my ? "Penghutang dagangan daripada syarikat bersekutu" : "Trade receivables due from associates",
        type: "item",
        level: 2,
      },
      {
        id: "rec_t_jv",
        label: my ? "Penghutang dagangan daripada usaha sama" : "Trade receivables due from joint ventures",
        type: "item",
        level: 2,
      },
      {
        id: "rec_t_rp",
        label: my
          ? "Penghutang dagangan daripada pihak berkaitan lain"
          : "Trade receivables due from other related parties",
        type: "item",
        level: 2,
      },
      {
        id: "rec_t_other",
        label: my ? "Penghutang dagangan semasa lain" : "Other current trade receivables",
        type: "item",
        level: 2,
      },
      {
        id: "rec_t_total",
        label: my ? "Jumlah penghutang dagangan semasa" : "Total current trade receivables",
        type: "subtotal",
        level: 2,
      },

      {
        id: "rec_other_sub",
        label: my ? "Penghutang semasa lain" : "Other current receivables",
        type: "subsection",
        level: 1,
      },
      {
        id: "rec_rp_sub",
        label: my
          ? "Penghutang semasa lain daripada pihak berkaitan"
          : "Current other receivables due from related parties",
        type: "subsection",
        level: 2,
      },
      {
        id: "rec_rp_holding",
        label: my ? "Penghutang lain daripada syarikat induk" : "Other receivables due from holding company",
        type: "item",
        level: 2,
      },
      {
        id: "rec_rp_sub2",
        label: my ? "Penghutang lain daripada anak syarikat" : "Other receivables due from subsidiaries",
        type: "item",
        level: 2,
      },
      {
        id: "rec_rp_assoc",
        label: my ? "Penghutang lain daripada syarikat bersekutu" : "Other receivables due from associates",
        type: "item",
        level: 2,
      },
      {
        id: "rec_rp_jv",
        label: my ? "Penghutang lain daripada usaha sama" : "Other receivables due from joint ventures",
        type: "item",
        level: 2,
      },
      {
        id: "rec_rp_other",
        label: my
          ? "Penghutang lain daripada pihak berkaitan lain"
          : "Other receivables due from other related parties",
        type: "item",
        level: 2,
      },
      {
        id: "rec_rp_total",
        label: my
          ? "Jumlah penghutang semasa lain daripada pihak berkaitan"
          : "Total current other receivables due from related parties",
        type: "subtotal",
        level: 2,
      },

      {
        id: "rec_pre_sub",
        label: my
          ? "Prabayaran semasa dan pendapatan terakru semasa"
          : "Current prepayments and current accrued income",
        type: "subsection",
        level: 2,
      },
      { id: "rec_prepayments", label: my ? "Prabayaran" : "Prepayments", type: "item", level: 2 },
      { id: "rec_accrued", label: my ? "Pendapatan terakru" : "Accrued income", type: "item", level: 2 },
      {
        id: "rec_pre_total",
        label: my
          ? "Jumlah prabayaran semasa dan pendapatan terakru semasa"
          : "Total current prepayments and current accrued income",
        type: "subtotal",
        level: 2,
      },

      {
        id: "rec_nt_sub",
        label: my ? "Penghutang bukan dagangan semasa" : "Current non-trade receivables",
        type: "subsection",
        level: 2,
      },
      { id: "rec_nt_interest", label: my ? "Faedah belum terima" : "Interest receivable", type: "item", level: 2 },
      { id: "rec_nt_deposits", label: my ? "Deposit" : "Deposits", type: "item", level: 2 },
      { id: "rec_nt_dividend", label: my ? "Dividen belum terima" : "Dividend receivables", type: "item", level: 2 },
      {
        id: "rec_nt_lease",
        label: my ? "Penghutang pajakan dan sewa beli" : "Lease and hire purchase receivables",
        type: "item",
        level: 2,
      },
      {
        id: "rec_nt_other",
        label: my ? "Penghutang bukan dagangan semasa lain" : "Other current non-trade receivables",
        type: "item",
        level: 2,
      },
      {
        id: "rec_nt_total",
        label: my ? "Jumlah penghutang bukan dagangan" : "Total non trade receivables",
        type: "subtotal",
        level: 2,
      },
      {
        id: "rec_other_total",
        label: my ? "Jumlah penghutang semasa lain" : "Total other current receivables",
        type: "subtotal",
        level: 1,
      },
      {
        id: "rec_total",
        label: my ? "Jumlah penghutang dagangan dan lain-lain semasa" : "Total trade and other current receivables",
        type: "total",
        key: "tradeAndOtherCurrentReceivables",
        level: 1,
      },

      // 10. Cash and cash equivalents
      { id: "detail-cash", label: my ? "Tunai dan kesetaraan tunai" : "Cash and cash equivalents", type: "section" },
      { id: "cash_sub", label: my ? "Tunai" : "Cash", type: "subsection", level: 1 },
      { id: "cash_hand", label: my ? "Tunai di tangan" : "Cash in hand", type: "item", level: 2 },
      { id: "cash_bank", label: my ? "Baki di bank" : "Balances with banks", type: "item", level: 2 },
      { id: "cash_sub_total", label: my ? "Jumlah tunai" : "Total cash", type: "subtotal", level: 2 },

      { id: "ce_sub", label: my ? "Kesetaraan tunai" : "Cash equivalents", type: "subsection", level: 1 },
      {
        id: "ce_licensed",
        label: my ? "Deposit diletakkan dengan bank berlesen" : "Deposits placed with licensed banks",
        type: "item",
        level: 2,
      },
      {
        id: "ce_corp",
        label: my ? "Deposit diletakkan dengan perbadanan lain" : "Deposit placed with other corporations",
        type: "item",
        level: 2,
      },
      {
        id: "ce_fd",
        label: my ? "Deposit tetap dengan institusi kewangan" : "Fixed deposits with financial institutions",
        type: "item",
        level: 2,
      },
      {
        id: "ce_other_fi",
        label: my
          ? "Kesetaraan tunai dengan institusi kewangan lain"
          : "Cash equivalents with other financial institutions",
        type: "item",
        level: 2,
      },
      { id: "ce_st_dep", label: my ? "Deposit jangka pendek" : "Short-term deposits", type: "item", level: 2 },
      { id: "ce_st_inv", label: my ? "Pelaburan jangka pendek" : "Short-term investments", type: "item", level: 2 },
      {
        id: "ce_other_bank",
        label: my ? "Pengaturan perbankan lain" : "Other banking arrangements",
        type: "item",
        level: 2,
      },
      { id: "ce_total", label: my ? "Jumlah kesetaraan tunai" : "Total cash equivalents", type: "subtotal", level: 2 },
      {
        id: "cash_other",
        label: my ? "Tunai dan kesetaraan tunai lain" : "Other cash and cash equivalents",
        type: "item",
        level: 1,
      },
      {
        id: "cash_total",
        label: my ? "Jumlah tunai dan kesetaraan tunai" : "Total cash and cash equivalents",
        type: "total",
        key: "cashAndBankBalances",
        level: 1,
      },

      // 11. Issued capital
      { id: "detail-issued-capital", label: my ? "Modal diterbitkan" : "Issued capital", type: "section" },
      {
        id: "cap_ord",
        label: my ? "Modal daripada saham biasa" : "Capital from ordinary shares",
        type: "item",
        level: 1,
      },
      {
        id: "cap_red_pref",
        label: my ? "Modal daripada saham keutamaan boleh tebus" : "Capital from redeemable preference shares",
        type: "item",
        level: 1,
      },
      {
        id: "cap_nonred_pref",
        label: my
          ? "Modal daripada saham keutamaan tidak boleh tebus"
          : "Capital from non-redeemable preference shares",
        type: "item",
        level: 1,
      },
      {
        id: "cap_total",
        label: my ? "Jumlah modal diterbitkan" : "Total issued capital",
        type: "total",
        key: "issuedCapital",
        level: 1,
      },

      // 12. Reserves
      { id: "detail-reserves", label: my ? "Rizab" : "Reserves", type: "section" },
      { id: "res_nd_sub", label: my ? "Tidak boleh diagihkan" : "Non-distributable", type: "subsection", level: 1 },
      { id: "res_cap", label: my ? "Rizab modal" : "Capital reserve", type: "item", level: 2 },
      {
        id: "res_fx",
        label: my ? "Rizab terjemahan mata wang asing" : "Foreign currency translation reserve",
        type: "item",
        level: 2,
      },
      { id: "res_reval", label: my ? "Lebihan penilaian semula" : "Revaluation surplus", type: "item", level: 2 },
      {
        id: "res_nd_other",
        label: my ? "Rizab tidak boleh diagihkan lain" : "Other non-distributable reserves",
        type: "item",
        level: 2,
      },
      {
        id: "res_nd_total",
        label: my ? "Jumlah rizab tidak boleh diagihkan" : "Total non-distributable reserves",
        type: "subtotal",
        level: 2,
      },
      { id: "res_d_sub", label: my ? "Boleh diagihkan" : "Distributable", type: "subsection", level: 1 },
      {
        id: "res_d_other",
        label: my ? "Rizab boleh diagihkan lain" : "Other distributable reserves",
        type: "item",
        level: 2,
      },
      {
        id: "res_d_total",
        label: my ? "Jumlah rizab boleh diagihkan" : "Total distributable reserves",
        type: "subtotal",
        level: 2,
      },
      { id: "res_total", label: my ? "Jumlah rizab" : "Total reserves", type: "total", key: "reserves", level: 1 },

      // 13. Equity - other components
      { id: "detail-eq-other", label: my ? "Ekuiti - komponen lain" : "Equity - others components", type: "section" },
      { id: "eqo_sukuk", label: my ? "Sukuk Kekal" : "Perpetual Sukuk", type: "item", level: 1 },
      {
        id: "eqo_iculs",
        label: my
          ? "Komponen ekuiti ICULS"
          : "Equity component of Irredeemable Convertible Unsecured Loan Stocks (ICULS)",
        type: "item",
        level: 1,
      },
      {
        id: "eqo_pref",
        label: my ? "Komponen ekuiti saham keutamaan" : "Equity component of preference shares",
        type: "item",
        level: 1,
      },
      {
        id: "eqo_other",
        label: my ? "Komponen ekuiti instrumen kewangan lain" : "Equity components of other financial instruments",
        type: "item",
        level: 1,
      },
      {
        id: "eqo_total",
        label: my ? "Jumlah ekuiti - komponen lain" : "Total equity - other components",
        type: "total",
        key: "equityOtherComponents",
        level: 1,
      },

      // 14. Non-current loans and borrowings
      {
        id: "detail-nc-borrowings",
        label: my ? "Pinjaman dan peminjaman bukan semasa" : "Non-current loans and borrowings",
        type: "section",
      },
      { id: "ncb_sec_loan", label: my ? "Pinjaman bank bercagar" : "Secured bank loans", type: "item", level: 1 },
      {
        id: "ncb_unsec_loan",
        label: my ? "Pinjaman bank tidak bercagar" : "Unsecured bank loans",
        type: "item",
        level: 1,
      },
      {
        id: "ncb_sec_conv",
        label: my ? "Nota boleh tukar bercagar" : "Secured convertible notes",
        type: "item",
        level: 1,
      },
      {
        id: "ncb_unsec_conv",
        label: my ? "Nota boleh tukar tidak bercagar" : "Unsecured convertible notes",
        type: "item",
        level: 1,
      },
      {
        id: "ncb_rps",
        label: my ? "Saham keutamaan boleh tebus" : "Redeemable preference shares",
        type: "item",
        level: 1,
      },
      { id: "ncb_fl", label: my ? "Liabiliti pajakan kewangan" : "Finance lease liabilities", type: "item", level: 1 },
      {
        id: "ncb_holding",
        label: my ? "Pinjaman daripada syarikat induk" : "Loan from holding company",
        type: "item",
        level: 1,
      },
      {
        id: "ncb_sub",
        label: my ? "Pinjaman daripada anak syarikat" : "Loan from subsidiaries",
        type: "item",
        level: 1,
      },
      {
        id: "ncb_assoc",
        label: my ? "Pinjaman daripada syarikat bersekutu" : "Loan from associates",
        type: "item",
        level: 1,
      },
      { id: "ncb_jv", label: my ? "Pinjaman daripada usaha sama" : "Loan from joint ventures", type: "item", level: 1 },
      {
        id: "ncb_related",
        label: my ? "Pinjaman daripada syarikat berkaitan lain" : "Loan from other related companies",
        type: "item",
        level: 1,
      },
      {
        id: "ncb_other_sec",
        label: my ? "Kemudahan bank bercagar lain" : "Other secured bank facilities",
        type: "item",
        level: 1,
      },
      {
        id: "ncb_other_unsec",
        label: my ? "Kemudahan bank tidak bercagar lain" : "Other unsecured bank facilities",
        type: "item",
        level: 1,
      },
      {
        id: "ncb_other",
        label: my ? "Pinjaman bukan semasa lain" : "Other non-current borrowings",
        type: "item",
        level: 1,
      },
      {
        id: "ncb_total",
        label: my ? "Jumlah pinjaman bukan semasa" : "Total non-current borrowings",
        type: "total",
        key: "noncurrentBorrowings",
        level: 1,
      },

      // 15. Non-current employee benefits
      {
        id: "detail-nc-emp-benefits",
        label: my ? "Manfaat pekerja bukan semasa" : "Non-current employee benefits",
        type: "section",
      },
      {
        id: "nceb_sbp",
        label: my
          ? "Liabiliti bayaran berasaskan saham diselesaikan secara tunai"
          : "Cash-settled share-based payment liability",
        type: "item",
        level: 1,
      },
      {
        id: "nceb_term",
        label: my ? "Manfaat penamatan pekerjaan" : "Employment termination benefits",
        type: "item",
        level: 1,
      },
      {
        id: "nceb_leave",
        label: my ? "Peruntukan cuti belum digunakan" : "Provision for unconsumed leave",
        type: "item",
        level: 1,
      },
      { id: "nceb_dcp", label: my ? "Pelan sumbangan tertakrif" : "Defined contribution plan", type: "item", level: 1 },
      { id: "nceb_dbp", label: my ? "Pelan manfaat tertakrif" : "Defined benefit plan", type: "item", level: 1 },
      {
        id: "nceb_other",
        label: my ? "Manfaat pekerja bukan semasa lain" : "Other non-current employee benefits",
        type: "item",
        level: 1,
      },
      {
        id: "nceb_total",
        label: my ? "Jumlah manfaat pekerja bukan semasa" : "Total non-current employee benefits",
        type: "total",
        key: "nonCurrentEmployeeBenefits",
        level: 1,
      },

      // 16. Non-current provisions
      { id: "detail-nc-provisions", label: my ? "Peruntukan bukan semasa" : "Non-current provisions", type: "section" },
      { id: "ncp_warranty", label: my ? "Peruntukan waranti" : "Warranty provision", type: "item", level: 1 },
      {
        id: "ncp_restruct",
        label: my ? "Peruntukan penstrukturan semula" : "Restructuring provision",
        type: "item",
        level: 1,
      },
      {
        id: "ncp_legal",
        label: my ? "Peruntukan prosiding undang-undang" : "Legal proceedings provision",
        type: "item",
        level: 1,
      },
      {
        id: "ncp_onerous",
        label: my ? "Peruntukan kontrak membebankan" : "Onerous contracts provision",
        type: "item",
        level: 1,
      },
      {
        id: "ncp_decomm",
        label: my
          ? "Peruntukan penyahtauliahan, pemulihan dan rehabilitasi"
          : "Provision for decommissioning, restoration and rehabilitation costs",
        type: "item",
        level: 1,
      },
      {
        id: "ncp_other",
        label: my ? "Peruntukan bukan semasa lain" : "Other non-current provisions",
        type: "item",
        level: 1,
      },
      {
        id: "ncp_total",
        label: my ? "Jumlah peruntukan bukan semasa" : "Total non-current provisions",
        type: "total",
        key: "nonCurrentProvisions",
        level: 1,
      },

      // 17. Trade and other non-current payables
      {
        id: "detail-nc-payables",
        label: my ? "Pemiutang dagangan dan lain-lain bukan semasa" : "Trade and other non-current payables",
        type: "section",
      },
      {
        id: "ncpay_trade_sub",
        label: my ? "Pemiutang dagangan bukan semasa" : "Non-current trade payables",
        type: "subsection",
        level: 1,
      },
      {
        id: "ncpay_t_holding",
        label: my ? "Pemiutang dagangan kepada syarikat induk" : "Trade payables due to holding company",
        type: "item",
        level: 2,
      },
      {
        id: "ncpay_t_sub",
        label: my ? "Pemiutang dagangan kepada anak syarikat" : "Trade payables due to subsidiaries",
        type: "item",
        level: 2,
      },
      {
        id: "ncpay_t_assoc",
        label: my ? "Pemiutang dagangan kepada syarikat bersekutu" : "Trade payables due to associates",
        type: "item",
        level: 2,
      },
      {
        id: "ncpay_t_jv",
        label: my ? "Pemiutang dagangan kepada usaha sama" : "Trade payables due to joint ventures",
        type: "item",
        level: 2,
      },
      {
        id: "ncpay_t_rp",
        label: my ? "Pemiutang dagangan kepada pihak berkaitan lain" : "Trade payables due to other related parties",
        type: "item",
        level: 2,
      },
      {
        id: "ncpay_t_other",
        label: my ? "Pemiutang dagangan bukan semasa lain" : "Other non-current trade payables",
        type: "item",
        level: 2,
      },
      {
        id: "ncpay_t_total",
        label: my ? "Jumlah pemiutang dagangan bukan semasa" : "Total non-current trade payables",
        type: "subtotal",
        level: 2,
      },

      {
        id: "ncpay_other_sub",
        label: my ? "Pemiutang bukan semasa lain" : "Other non-current payables",
        type: "subsection",
        level: 1,
      },
      {
        id: "ncpay_rp_sub",
        label: my
          ? "Pemiutang bukan semasa lain kepada pihak berkaitan"
          : "Other non-current payables due to related parties",
        type: "subsection",
        level: 2,
      },
      {
        id: "ncpay_rp_holding",
        label: my ? "Pemiutang lain kepada syarikat induk" : "Other payables due to holding company",
        type: "item",
        level: 2,
      },
      {
        id: "ncpay_rp_sub2",
        label: my ? "Pemiutang lain kepada anak syarikat" : "Other payables due to subsidiaries",
        type: "item",
        level: 2,
      },
      {
        id: "ncpay_rp_assoc",
        label: my ? "Pemiutang lain kepada syarikat bersekutu" : "Other payables due to associates",
        type: "item",
        level: 2,
      },
      {
        id: "ncpay_rp_jv",
        label: my ? "Pemiutang lain kepada usaha sama" : "Other payables due to joint ventures",
        type: "item",
        level: 2,
      },
      {
        id: "ncpay_rp_other",
        label: my ? "Pemiutang lain kepada pihak berkaitan" : "Other payables due to related parties",
        type: "item",
        level: 2,
      },
      {
        id: "ncpay_rp_total",
        label: my
          ? "Jumlah pemiutang bukan semasa lain kepada pihak berkaitan"
          : "Total other non-current payables due to related parties",
        type: "subtotal",
        level: 2,
      },

      {
        id: "ncpay_nt_sub",
        label: my ? "Pemiutang bukan dagangan bukan semasa" : "Non-current non-trade payables",
        type: "subsection",
        level: 2,
      },
      { id: "ncpay_nt_deferred", label: my ? "Pendapatan tertunda" : "Deferred income", type: "item", level: 2 },
      { id: "ncpay_nt_accruals", label: my ? "Akruan" : "Accruals", type: "item", level: 2 },
      { id: "ncpay_nt_retention", label: my ? "Tahanan belum bayar" : "Retention payable", type: "item", level: 2 },
      {
        id: "ncpay_nt_other",
        label: my ? "Pemiutang bukan dagangan bukan semasa lain" : "Other non-current non-trade payables",
        type: "item",
        level: 2,
      },
      {
        id: "ncpay_nt_total",
        label: my ? "Jumlah pemiutang bukan dagangan bukan semasa" : "Total non-current non-trade payables",
        type: "subtotal",
        level: 2,
      },
      {
        id: "ncpay_other_total",
        label: my ? "Jumlah pemiutang bukan semasa lain" : "Total other non-current payables",
        type: "subtotal",
        level: 1,
      },
      {
        id: "ncpay_total",
        label: my
          ? "Jumlah pemiutang dagangan dan lain-lain bukan semasa"
          : "Total trade and other non-current payables",
        type: "total",
        key: "tradeAndOtherNonCurrentPayables",
        level: 1,
      },

      // 18. Current borrowings
      { id: "detail-c-borrowings", label: my ? "Pinjaman semasa" : "Current borrowings", type: "section" },
      { id: "cb_sec_loan", label: my ? "Pinjaman bank bercagar" : "Secured bank loans", type: "item", level: 1 },
      {
        id: "cb_unsec_loan",
        label: my ? "Pinjaman bank tidak bercagar" : "Unsecured bank loans",
        type: "item",
        level: 1,
      },
      {
        id: "cb_sec_conv",
        label: my ? "Nota boleh tukar bercagar" : "Secured convertible notes",
        type: "item",
        level: 1,
      },
      {
        id: "cb_unsec_conv",
        label: my ? "Nota boleh tukar tidak bercagar" : "Unsecured convertible notes",
        type: "item",
        level: 1,
      },
      { id: "cb_sec_od", label: my ? "Overdraf bank bercagar" : "Secured bank overdrafts", type: "item", level: 1 },
      {
        id: "cb_unsec_od",
        label: my ? "Overdraf bank tidak bercagar" : "Unsecured bank overdrafts",
        type: "item",
        level: 1,
      },
      {
        id: "cb_rps",
        label: my ? "Saham keutamaan boleh tebus" : "Redeemable preference shares",
        type: "item",
        level: 1,
      },
      { id: "cb_fl", label: my ? "Liabiliti pajakan kewangan" : "Finance lease liabilities", type: "item", level: 1 },
      {
        id: "cb_holding",
        label: my ? "Pinjaman daripada syarikat induk" : "Loan from holding company",
        type: "item",
        level: 1,
      },
      {
        id: "cb_sub",
        label: my ? "Pinjaman daripada anak syarikat" : "Loan from subsidiaries",
        type: "item",
        level: 1,
      },
      {
        id: "cb_assoc",
        label: my ? "Pinjaman daripada syarikat bersekutu" : "Loan from associates",
        type: "item",
        level: 1,
      },
      { id: "cb_jv", label: my ? "Pinjaman daripada usaha sama" : "Loan from joint venture", type: "item", level: 1 },
      {
        id: "cb_related",
        label: my ? "Pinjaman daripada syarikat berkaitan lain" : "Loan from other related companies",
        type: "item",
        level: 1,
      },
      {
        id: "cb_other_sec",
        label: my ? "Kemudahan bank bercagar lain" : "Other secured bank facilities",
        type: "item",
        level: 1,
      },
      {
        id: "cb_other_unsec",
        label: my ? "Kemudahan bank tidak bercagar lain" : "Other unsecured bank facilities",
        type: "item",
        level: 1,
      },
      { id: "cb_other", label: my ? "Pinjaman semasa lain" : "Other current borrowings", type: "item", level: 1 },
      {
        id: "cb_total",
        label: my ? "Jumlah pinjaman dan peminjaman semasa" : "Total current loans and borrowings",
        type: "total",
        key: "shorttermBorrowings",
        level: 1,
      },

      // 19. Current employee benefits
      {
        id: "detail-c-emp-benefits",
        label: my ? "Manfaat pekerja semasa" : "Current employee benefits",
        type: "section",
      },
      {
        id: "ceb_sbp",
        label: my
          ? "Liabiliti bayaran berasaskan saham diselesaikan secara tunai"
          : "Cash-settled share-based payment liability",
        type: "item",
        level: 1,
      },
      {
        id: "ceb_term",
        label: my ? "Manfaat penamatan pekerjaan" : "Employment termination benefits",
        type: "item",
        level: 1,
      },
      {
        id: "ceb_leave",
        label: my ? "Peruntukan cuti belum digunakan" : "Provision for unconsumed leave",
        type: "item",
        level: 1,
      },
      { id: "ceb_dcp", label: my ? "Pelan sumbangan tertakrif" : "Defined contribution plan", type: "item", level: 1 },
      { id: "ceb_dbp", label: my ? "Pelan manfaat tertakrif" : "Defined benefit plan", type: "item", level: 1 },
      {
        id: "ceb_other",
        label: my ? "Manfaat pekerja semasa lain" : "Other current employee benefits",
        type: "item",
        level: 1,
      },
      {
        id: "ceb_total",
        label: my ? "Jumlah manfaat pekerja semasa" : "Total current employee benefits",
        type: "total",
        key: "currentEmployeeBenefits",
        level: 1,
      },

      // 20. Current provisions
      { id: "detail-c-provisions", label: my ? "Peruntukan semasa" : "Current provisions", type: "section" },
      { id: "cp_warranty", label: my ? "Peruntukan waranti" : "Warranty provision", type: "item", level: 1 },
      {
        id: "cp_restruct",
        label: my ? "Peruntukan penstrukturan semula" : "Restructuring provision",
        type: "item",
        level: 1,
      },
      {
        id: "cp_legal",
        label: my ? "Peruntukan prosiding undang-undang" : "Legal proceedings provision",
        type: "item",
        level: 1,
      },
      {
        id: "cp_onerous",
        label: my ? "Peruntukan kontrak membebankan" : "Onerous contracts provision",
        type: "item",
        level: 1,
      },
      {
        id: "cp_decomm",
        label: my
          ? "Peruntukan penyahtauliahan, pemulihan dan rehabilitasi"
          : "Provision for decommissioning, restoration and rehabilitation costs",
        type: "item",
        level: 1,
      },
      { id: "cp_other", label: my ? "Peruntukan semasa lain" : "Other current provisions", type: "item", level: 1 },
      {
        id: "cp_total",
        label: my ? "Jumlah peruntukan semasa" : "Total current provisions",
        type: "total",
        key: "currentProvisions",
        level: 1,
      },

      // 21. Trade and other current payables
      {
        id: "detail-payables",
        label: my ? "Pemiutang dagangan dan lain-lain semasa" : "Trade and other current payables",
        type: "section",
      },
      {
        id: "pay_trade_sub",
        label: my ? "Pemiutang dagangan semasa" : "Current trade payables",
        type: "subsection",
        level: 1,
      },
      {
        id: "pay_t_contract",
        label: my ? "Pemiutang dagangan kepada pembekal kontrak" : "Trade payable due to contract suppliers",
        type: "item",
        level: 2,
      },
      {
        id: "pay_t_holding",
        label: my ? "Pemiutang dagangan kepada syarikat induk" : "Trade payables due to holding company",
        type: "item",
        level: 2,
      },
      {
        id: "pay_t_sub",
        label: my ? "Pemiutang dagangan kepada anak syarikat" : "Trade payables due to subsidiaries",
        type: "item",
        level: 2,
      },
      {
        id: "pay_t_assoc",
        label: my ? "Pemiutang dagangan kepada syarikat bersekutu" : "Trade payables due to associates",
        type: "item",
        level: 2,
      },
      {
        id: "pay_t_jv",
        label: my ? "Pemiutang dagangan kepada usaha sama" : "Trade payables due to joint ventures",
        type: "item",
        level: 2,
      },
      {
        id: "pay_t_rp",
        label: my ? "Pemiutang dagangan kepada pihak berkaitan lain" : "Trade payables due to other related parties",
        type: "item",
        level: 2,
      },
      {
        id: "pay_t_other",
        label: my ? "Pemiutang dagangan semasa lain" : "Other current trade payables",
        type: "item",
        level: 2,
      },
      {
        id: "pay_t_total",
        label: my ? "Jumlah pemiutang dagangan semasa" : "Total current trade payables",
        type: "subtotal",
        level: 2,
      },

      {
        id: "pay_other_sub",
        label: my ? "Pemiutang semasa lain" : "Other current payables",
        type: "subsection",
        level: 1,
      },
      {
        id: "pay_rp_sub",
        label: my ? "Pemiutang semasa lain kepada pihak berkaitan" : "Other current payables due to related parties",
        type: "subsection",
        level: 2,
      },
      {
        id: "pay_rp_holding",
        label: my ? "Pemiutang lain kepada syarikat induk" : "Other payables due to holding company",
        type: "item",
        level: 2,
      },
      {
        id: "pay_rp_sub2",
        label: my ? "Pemiutang lain kepada anak syarikat" : "Other payables due to subsidiaries",
        type: "item",
        level: 2,
      },
      {
        id: "pay_rp_assoc",
        label: my ? "Pemiutang lain kepada syarikat bersekutu" : "Other payables due to associates",
        type: "item",
        level: 2,
      },
      {
        id: "pay_rp_jv",
        label: my ? "Pemiutang lain kepada usaha sama" : "Other payables due to joint ventures",
        type: "item",
        level: 2,
      },
      {
        id: "pay_rp_other",
        label: my ? "Pemiutang lain kepada pihak berkaitan lain" : "Other payables due to other related parties",
        type: "item",
        level: 2,
      },
      {
        id: "pay_rp_total",
        label: my
          ? "Jumlah pemiutang semasa lain kepada pihak berkaitan"
          : "Total other current payables due to related parties",
        type: "subtotal",
        level: 2,
      },

      {
        id: "pay_nt_sub",
        label: my ? "Pemiutang bukan dagangan semasa" : "Current non-trade payables",
        type: "subsection",
        level: 2,
      },
      { id: "pay_nt_deferred", label: my ? "Pendapatan tertunda" : "Deferred income", type: "item", level: 2 },
      { id: "pay_nt_accruals", label: my ? "Akruan" : "Accruals", type: "item", level: 2 },
      { id: "pay_nt_retention", label: my ? "Tahanan belum bayar" : "Retention payable", type: "item", level: 2 },
      {
        id: "pay_nt_other",
        label: my ? "Pemiutang bukan dagangan semasa lain" : "Other current non-trade payables",
        type: "item",
        level: 2,
      },
      {
        id: "pay_nt_total",
        label: my ? "Jumlah pemiutang bukan dagangan semasa" : "Total current non-trade payables",
        type: "subtotal",
        level: 2,
      },
      {
        id: "pay_other_total",
        label: my ? "Jumlah pemiutang semasa lain" : "Total other current payables",
        type: "subtotal",
        level: 1,
      },
      {
        id: "pay_total",
        label: my ? "Jumlah pemiutang dagangan dan lain-lain semasa" : "Total trade and other current payables",
        type: "total",
        key: "tradeAndOtherCurrentPayables",
        level: 1,
      },
    ]
  }

  get soplRows(): SoplRowDef[] {
    const my = this.language.isMalay()
    return [
      // --- Continuing operations ---
      { id: "sec_cont", label: my ? "Operasi berterusan" : "Continuing operations", type: "section" },
      {
        id: "revenue",
        label: my ? "Hasil" : "Revenue",
        type: "item",
        key: "revenue",
        hasDetails: true,
        detailSectionId: "detail-revenue",
      },
      {
        id: "cost_of_sales",
        label: my ? "Kos jualan" : "Cost of sales",
        type: "item",
        key: "costOfSales",
        hasDetails: true,
        detailSectionId: "detail-cost-of-sales",
      },
      {
        id: "gross_profit",
        label: my ? "Untung kasar" : "Gross profit",
        type: "subtotal",
        key: "grossProfit",
      },
      {
        id: "other_income",
        label: my ? "Pendapatan lain" : "Other income",
        type: "item",
        key: "otherIncome",
        hasDetails: true,
        detailSectionId: "detail-other-income",
      },
      {
        id: "selling_dist_exp",
        label: my ? "Perbelanjaan jualan dan pengedaran" : "Selling and distribution expenses",
        type: "item",
        key: "sellingAndDistributionExpenses",
      },
      {
        id: "admin_exp",
        label: my ? "Perbelanjaan pentadbiran" : "Administrative expenses",
        type: "item",
        key: "administrativeExpense",
      },
      {
        id: "rd_exp",
        label: my ? "Perbelanjaan penyelidikan dan pembangunan" : "Research and development expense",
        type: "item",
        key: "researchAndDevelopmentExpense",
      },
      {
        id: "other_exp",
        label: my ? "Perbelanjaan lain" : "Other expenses",
        type: "item",
        key: "otherExpenses",
        hasDetails: true,
        detailSectionId: "detail-other-expenses",
      },
      {
        id: "operating_profit",
        label: my ? "Untung (rugi) daripada aktiviti operasi" : "Profit (loss) from operating activities",
        type: "subtotal",
        key: "profitLossFromOperatingActivities",
      },
      {
        id: "finance_income",
        label: my ? "Pendapatan kewangan" : "Finance income",
        type: "item",
        key: "financeIncome",
        hasDetails: true,
        detailSectionId: "detail-finance-income",
      },
      {
        id: "finance_costs",
        label: my ? "Kos kewangan" : "Finance costs",
        type: "item",
        key: "financeCosts",
      },
      {
        id: "share_profit_assoc_jv",
        label: my
          ? "Bahagian untung (rugi) syarikat bersekutu dan usaha sama mengikut kaedah ekuiti"
          : "Share of profit (loss) of associates and joint ventures accounted for using equity method",
        type: "item",
        key: "shareOfProfitOfAssociatesAndJointVentures",
      },
      {
        id: "pbt",
        label: my ? "Untung (rugi) sebelum cukai" : "Profit (loss) before tax",
        type: "subtotal",
        key: "profitLossBeforeTax",
        hasDetails: true,
        detailSectionId: "detail-pbt",
      },
      {
        id: "tax_expense",
        label: my ? "Perbelanjaan cukai" : "Tax expense",
        type: "item",
        key: "incomeTaxExpense",
      },
      {
        id: "zakat",
        label: my ? "Sumbangan kepada zakat" : "Contribution to zakat",
        type: "item",
        key: "contributionToZakat",
      },
      {
        id: "pat_cont",
        label: my
          ? "Untung (rugi) daripada operasi berterusan, bersih"
          : "Profit (loss) from continuing operations, net",
        type: "subtotal",
        key: "profitLossFromContinuingOperations",
      },

      // --- Discontinued operations ---
      { id: "sec_disc", label: my ? "Operasi dihentikan" : "Discontinued operations", type: "section" },
      {
        id: "pat_disc",
        label: my ? "Untung (rugi) daripada operasi dihentikan" : "Profit (loss) from discontinued operations",
        type: "item",
        key: "profitLossFromDiscontinuedOperations",
        hasDetails: true,
        detailSectionId: "detail-discontinued-ops",
      },
      {
        id: "profit_loss",
        label: my ? "Untung (rugi)" : "Profit (loss)",
        type: "subtotal",
        key: "profitLoss",
        hasDetails: true,
        detailSectionId: "detail-pbt",
      },

      // --- Attributable to ---
      {
        id: "sec_attr",
        label: my ? "Untung (rugi), boleh diagihkan kepada" : "Profit (loss), attributable to",
        type: "section",
      },
      {
        id: "attr_owners",
        label: my
          ? "Untung (rugi), boleh diagihkan kepada pemilik induk"
          : "Profit (loss), attributable to owners of parent",
        type: "item",
        key: "profitLossAttributableToOwnersOfParent",
      },
      {
        id: "attr_other_eq",
        label: my
          ? "Untung (rugi), boleh diagihkan kepada komponen ekuiti lain"
          : "Profit (loss), attributable to equity other components",
        type: "item",
        key: "profitLossAttributableToEquityOtherComponents",
      },
      {
        id: "attr_nci",
        label: my
          ? "Untung (rugi), boleh diagihkan kepada kepentingan bukan kawalan"
          : "Profit (loss), attributable to non-controlling interests",
        type: "item",
        key: "profitLossAttributableToNonControllingInterests",
      },
      {
        id: "total_pl",
        label: my ? "Jumlah Untung (Rugi)" : "Total Profit (Loss)",
        type: "total",
        key: "totalProfitLoss",
      },
    ]
  }

  get soplLabels() {
    const my = this.language.isMalay()
    return {
      heading: my ? "Analisis untung atau rugi" : "Analysis of profit or loss",
      currentYear: my ? "Tahun Semasa" : "Current Year",
      previousYear: my ? "Tahun Terdahulu" : "Previous Year",
      seeDetails: my ? "Lihat butiran" : "See details",
    }
  }

  get soplDetailsLabels() {
    const my = this.language.isMalay()
    return {
      heading: my ? "Analisis untung atau rugi" : "Analysis of profit or loss",
      currentYear: my ? "Tahun Semasa" : "Current Year",
      previousYear: my ? "Tahun Terdahulu" : "Previous Year",
    }
  }

  get soplDetailsRows(): SoplDetailRowDef[] {
    const my = this.language.isMalay()
    return [
      // 1. Revenue [abstract]
      { id: "detail-revenue", label: my ? "Hasil" : "Revenue", type: "section" },

      // Revenue from sale of goods
      {
        id: "rev_goods_sub",
        label: my ? "Hasil daripada jualan barang" : "Revenue from sale of goods",
        type: "subsection",
        level: 1,
      },
      {
        id: "rev_goods_broadband",
        label: my
          ? "Hasil daripada jualan jalur lebar dan telekomunikasi"
          : "Revenue from sale of broadband and telecommunication",
        type: "item",
        level: 2,
      },
      {
        id: "rev_goods_property",
        label: my ? "Hasil daripada pembangunan hartanah" : "Revenue from property development",
        type: "item",
        level: 2,
      },
      {
        id: "rev_goods_construction",
        label: my ? "Hasil daripada kontrak pembinaan" : "Revenue from construction contracts",
        type: "item",
        level: 2,
      },
      {
        id: "rev_goods_water",
        label: my
          ? "Hasil daripada jualan air bersih, rawatan dan pelupusan air sisa"
          : "Revenue from sale of clean water, treatment and disposal of waste water",
        type: "item",
        level: 2,
      },
      {
        id: "rev_goods_fb",
        label: my ? "Hasil daripada jualan makanan dan minuman" : "Revenue from sale of food and beverage",
        type: "item",
        level: 2,
      },
      {
        id: "rev_goods_agri",
        label: my ? "Hasil daripada jualan hasil pertanian" : "Revenue from sale of agricultural produce",
        type: "item",
        level: 2,
      },
      {
        id: "rev_goods_og",
        label: my ? "Hasil daripada jualan produk minyak dan gas" : "Revenue from sale of oil and gas products",
        type: "item",
        level: 2,
      },
      {
        id: "rev_goods_other",
        label: my ? "Hasil daripada jualan barang lain" : "Revenue from sale of other goods",
        type: "item",
        level: 2,
      },
      {
        id: "rev_goods_total",
        label: my ? "Jumlah hasil daripada jualan barang" : "Total revenue from sale of goods",
        type: "subtotal",
        level: 2,
      },

      // Revenue from rendering of services
      {
        id: "rev_svc_sub",
        label: my ? "Hasil daripada pemberian perkhidmatan" : "Revenue from rendering of services",
        type: "subsection",
        level: 1,
      },
      {
        id: "rev_svc_ent",
        label: my
          ? "Hasil daripada pemberian perkhidmatan hiburan"
          : "Revenue from rendering of entertainment services",
        type: "item",
        level: 2,
      },
      {
        id: "rev_svc_telco",
        label: my
          ? "Hasil daripada pemberian perkhidmatan telekomunikasi"
          : "Revenue from rendering of telecommunication services",
        type: "item",
        level: 2,
      },
      {
        id: "rev_svc_transport",
        label: my
          ? "Hasil daripada pemberian perkhidmatan pengangkutan"
          : "Revenue from rendering of transportation services",
        type: "item",
        level: 2,
      },
      {
        id: "rev_svc_it",
        label: my
          ? "Hasil daripada pemberian perkhidmatan teknologi maklumat"
          : "Revenue from rendering of information technology services",
        type: "item",
        level: 2,
      },
      {
        id: "rev_svc_edu",
        label: my
          ? "Hasil daripada pemberian perkhidmatan pendidikan"
          : "Revenue from rendering of educational services",
        type: "item",
        level: 2,
      },
      {
        id: "rev_svc_health",
        label: my ? "Hasil daripada pemberian perkhidmatan kesihatan" : "Revenue from rendering of healthcare services",
        type: "item",
        level: 2,
      },
      {
        id: "rev_svc_ship",
        label: my
          ? "Hasil daripada pemberian perkhidmatan perkapalan"
          : "Revenue from rendering of shipping and shipping related services",
        type: "item",
        level: 2,
      },
      {
        id: "rev_svc_other",
        label: my ? "Hasil daripada pemberian perkhidmatan lain" : "Revenue from rendering of other services",
        type: "item",
        level: 2,
      },
      {
        id: "rev_svc_total",
        label: my ? "Jumlah hasil daripada pemberian perkhidmatan" : "Total revenue from rendering of services",
        type: "subtotal",
        level: 2,
      },

      // Interest income
      { id: "rev_int_sub", label: my ? "Pendapatan faedah" : "Interest income", type: "subsection", level: 1 },
      {
        id: "rev_int_loans",
        label: my
          ? "Pendapatan faedah ke atas pinjaman, pendahuluan dan pembiayaan"
          : "Interest income on loans, advances and financing",
        type: "item",
        level: 2,
      },
      {
        id: "rev_int_other",
        label: my ? "Pendapatan faedah ke atas aset kewangan lain" : "Interest income on other financial assets",
        type: "item",
        level: 2,
      },
      {
        id: "rev_int_total",
        label: my ? "Jumlah pendapatan faedah" : "Total interest income",
        type: "subtotal",
        level: 2,
      },

      // Other fee and commission income
      {
        id: "rev_fee_sub",
        label: my ? "Pendapatan yuran dan komisen lain" : "Other fee and commission income",
        type: "subsection",
        level: 1,
      },
      {
        id: "rev_fee_brokerage",
        label: my ? "Pembrokeran kasar dan caj lain" : "Gross brokerage and other charges",
        type: "item",
        level: 2,
      },
      {
        id: "rev_fee_underwriting",
        label: my
          ? "Komisen taja jamin dan pendapatan pengurusan dana"
          : "Underwriting commissions and fund management income",
        type: "item",
        level: 2,
      },
      {
        id: "rev_fee_other",
        label: my ? "Pendapatan yuran dan komisen lain" : "Other fee and commission income",
        type: "item",
        level: 2,
      },
      {
        id: "rev_fee_total",
        label: my ? "Jumlah pendapatan yuran dan komisen lain" : "Total other fee and commission income",
        type: "subtotal",
        level: 2,
      },

      { id: "rev_dividend", label: my ? "Pendapatan dividen" : "Dividend income", type: "item", level: 1 },
      { id: "rev_rental", label: my ? "Pendapatan sewa" : "Rental income", type: "item", level: 1 },
      { id: "rev_royalty", label: my ? "Pendapatan royalti" : "Royalty income", type: "item", level: 1 },
      { id: "rev_other", label: my ? "Hasil lain" : "Other revenue", type: "item", level: 1 },
      { id: "rev_total", label: my ? "Jumlah hasil" : "Total revenue", type: "total", key: "revenue", level: 1 },

      // 2. Cost of sales [abstract]
      { id: "detail-cost-of-sales", label: my ? "Kos jualan" : "Cost of sales", type: "section" },
      { id: "cos_inventories", label: my ? "Kos inventori" : "Cost of inventories", type: "item", level: 1 },
      {
        id: "cos_construction",
        label: my ? "Kos kontrak pembinaan" : "Construction contract costs",
        type: "item",
        level: 1,
      },
      { id: "cos_energy", label: my ? "Kos tenaga" : "Energy costs", type: "item", level: 1 },
      {
        id: "cos_property_dev",
        label: my ? "Kos pembangunan hartanah" : "Property development costs",
        type: "item",
        level: 1,
      },
      { id: "cos_other", label: my ? "Kos jualan lain" : "Other cost of sales", type: "item", level: 1 },
      {
        id: "cos_total",
        label: my ? "Jumlah kos jualan" : "Total cost of sales",
        type: "total",
        key: "costOfSales",
        level: 1,
      },

      // 3. Other income [abstract]
      { id: "detail-other-income", label: my ? "Pendapatan lain" : "Other income", type: "section" },
      { id: "oi_deferred", label: my ? "Pendapatan tertunda" : "Deferred income", type: "item", level: 1 },
      { id: "oi_bad_debts", label: my ? "Hutang lapuk dipulihkan" : "Bad debts recovered", type: "item", level: 1 },
      { id: "oi_dividend", label: my ? "Dividen, pendapatan lain" : "Dividend, other income", type: "item", level: 1 },

      // Foreign exchange gain
      {
        id: "oi_fx_sub",
        label: my ? "Keuntungan pertukaran asing" : "Foreign exchange gain",
        type: "subsection",
        level: 1,
      },
      {
        id: "oi_fx_realised",
        label: my ? "Keuntungan direalisasi atas pertukaran asing" : "Realised gain on foreign exchange",
        type: "item",
        level: 2,
      },
      {
        id: "oi_fx_unrealised",
        label: my ? "Keuntungan tidak direalisasi atas pertukaran asing" : "Unrealised gain on foreign exchange",
        type: "item",
        level: 2,
      },
      {
        id: "oi_fx_total",
        label: my ? "Jumlah keuntungan pertukaran asing" : "Total foreign exchange gain",
        type: "subtotal",
        level: 2,
      },

      // Gain on disposal of subsidiaries, associates and joint ventures
      {
        id: "oi_disp_sub",
        label: my
          ? "Keuntungan pelupusan anak syarikat, syarikat bersekutu dan usaha sama"
          : "Gain on disposal of subsidiaries, associates and joint ventures",
        type: "subsection",
        level: 1,
      },
      {
        id: "oi_disp_subs",
        label: my ? "Keuntungan pelupusan anak syarikat" : "Gain on disposal of subsidiaries",
        type: "item",
        level: 2,
      },
      {
        id: "oi_disp_assoc",
        label: my ? "Keuntungan pelupusan syarikat bersekutu" : "Gain on disposal of associates",
        type: "item",
        level: 2,
      },
      {
        id: "oi_disp_jv",
        label: my ? "Keuntungan pelupusan usaha sama" : "Gain on disposal of joint ventures",
        type: "item",
        level: 2,
      },
      {
        id: "oi_disp_total",
        label: my
          ? "Jumlah keuntungan pelupusan anak syarikat, syarikat bersekutu dan usaha sama"
          : "Total gain on disposal of subsidiaries, associates and joint ventures",
        type: "subtotal",
        level: 2,
      },

      {
        id: "oi_disp_other_inv",
        label: my ? "Keuntungan pelupusan pelaburan lain" : "Gain on disposal from other investments",
        type: "item",
        level: 1,
      },
      {
        id: "oi_disp_ppe",
        label: my
          ? "Keuntungan pelupusan hartanah, loji dan peralatan"
          : "Gain on disposals of property, plant and equipment",
        type: "item",
        level: 1,
      },
      {
        id: "oi_disp_nca",
        label: my ? "Keuntungan pelupusan aset bukan semasa lain" : "Gains on disposal of other non-current assets",
        type: "item",
        level: 1,
      },
      { id: "oi_reval", label: my ? "Keuntungan penilaian semula" : "Gain on revaluation", type: "item", level: 1 },
      { id: "oi_interest", label: my ? "Pendapatan faedah" : "Interest income", type: "item", level: 1 },
      {
        id: "oi_mgmt_fees",
        label: my ? "Yuran pengurusan, pendapatan lain" : "Management fees, other income",
        type: "item",
        level: 1,
      },
      {
        id: "oi_fv_deriv",
        label: my ? "Keuntungan nilai saksama bersih atas derivatif" : "Net fair value gain on derivatives",
        type: "item",
        level: 1,
      },
      {
        id: "oi_fv_forex_rec",
        label: my
          ? "Keuntungan nilai saksama bersih atas kitar semula rizab forex semasa pelupusan anak syarikat"
          : "Net fair value gain on recycle of forex reserve upon disposal of subsidiaries",
        type: "item",
        level: 1,
      },
      {
        id: "oi_other_fee",
        label: my ? "Yuran dan komisen lain, pendapatan lain" : "Other fee and commission, other income",
        type: "item",
        level: 1,
      },
      { id: "oi_other_rental", label: my ? "Pendapatan sewa lain" : "Other rental income", type: "item", level: 1 },
      {
        id: "oi_rental_lb",
        label: my ? "Pendapatan sewa atas tanah dan bangunan" : "Rental income on land and buildings",
        type: "item",
        level: 1,
      },

      // Reversal of impairment loss recognised in profit or loss
      {
        id: "oi_rev_imp_sub",
        label: my
          ? "Pembalikan kerugian rosot nilai diiktiraf dalam untung atau rugi"
          : "Reversal of impairment loss recognised in profit or loss",
        type: "subsection",
        level: 1,
      },
      {
        id: "oi_rev_imp_rec",
        label: my ? "Pembalikan kerugian rosot nilai atas penghutang" : "Reversal of impairment loss on receivables",
        type: "item",
        level: 2,
      },
      {
        id: "oi_rev_imp_int",
        label: my
          ? "Pembalikan kerugian rosot nilai atas aset tidak ketara selain muhibah"
          : "Reversal of impairment loss on intangible assets other than goodwill",
        type: "item",
        level: 2,
      },
      {
        id: "oi_rev_imp_gw",
        label: my ? "Pembalikan kerugian rosot nilai atas muhibah" : "Reversal of impairment loss on goodwill",
        type: "item",
        level: 2,
      },
      {
        id: "oi_rev_imp_ppe",
        label: my
          ? "Pembalikan kerugian rosot nilai atas hartanah, loji dan peralatan"
          : "Reversal of impairment loss on property, plant and equipment",
        type: "item",
        level: 2,
      },
      {
        id: "oi_rev_imp_assoc",
        label: my
          ? "Pembalikan kerugian rosot nilai atas pelaburan dalam syarikat bersekutu"
          : "Reversal of impairment loss on investment in associates",
        type: "item",
        level: 2,
      },
      {
        id: "oi_rev_imp_jv",
        label: my
          ? "Pembalikan kerugian rosot nilai atas pelaburan dalam usaha sama"
          : "Reversal of impairment loss on investment in joint ventures",
        type: "item",
        level: 2,
      },
      {
        id: "oi_rev_imp_other",
        label: my ? "Pembalikan kerugian rosot nilai atas aset lain" : "Reversal of impairment loss on other assets",
        type: "item",
        level: 2,
      },
      {
        id: "oi_rev_imp_total",
        label: my
          ? "Jumlah pembalikan kerugian rosot nilai diiktiraf dalam untung atau rugi"
          : "Total reversal of impairment loss recognised in profit or loss",
        type: "subtotal",
        level: 2,
      },

      {
        id: "oi_royalty",
        label: my ? "Pendapatan royalti/francais" : "Royalty/franchise income",
        type: "item",
        level: 1,
      },
      {
        id: "oi_grant_my",
        label: my
          ? "Geran atau insentif daripada kerajaan Malaysia atau agensinya"
          : "Grant or incentives by Malaysian government or it's agencies",
        type: "item",
        level: 1,
      },
      {
        id: "oi_grant_foreign",
        label: my
          ? "Geran atau insentif daripada kerajaan asing atau agensinya"
          : "Grant or incentives by foreign government or it's agencies",
        type: "item",
        level: 1,
      },
      {
        id: "oi_contrib_local",
        label: my ? "Sumbangan atau derma oleh penyumbang tempatan" : "Contributions or donations by local contributor",
        type: "item",
        level: 1,
      },
      {
        id: "oi_contrib_foreign",
        label: my ? "Sumbangan atau derma oleh penyumbang asing" : "Contributions or donations by foreign contributor",
        type: "item",
        level: 1,
      },
      {
        id: "oi_contrib_unknown",
        label: my
          ? "Sumbangan atau derma oleh penyumbang tidak diketahui"
          : "Contributions or donations by unknown contributor",
        type: "item",
        level: 1,
      },
      {
        id: "oi_misc",
        label: my ? "Pendapatan operasi pelbagai lain" : "Miscellaneous other operating income",
        type: "item",
        level: 1,
      },
      {
        id: "oi_total",
        label: my ? "Jumlah pendapatan lain" : "Total other income",
        type: "total",
        key: "otherIncome",
        level: 1,
      },

      // 4. Other expenses [abstract]
      { id: "detail-other-expenses", label: my ? "Perbelanjaan lain" : "Other expenses", type: "section" },

      // Auditor's remuneration
      { id: "oe_aud_sub", label: my ? "Ganjaran juruaudit" : "Auditor's remuneration", type: "subsection", level: 1 },
      {
        id: "oe_aud_audit",
        label: my ? "Ganjaran juruaudit bagi perkhidmatan audit" : "Auditor's remuneration for audit services",
        type: "item",
        level: 2,
      },
      {
        id: "oe_aud_other",
        label: my ? "Ganjaran juruaudit bagi perkhidmatan lain" : "Auditor's remuneration for other services",
        type: "item",
        level: 2,
      },
      {
        id: "oe_aud_total",
        label: my ? "Jumlah ganjaran juruaudit" : "Total auditor's remuneration",
        type: "subtotal",
        level: 2,
      },

      { id: "oe_amort", label: my ? "Belanja pelunasan" : "Amortisation expense", type: "item", level: 1 },
      {
        id: "oe_depr_ppe",
        label: my ? "Susut nilai hartanah, loji dan peralatan" : "Depreciation of property, plant and equipment",
        type: "item",
        level: 1,
      },
      {
        id: "oe_disaster",
        label: my ? "Perbelanjaan berkaitan bencana alam" : "Natural disaster related expenses",
        type: "item",
        level: 1,
      },

      // Loss on disposal of subsidiaries, associates and joint ventures
      {
        id: "oe_loss_disp_sub",
        label: my
          ? "Kerugian pelupusan anak syarikat, syarikat bersekutu dan usaha sama"
          : "Loss on disposal of subsidiaries, associates and joint ventures",
        type: "subsection",
        level: 1,
      },
      {
        id: "oe_loss_disp_subs",
        label: my ? "Kerugian pelupusan anak syarikat" : "Loss on disposal of subsidiaries",
        type: "item",
        level: 2,
      },
      {
        id: "oe_loss_disp_assoc",
        label: my ? "Kerugian pelupusan syarikat bersekutu" : "Loss on disposal of associates",
        type: "item",
        level: 2,
      },
      {
        id: "oe_loss_disp_jv",
        label: my ? "Kerugian pelupusan usaha sama" : "Loss on disposal of joint ventures",
        type: "item",
        level: 2,
      },
      {
        id: "oe_loss_disp_total",
        label: my
          ? "Jumlah kerugian pelupusan anak syarikat, syarikat bersekutu dan usaha sama"
          : "Total loss on disposal of subsidiaries, associates and joint ventures",
        type: "subtotal",
        level: 2,
      },

      {
        id: "oe_loss_other_inv",
        label: my ? "Kerugian pelupusan pelaburan lain" : "Loss on disposal from other investments",
        type: "item",
        level: 1,
      },
      {
        id: "oe_loss_ppe",
        label: my
          ? "Kerugian pelupusan hartanah, loji dan peralatan"
          : "Loss on disposal of property, plant and equipment",
        type: "item",
        level: 1,
      },
      {
        id: "oe_loss_nca",
        label: my ? "Kerugian pelupusan aset bukan semasa lain" : "Loss on disposal of other non-current assets",
        type: "item",
        level: 1,
      },
      { id: "oe_loss_reval", label: my ? "Kerugian penilaian semula" : "Loss on revaluation", type: "item", level: 1 },
      {
        id: "oe_prov_liab",
        label: my ? "Peruntukan bagi liabiliti dan caj" : "Provision for liabilities and charges",
        type: "item",
        level: 1,
      },
      {
        id: "oe_prov_warr",
        label: my ? "Peruntukan waranti dan jaminan" : "Provision of warranties and guarantees",
        type: "item",
        level: 1,
      },
      { id: "oe_rental", label: my ? "Perbelanjaan sewa" : "Rental expenses", type: "item", level: 1 },
      { id: "oe_royalty", label: my ? "Perbelanjaan royalti" : "Royalty expenses", type: "item", level: 1 },

      // Employee benefits expense
      {
        id: "oe_emp_sub",
        label: my ? "Perbelanjaan manfaat pekerja" : "Employee benefits expense",
        type: "subsection",
        level: 1,
      },
      {
        id: "oe_emp_wages",
        label: my ? "Upah, gaji dan lain-lain" : "Wages, salaries and others",
        type: "item",
        level: 2,
      },
      { id: "oe_emp_bonus", label: my ? "Bonus" : "Bonus", type: "item", level: 2 },
      {
        id: "oe_emp_sbc",
        label: my ? "Perbelanjaan pampasan berasaskan saham" : "Share-based compensation expense",
        type: "item",
        level: 2,
      },
      { id: "oe_emp_so", label: my ? "Perbelanjaan opsyen saham" : "Share option expenses", type: "item", level: 2 },
      {
        id: "oe_emp_socso",
        label: my ? "Sumbangan keselamatan sosial" : "Social security contributions",
        type: "item",
        level: 2,
      },
      { id: "oe_emp_term", label: my ? "Manfaat penamatan" : "Termination benefits", type: "item", level: 2 },
      {
        id: "oe_emp_dcp",
        label: my ? "Pelan sumbangan tertakrif" : "Defined contribution plans",
        type: "item",
        level: 2,
      },
      { id: "oe_emp_dbp", label: my ? "Pelan manfaat tertakrif" : "Defined benefit plans", type: "item", level: 2 },
      {
        id: "oe_emp_other_lt",
        label: my ? "Manfaat pekerja jangka panjang lain" : "Other long-term employee benefits",
        type: "item",
        level: 2,
      },
      {
        id: "oe_emp_other_st",
        label: my ? "Manfaat pekerja jangka pendek lain" : "Other short-term employee benefits",
        type: "item",
        level: 2,
      },
      {
        id: "oe_emp_other",
        label: my ? "Perbelanjaan pekerja lain" : "Other employee expense",
        type: "item",
        level: 2,
      },
      {
        id: "oe_emp_total",
        label: my ? "Jumlah perbelanjaan manfaat pekerja" : "Total employee benefits expense",
        type: "subtotal",
        level: 2,
      },

      // Director's remuneration
      { id: "oe_dir_sub", label: my ? "Ganjaran pengarah" : "Director's remuneration", type: "subsection", level: 1 },
      {
        id: "oe_dir_salaries",
        label: my ? "Gaji dan emolumen lain" : "Salaries and other emoluments",
        type: "item",
        level: 2,
      },
      { id: "oe_dir_bonus", label: my ? "Bonus" : "Bonus", type: "item", level: 2 },
      { id: "oe_dir_so", label: my ? "Perbelanjaan opsyen saham" : "Share option expenses", type: "item", level: 2 },
      { id: "oe_dir_bik", label: my ? "Manfaat berupa barangan" : "Benefits-in-kind", type: "item", level: 2 },
      { id: "oe_dir_fees", label: my ? "Yuran" : "Fees", type: "item", level: 2 },
      { id: "oe_dir_perf", label: my ? "Insentif prestasi" : "Performance incentives", type: "item", level: 2 },
      {
        id: "oe_dir_dcp",
        label: my ? "Pelan sumbangan tertakrif" : "Defined contribution plans",
        type: "item",
        level: 2,
      },
      { id: "oe_dir_dbp", label: my ? "Pelan manfaat tertakrif" : "Defined benefit plans", type: "item", level: 2 },
      { id: "oe_dir_other", label: my ? "Emolumen lain" : "Other emoluments", type: "item", level: 2 },
      {
        id: "oe_dir_total",
        label: my ? "Jumlah ganjaran pengarah" : "Total Director's remuneration",
        type: "subtotal",
        level: 2,
      },

      {
        id: "oe_misc",
        label: my ? "Perbelanjaan pelbagai lain" : "Other miscellaneous expenses",
        type: "item",
        level: 1,
      },
      {
        id: "oe_total",
        label: my ? "Jumlah perbelanjaan lain" : "Total other expenses",
        type: "total",
        key: "otherExpenses",
        level: 1,
      },

      // 5. Finance income [abstract]
      { id: "detail-finance-income", label: my ? "Pendapatan kewangan" : "Finance income", type: "section" },
      {
        id: "fi_rp",
        label: my ? "Pendapatan kewangan daripada pihak berkaitan" : "Finance income due from related parties",
        type: "item",
        level: 1,
      },
      { id: "fi_other", label: my ? "Pendapatan kewangan lain" : "Other finance income", type: "item", level: 1 },
      {
        id: "fi_total",
        label: my ? "Jumlah pendapatan kewangan" : "Total finance income",
        type: "total",
        key: "financeIncome",
        level: 1,
      },
    ]
  }

  get ciLabels() {
    const my = this.language.isMalay()
    return {
      heading: my ? "Pendapatan komprehensif bersih selepas cukai" : "Comprehensive income net of tax",
      currentYear: my ? "Tahun Semasa" : "Current Year",
      previousYear: my ? "Tahun Terdahulu" : "Previous Year",
      seeDetails: my ? "Lihat butiran" : "See details",
    }
  }

  get ciRows(): CiRowDef[] {
    const my = this.language.isMalay()
    return [
      {
        id: "ci_sec_main",
        label: my ? "Penyata pendapatan komprehensif" : "Statement of comprehensive income",
        type: "section",
      },
      {
        id: "ci_profit_loss",
        label: my ? "Untung (rugi)" : "Profit (loss)",
        type: "item",
        key: "profitLossFromContinuingOperations",
        level: 1,
        hasDetails: true,
        detailTab: "sopl",
      },

      // Other comprehensive income
      {
        id: "ci_oci_sub",
        label: my ? "Pendapatan komprehensif lain" : "Other comprehensive income",
        type: "subsection",
        level: 1,
      },

      // Not reclassified to profit or loss
      {
        id: "ci_oci_not_reclass",
        label: my
          ? "Komponen pendapatan komprehensif lain yang tidak akan dikelaskan semula kepada untung atau rugi, bersih selepas cukai"
          : "Components of other comprehensive income that will not be reclassified to profit or loss, net of tax",
        type: "subsection",
        level: 2,
      },
      {
        id: "ci_nr_fx",
        label: my
          ? "Perbezaan pertukaran atas terjemahan"
          : "Other comprehensive income, net of tax, exchange differences on translation",
        type: "item",
        level: 2,
      },
      {
        id: "ci_nr_actuarial",
        label: my
          ? "Keuntungan (kerugian) aktuari pelan manfaat tertakrif"
          : "Other comprehensive income, net of tax, actuarial gains (losses) on defined benefit plans",
        type: "item",
        level: 2,
      },
      {
        id: "ci_nr_reval",
        label: my
          ? "Keuntungan (kerugian) penilaian semula"
          : "Other comprehensive income, net of tax, gains (losses) on revaluation",
        type: "item",
        level: 2,
      },
      {
        id: "ci_nr_assoc",
        label: my
          ? "Bahagian pendapatan komprehensif lain syarikat bersekutu & usaha sama"
          : "Share of other comprehensive income of associates and joint ventures accounted for using equity method",
        type: "item",
        level: 2,
      },
      {
        id: "ci_nr_total",
        label: my
          ? "Jumlah pendapatan komprehensif lain yang tidak akan dikelaskan semula"
          : "Total other comprehensive income that will not be reclassified to profit or loss, net of tax",
        type: "subtotal",
        level: 2,
      },

      // Will be reclassified to profit or loss
      {
        id: "ci_oci_reclass",
        label: my
          ? "Komponen pendapatan komprehensif lain yang akan dikelaskan semula kepada untung atau rugi, bersih selepas cukai"
          : "Components of other comprehensive income that will be reclassified to profit or loss, net of tax",
        type: "subsection",
        level: 2,
      },
      {
        id: "ci_r_fx",
        label: my
          ? "Perbezaan pertukaran atas terjemahan"
          : "Other comprehensive income, net of tax, exchange differences on translation",
        type: "item",
        level: 2,
      },
      {
        id: "ci_r_hedge",
        label: my
          ? "Perubahan nilai saksama instrumen lindung nilai"
          : "Other comprehensive income, net of tax, change in fair value of hedging instrument",
        type: "item",
        level: 2,
      },
      {
        id: "ci_r_assoc",
        label: my
          ? "Bahagian pendapatan komprehensif lain syarikat bersekutu & usaha sama"
          : "Share of other comprehensive income of associates and joint ventures accounted for using equity method",
        type: "item",
        level: 2,
      },
      {
        id: "ci_r_total",
        label: my
          ? "Jumlah pendapatan komprehensif lain yang akan dikelaskan semula"
          : "Total other comprehensive income that will be reclassified to profit or loss, net of tax",
        type: "subtotal",
        level: 2,
      },

      {
        id: "ci_oci_others",
        label: my
          ? "Pendapatan komprehensif lain, bersih selepas cukai, perkara lain"
          : "Others comprehensive income, net of tax, gains (losses) on other items",
        type: "item",
        level: 1,
      },
      {
        id: "ci_oci_total",
        label: my ? "Jumlah pendapatan komprehensif lain" : "Total other comprehensive income",
        type: "subtotal",
        level: 1,
      },
      {
        id: "ci_total",
        label: my ? "Jumlah pendapatan komprehensif" : "Total comprehensive income",
        type: "total",
        key: "profitLossFromContinuingOperations",
        level: 1,
      },

      // Attributable to
      {
        id: "ci_attr_sec",
        label: my ? "Pendapatan komprehensif yang boleh diagihkan kepada" : "Comprehensive income attributable to",
        type: "section",
      },
      {
        id: "ci_attr_owners",
        label: my ? "Pemilik syarikat induk" : "Comprehensive income, attributable to owners of parent",
        type: "item",
        key: "profitLossFromContinuingOperations",
        level: 1,
      },
      {
        id: "ci_attr_nci",
        label: my ? "Kepentingan bukan kawalan" : "Comprehensive income, attributable to non-controlling interests",
        type: "item",
        level: 1,
      },
      {
        id: "ci_attr_total",
        label: my ? "Jumlah pendapatan komprehensif" : "Total comprehensive income",
        type: "total",
        key: "profitLossFromContinuingOperations",
        level: 1,
      },
    ]
  }

  get cashFlowLabels() {
    const my = this.language.isMalay()
    return {
      heading: my ? "Penyata aliran tunai" : "Statement of cash flows",
      currentYear: my ? "Tahun Semasa" : "Current Year",
      previousYear: my ? "Tahun Terdahulu" : "Previous Year",
      seeDetails: my ? "Lihat butiran" : "See details",
    }
  }

  get cashFlowRows(): CashFlowRowDef[] {
    const my = this.language.isMalay()
    return [
      { id: "cf_sec_main", label: my ? "Penyata aliran tunai" : "Statement of cash flows", type: "section" },

      // --- Operating Activities ---
      {
        id: "cf_op_sub",
        label: my
          ? "Aliran tunai daripada (digunakan dalam) aktiviti operasi"
          : "Cash flows from (used in) operating activities",
        type: "subsection",
        level: 1,
      },
      {
        id: "cf_pbt_cont",
        label: my
          ? "Untung (rugi) sebelum cukai, daripada operasi berterusan"
          : "Profit (loss) before tax, from continuing operations",
        type: "item",
        key: "profitLossBeforeTax",
        level: 2,
        hasDetails: true,
        detailTab: "sopl",
      },
      {
        id: "cf_pbt_disc",
        label: my
          ? "Untung (rugi) sebelum cukai, daripada operasi dihentikan"
          : "Profit (loss) before tax, from discontinued operation",
        type: "item",
        level: 2,
        hasDetails: true,
        detailTab: "sopl",
      },
      {
        id: "cf_pbt_total",
        label: my ? "Jumlah untung (rugi) sebelum cukai" : "Total profit (loss) before tax",
        type: "subtotal",
        key: "profitLossBeforeTax",
        level: 2,
      },

      // Adjustments to reconcile profit (loss)
      {
        id: "cf_adj_sub",
        label: my ? "Pelarasan untuk menyelaraskan untung (rugi)" : "Adjustments to reconcile profit (loss)",
        type: "subsection",
        level: 1,
      },
      {
        id: "cf_adj_noncash_tax",
        label: my
          ? "Pelarasan untuk perbelanjaan cukai pendapatan bukan tunai"
          : "Adjustments for non-cash income tax expense",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_noncash_fc",
        label: my ? "Pelarasan untuk kos kewangan bukan tunai" : "Adjustments for non-cash finance costs",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_tax",
        label: my ? "Pelarasan untuk perbelanjaan cukai pendapatan" : "Adjustments for income tax expense",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_fc",
        label: my ? "Pelarasan untuk kos kewangan" : "Adjustments for finance costs",
        type: "item",
        key: "financeCosts",
        level: 2,
      },
      {
        id: "cf_adj_fi",
        label: my ? "Pelarasan untuk pendapatan kewangan" : "Adjustments for finance income",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_inv",
        label: my
          ? "Pelarasan untuk penurunan (peningkatan) dalam inventori"
          : "Adjustments for decrease (increase) in inventories",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_rec",
        label: my
          ? "Pelarasan untuk penurunan (peningkatan) dalam akaun penghutang dagangan"
          : "Adjustments for decrease (increase) in trade accounts receivable",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_other_rec",
        label: my
          ? "Pelarasan untuk penurunan (peningkatan) dalam penghutang operasi lain"
          : "Adjustments for decrease (increase) in other operating receivables",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_pay",
        label: my
          ? "Pelarasan untuk peningkatan (penurunan) dalam akaun pemiutang dagangan"
          : "Adjustments for increase (decrease) in trade accounts payable",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_other_pay",
        label: my
          ? "Pelarasan untuk peningkatan (penurunan) dalam pemiutang operasi lain"
          : "Adjustments for increase (decrease) in other operating payables",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_div",
        label: my ? "Pelarasan untuk pendapatan dividen" : "Adjustments for dividend income",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_depr",
        label: my ? "Pelarasan untuk susut nilai" : "Adjustment for depreciation",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_amort",
        label: my ? "Pelarasan untuk pelunasan" : "Adjustments for amortisation",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_imp_int",
        label: my
          ? "(Pembalikan)/Kerugian rosot nilai atas aset tidak ketara"
          : "(Reversal of)/Impairment loss on intangible assets",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_imp_ppe",
        label: my
          ? "(Pembalikan)/Kerugian rosot nilai atas hartanah, loji dan peralatan"
          : "(Reversal of)/Impairment loss on property, plant and equipment",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_prov",
        label: my ? "Pelarasan untuk peruntukan" : "Adjustments for provisions",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_fx",
        label: my
          ? "Pelarasan untuk kerugian (keuntungan) pertukaran asing tidak direalisasi"
          : "Adjustments for unrealised foreign exchange losses (gains)",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_sbp",
        label: my ? "Pelarasan untuk bayaran berasaskan saham" : "Adjustments for share-based payments",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_fv",
        label: my ? "Pelarasan untuk kerugian (keuntungan) nilai saksama" : "Adjustments for fair value losses (gains)",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_assoc",
        label: my
          ? "Pelarasan bahagian untung syarikat bersekutu dan usaha sama mengikut kaedah ekuiti, bersih cukai"
          : "Adjustments for share of profit of equity-accounted associates and joint ventures, net of tax",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_accrued",
        label: my
          ? "Pelarasan perbelanjaan (pendapatan) terakru belum dibayar (diterima)"
          : "Adjustments for accrued expenses (income) not yet paid (received)",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_other_nc",
        label: my ? "Pelarasan lain bagi item bukan tunai" : "Other adjustments for non-cash items",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_disp_ppe",
        label: my
          ? "(Keuntungan) kerugian pelupusan hartanah, loji dan peralatan"
          : "(Gain) loss on disposal of property, plant and equipment",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_disp_ip",
        label: my
          ? "(Keuntungan) kerugian pelupusan hartanah pelaburan"
          : "(Gain) loss on disposal of investment properties",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_disp_inv",
        label: my ? "(Keuntungan) kerugian pelupusan pelaburan lain" : "(Gain) loss on disposal of other investments",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_inv_fin",
        label: my
          ? "Pelarasan lain yang kesan tunainya adalah aliran tunai pelaburan atau pembiayaan"
          : "Other adjustments for which cash effects are investing or financing cash flow",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_other",
        label: my ? "Pelarasan lain untuk menyelaraskan untung (rugi)" : "Other adjustments to reconcile profit (loss)",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_total",
        label: my
          ? "Jumlah pelarasan untuk menyelaraskan untung (rugi)"
          : "Total adjustments to reconcile profit (loss)",
        type: "subtotal",
        level: 2,
      },

      {
        id: "cf_op_gen",
        label: my
          ? "Tunai dijana daripada (digunakan dalam) aktiviti operasi"
          : "Cash generated from (used in) operating activities",
        type: "subtotal",
        level: 1,
      },
      { id: "cf_op_div_paid", label: my ? "Dividen dibayar" : "Dividends paid", type: "item", level: 1 },
      { id: "cf_op_div_recv", label: my ? "Dividen diterima" : "Dividends received", type: "item", level: 1 },
      { id: "cf_op_int_paid", label: my ? "Faedah dibayar" : "Interest paid", type: "item", level: 1 },
      { id: "cf_op_int_recv", label: my ? "Faedah diterima" : "Interest received", type: "item", level: 1 },
      {
        id: "cf_op_tax",
        label: my ? "Bayaran balik (bayaran) cukai pendapatan" : "Income taxes refund (paid)",
        type: "item",
        level: 1,
      },
      {
        id: "cf_op_other",
        label: my
          ? "Aliran masuk (keluar) tunai lain daripada aktiviti operasi"
          : "Other cash inflows (outflows) from operating activities",
        type: "item",
        level: 1,
      },
      {
        id: "cf_op_net",
        label: my
          ? "Aliran tunai bersih daripada (digunakan dalam) aktiviti operasi"
          : "Net cash flows from (used in) operating activities",
        type: "total",
        level: 1,
      },

      // --- Investing Activities ---
      {
        id: "cf_inv_sub",
        label: my
          ? "Aliran tunai daripada (digunakan dalam) aktiviti pelaburan"
          : "Cash flows from (used in) investing activities",
        type: "subsection",
        level: 1,
      },
      {
        id: "cf_inv_proc_sub",
        label: my ? "Hasil daripada pelupusan anak syarikat" : "Proceeds from disposal of subsidiaries",
        type: "item",
        level: 1,
      },
      {
        id: "cf_inv_acq_sub",
        label: my
          ? "Pemerolehan dan langganan saham dalam anak syarikat"
          : "Acquisition and subscription of shares in subsidiaries",
        type: "item",
        level: 1,
      },
      {
        id: "cf_inv_proc_jv",
        label: my ? "Hasil daripada pelupusan usaha sama" : "Proceeds from disposal of joint ventures",
        type: "item",
        level: 1,
      },
      {
        id: "cf_inv_acq_jv",
        label: my
          ? "Pemerolehan dan langganan saham dalam usaha sama"
          : "Acquisition and subscription of shares in joint ventures",
        type: "item",
        level: 1,
      },
      {
        id: "cf_inv_proc_eq_debt",
        label: my
          ? "Penerimaan tunai lain daripada jualan instrumen ekuiti atau hutang entiti lain"
          : "Other cash receipts from sales of equity or debt instruments of other entities",
        type: "item",
        level: 1,
      },
      {
        id: "cf_inv_acq_eq_debt",
        label: my
          ? "Bayaran tunai lain untuk memperoleh instrumen ekuiti atau hutang entiti lain"
          : "Other cash payments to acquire equity or debt instruments of other entities",
        type: "item",
        level: 1,
      },
      {
        id: "cf_inv_proc_ppe",
        label: my
          ? "Hasil daripada jualan hartanah, loji dan peralatan"
          : "Proceeds from sales of property, plant and equipment",
        type: "item",
        level: 1,
      },
      {
        id: "cf_inv_pur_ppe",
        label: my ? "Pembelian hartanah, loji dan peralatan" : "Purchase of property, plant and equipment",
        type: "item",
        level: 1,
      },
      {
        id: "cf_inv_proc_int",
        label: my ? "Hasil daripada jualan aset tidak ketara" : "Proceeds from sales of intangible assets",
        type: "item",
        level: 1,
      },
      {
        id: "cf_inv_pur_int",
        label: my ? "Pembelian aset tidak ketara" : "Purchase of intangible assets",
        type: "item",
        level: 1,
      },
      {
        id: "cf_inv_proc_lt",
        label: my ? "Hasil daripada jualan aset jangka panjang lain" : "Proceeds from sales of other long-term assets",
        type: "item",
        level: 1,
      },
      {
        id: "cf_inv_pur_lt",
        label: my ? "Pembelian aset jangka panjang lain" : "Purchase of other long-term assets",
        type: "item",
        level: 1,
      },
      {
        id: "cf_inv_adv_loans",
        label: my
          ? "Pendahuluan tunai dan pinjaman diberikan kepada pihak lain"
          : "Cash advances and loans made to other parties",
        type: "item",
        level: 1,
      },
      {
        id: "cf_inv_repay_loans",
        label: my
          ? "Penerimaan tunai daripada bayaran balik pendahuluan dan pinjaman kepada pihak lain"
          : "Cash receipts from repayment of advances and loans made to other parties",
        type: "item",
        level: 1,
      },
      {
        id: "cf_inv_pay_deriv",
        label: my
          ? "Bayaran tunai bagi kontrak niaga hadapan, hadapan, opsyen dan swap"
          : "Cash payments for futures contracts, forward contracts, option contracts and swap contracts",
        type: "item",
        level: 1,
      },
      {
        id: "cf_inv_recv_deriv",
        label: my
          ? "Penerimaan tunai bagi kontrak niaga hadapan, hadapan, opsyen dan swap"
          : "Cash receipts from futures contracts, forward contracts, option contracts and swap contracts",
        type: "item",
        level: 1,
      },
      { id: "cf_inv_div_recv", label: my ? "Dividen diterima" : "Dividends received", type: "item", level: 1 },
      { id: "cf_inv_int_recv", label: my ? "Faedah diterima" : "Interest received", type: "item", level: 1 },
      {
        id: "cf_inv_other",
        label: my
          ? "Aliran masuk (keluar) tunai lain daripada aktiviti pelaburan"
          : "Other cash inflows (outflows) from investing activities",
        type: "item",
        level: 1,
      },
      {
        id: "cf_inv_net",
        label: my
          ? "Aliran tunai bersih daripada (digunakan dalam) aktiviti pelaburan"
          : "Net cash flows from (used in) investing activities",
        type: "total",
        level: 1,
      },

      // --- Financing Activities ---
      {
        id: "cf_fin_sub",
        label: my
          ? "Aliran tunai daripada (digunakan dalam) aktiviti pembiayaan"
          : "Cash flows from (used in) financing activities",
        type: "subsection",
        level: 1,
      },
      {
        id: "cf_fin_issue_shares",
        label: my ? "Hasil daripada terbitan saham" : "Proceeds from issuing shares",
        type: "item",
        level: 1,
      },
      {
        id: "cf_fin_issue_other_eq",
        label: my ? "Hasil daripada terbitan instrumen ekuiti lain" : "Proceeds from issuing other equity instruments",
        type: "item",
        level: 1,
      },
      {
        id: "cf_fin_acq_shares",
        label: my
          ? "Bayaran untuk memperoleh atau menebus saham entiti"
          : "Payments to acquire or redeem entity's shares",
        type: "item",
        level: 1,
      },
      {
        id: "cf_fin_pay_other_eq",
        label: my ? "Bayaran bagi instrumen ekuiti lain" : "Payments of other equity instruments",
        type: "item",
        level: 1,
      },
      {
        id: "cf_fin_proc_borr",
        label: my ? "Hasil daripada pinjaman" : "Proceeds from borrowings",
        type: "item",
        level: 1,
      },
      {
        id: "cf_fin_repay_borr",
        label: my ? "Bayaran balik pinjaman" : "Repayments of borrowings",
        type: "item",
        level: 1,
      },
      {
        id: "cf_fin_repay_assoc",
        label: my ? "Bayaran balik pinjaman daripada syarikat bersekutu" : "Repayment of loan from associate",
        type: "item",
        level: 1,
      },
      {
        id: "cf_fin_lease",
        label: my ? "Bayaran liabiliti pajakan kewangan" : "Payments of finance lease liabilities",
        type: "item",
        level: 1,
      },
      { id: "cf_fin_div_paid", label: my ? "Dividen dibayar" : "Dividends paid", type: "item", level: 1 },
      { id: "cf_fin_int_paid", label: my ? "Faedah dibayar" : "Interest paid", type: "item", level: 1 },
      {
        id: "cf_fin_other",
        label: my
          ? "Aliran masuk (keluar) tunai lain daripada aktiviti pembiayaan"
          : "Other cash inflows (outflows) from financing activities",
        type: "item",
        level: 1,
      },
      {
        id: "cf_fin_net",
        label: my
          ? "Aliran tunai bersih daripada (digunakan dalam) aktiviti pembiayaan"
          : "Net cash flows from (used in) financing activities",
        type: "total",
        level: 1,
      },

      // --- Summary ---
      {
        id: "cf_net_before_fx",
        label: my
          ? "Peningkatan (penurunan) bersih tunai dan kesetaraan tunai sebelum kesan perubahan kadar pertukaran"
          : "Net increase (decrease) in cash and cash equivalents before effect of exchange rate changes",
        type: "subtotal",
        level: 1,
      },
      {
        id: "cf_fx_effect",
        label: my
          ? "Kesan perubahan kadar pertukaran ke atas tunai dan kesetaraan tunai"
          : "Effect of exchange rate changes on cash and cash equivalents",
        type: "item",
        level: 1,
      },
      {
        id: "cf_net_change",
        label: my
          ? "Peningkatan (penurunan) bersih tunai dan kesetaraan tunai"
          : "Net increase (decrease) in cash and cash equivalents",
        type: "subtotal",
        level: 1,
      },
      {
        id: "cf_opening",
        label: my ? "Tunai dan kesetaraan tunai pada awal tempoh" : "Cash and cash equivalents at beginning of period",
        type: "item",
        level: 1,
      },
      {
        id: "cf_closing",
        label: my ? "Tunai dan kesetaraan tunai pada akhir tempoh" : "Cash and cash equivalents at end of period",
        type: "total",
        level: 1,
      },

      // --- Details of cash flows ---
      { id: "cf_det_sec", label: my ? "Butiran aliran tunai" : "Details of cash flows", type: "section" },
      {
        id: "cf_det_cash_bank",
        label: my ? "Tunai dan baki bank" : "Cash and bank balances",
        type: "item",
        level: 1,
        hasDetails: true,
        detailTab: "sofp_details",
      },
      { id: "cf_det_overdrafts", label: my ? "Overdraf bank" : "Bank overdrafts", type: "item", level: 1 },
      {
        id: "cf_det_other_adj",
        label: my
          ? "Pelarasan lain untuk menyelaraskan tunai dan kesetaraan tunai"
          : "Other adjustments to reconcile cash and cash equivalents",
        type: "item",
        level: 1,
      },
      {
        id: "cf_det_closing",
        label: my ? "Tunai dan kesetaraan tunai pada akhir tempoh" : "Cash and cash equivalents at end of period",
        type: "total",
        level: 1,
      },
    ]
  }

  get socieLabels() {
    const my = this.language.isMalay()
    return {
      heading: my ? "Penyata perubahan dalam ekuiti" : "Statement of changes in equity",
      period: my ? "Tempoh" : "Period",
      showAllCols: this.showAllSocieColumns.value
        ? my
          ? "Sembunyikan Lajur Kosong"
          : "Hide Empty Columns"
        : my
          ? "Tunjukkan Semua Lajur"
          : "Show All Columns",
    }
  }

  get socieColumns(): SocieColumnDef[] {
    const my = this.language.isMalay()
    return [
      {
        id: "issuedCapital",
        label: my ? "Modal diterbitkan [ahli]" : "Issued capital [member]",
        field: "issuedCapital",
        defaultVisible: true,
      },
      {
        id: "retainedEarnings",
        label: my ? "Perolehan tertahan [ahli]" : "Retained earnings [member]",
        field: "retainedEarnings",
        defaultVisible: true,
      },
      {
        id: "ownersParent",
        label: my
          ? "Ekuiti boleh diagihkan kepada pemilik induk [ahli]"
          : "Equity attributable to owners of parent [member]",
        field: "equityAttributableToOwners",
        defaultVisible: true,
      },
      {
        id: "totalEquity",
        label: my ? "Ekuiti [ahli]" : "Equity [member]",
        field: "totalEquity",
        defaultVisible: true,
      },
    ]
  }

  get socieRows(): SocieRowDef[] {
    const my = this.language.isMalay()
    return [
      {
        id: "eq_opening",
        label: my ? "Ekuiti pada awal tempoh" : "Equity at beginning of period",
        type: "item",
        source: "opening",
      },
      {
        id: "eq_policy_impact",
        label: my ? "Kesan perubahan dalam dasar perakaunan" : "Impact of changes in accounting policies",
        type: "item",
      },
      {
        id: "eq_opening_restated",
        label: my ? "Ekuiti pada awal tempoh, dinyatakan semula" : "Equity at beginning of period, restated",
        type: "subtotal",
        source: "opening",
      },

      { id: "eq_sec_changes", label: my ? "Perubahan dalam ekuiti" : "Changes in equity", type: "section" },
      { id: "eq_sub_ci", label: my ? "Pendapatan komprehensif" : "Comprehensive income", type: "subsection", level: 1 },
      { id: "eq_pl", label: my ? "Untung (rugi)" : "Profit (loss)", type: "item", level: 2, source: "profitLoss" },
      {
        id: "eq_oci",
        label: my ? "Jumlah pendapatan komprehensif lain" : "Total other comprehensive income",
        type: "item",
        level: 2,
      },
      {
        id: "eq_ci_total",
        label: my ? "Jumlah pendapatan komprehensif" : "Total comprehensive income",
        type: "subtotal",
        level: 2,
        source: "profitLoss",
      },

      {
        id: "eq_sub_owners",
        label: my ? "Sumbangan dan agihan kepada pemilik" : "Contributions by and distributions to owners",
        type: "subsection",
        level: 1,
      },
      {
        id: "eq_acq_sub",
        label: my
          ? "Pengambilalihan (pencairan) kepentingan ekuiti"
          : "Acquisition (dilution) of equity interest in subsidiaries",
        type: "item",
        level: 2,
      },
      {
        id: "eq_iculs",
        label: my
          ? "Penukaran ICULS"
          : "Arising from conversion of Irredeemable Convertible Unsecured Loan Stock (ICULS)",
        type: "item",
        level: 2,
      },
      { id: "eq_dividends", label: my ? "Dividen dibayar" : "Dividends paid", type: "item", level: 2 },
      { id: "eq_issue", label: my ? "Terbitan saham" : "Issuance of shares", type: "item", level: 2, source: "issue" },
      {
        id: "eq_conv_notes",
        label: my ? "Terbitan nota boleh tukar" : "Issue of convertible notes, net of tax",
        type: "item",
        level: 2,
      },
      {
        id: "eq_sbp",
        label: my
          ? "Transaksi bayaran berasaskan saham"
          : "Increase (decrease) through share-based payment transactions, equity",
        type: "item",
        level: 2,
      },
      {
        id: "eq_treasury",
        label: my ? "Transaksi saham perbendaharaan" : "Treasury shares transactions",
        type: "item",
        level: 2,
      },
      {
        id: "eq_other_owners",
        label: my ? "Transaksi lain dengan pemilik" : "Other transactions with owners",
        type: "item",
        level: 2,
      },

      {
        id: "eq_other_changes",
        label: my ? "Perubahan lain, ekuiti" : "Increase (decrease) through other changes, equity",
        type: "item",
        level: 1,
      },
      {
        id: "eq_total_changes",
        label: my ? "Jumlah peningkatan (penurunan) dalam ekuiti" : "Total increase (decrease) in equity",
        type: "subtotal",
        level: 1,
        source: "profitLoss",
      },
      {
        id: "eq_closing",
        label: my ? "Ekuiti pada akhir tempoh" : "Equity at end of period",
        type: "total",
        source: "closing",
      },
    ]
  }

  get noteCorporateLabels() {
    const my = this.language.isMalay()
    return {
      corpHeading: my ? "Maklumat korporat" : "Corporate information",
      corpInfo: my ? "Pendedahan maklumat korporat [blok teks]" : "Disclosure of corporate information [textblock]",
      statusHeading: my ? "Status pelaporan kewangan" : "Financial reporting status",
      restatement: my
        ? "Penjelasan sebab bagi penyataan semula angka penyata kewangan terdahulu [blok teks]"
        : "Explanation of reasons for the restatement of previous financial statements figures [textblock]",
      reclassification: my
        ? "Penjelasan sebab bagi pengelasan semula angka penyata kewangan terdahulu [blok teks]"
        : "Explanation of reasons for the reclassification of previous financial statements figures [textblock]",
      reportingPeriod: my
        ? "Penjelasan sebab menggunakan tempoh pelaporan yang lebih panjang atau pendek [blok teks]"
        : "Explanation of reasons for using longer or shorter reporting period [textblock]",
      edit: my ? "Sunting" : "Edit",
      done: my ? "Selesai" : "Done",
    }
  }

  get noteAccountingLabels() {
    const my = this.language.isMalay()
    return {
      edit: my ? "Sunting" : "Edit",
      done: my ? "Selesai" : "Done",
      placeholder: my
        ? "<p>Masukkan kandungan HTML dasar perakaunan...</p>"
        : "<p>Enter accounting policy HTML content...</p>",
    }
  }

  get accountingPolicyRows(): AccountingPolicyRowDef[] {
    const my = this.language.isMalay()
    return [
      {
        id: "accountingPoliciesHtml",
        label: my
          ? "Pendedahan dasar perakaunan penting [blok teks]"
          : "Disclosure of significant accounting policies [text block]",
        preview: "3 SIGNIFICANT ACCOUNTING POLICIES",
        isPrimary: true,
      },
      {
        id: "policyAmortisation",
        label: my
          ? "Penerangan dasar perakaunan bagi pelunasan [blok teks]"
          : "Description of accounting policy for amortisation [text block]",
      },
      {
        id: "policyBiologicalAssets",
        label: my
          ? "Penerangan dasar perakaunan bagi aset biologi [blok teks]"
          : "Description of accounting policy for biological assets [text block]",
      },
      {
        id: "policyBorrowingCosts",
        label: my
          ? "Penerangan dasar perakaunan bagi kos pinjaman [blok teks]"
          : "Description of accounting policy for borrowing costs [text block]",
      },
      {
        id: "policyBorrowings",
        label: my
          ? "Penerangan dasar perakaunan bagi pinjaman [blok teks]"
          : "Description of accounting policy for borrowings [text block]",
      },
      {
        id: "policyBusinessCombinations",
        label: my
          ? "Penerangan dasar perakaunan bagi gabungan perniagaan [blok teks]"
          : "Description of accounting policy for business combinations [text block]",
      },
      {
        id: "policyCashAndEquivalents",
        label: my
          ? "Penerangan dasar perakaunan bagi tunai dan kesetaraan tunai [blok teks]"
          : "Description of accounting policy for cash and cash equivalents [text block]",
        preview: "(d) Cash and cash equivalents",
      },
      {
        id: "policyCollateral",
        label: my
          ? "Penerangan dasar perakaunan bagi cagaran [blok teks]"
          : "Description of accounting policy for collateral [text block]",
      },
      {
        id: "policyConstructionContracts",
        label: my
          ? "Penerangan dasar perakaunan bagi kontrak pembinaan [blok teks]"
          : "Description of accounting policy for construction contracts [text block]",
      },
      {
        id: "policyContingentAssets",
        label: my
          ? "Penerangan dasar perakaunan bagi aset luar jangka [blok teks]"
          : "Description of accounting policy for contingent assets [text block]",
      },
      {
        id: "policyContingentLiabilities",
        label: my
          ? "Penerangan dasar perakaunan bagi liabiliti luar jangka [blok teks]"
          : "Description of accounting policy for contingent liabilities [text block]",
      },
      {
        id: "policyDecommissioning",
        label: my
          ? "Penerangan dasar perakaunan bagi peruntukan penyahtauliahan, pemulihan dan rehabilitasi [blok teks]"
          : "Description of accounting policy for decommissioning, restoration and rehabilitation provisions [text block]",
      },
      {
        id: "policyDeferredTax",
        label: my
          ? "Penerangan dasar perakaunan bagi cukai pendapatan tertunda [blok teks]"
          : "Description of accounting policy for deferred income tax [text block]",
      },
      {
        id: "policyDepreciation",
        label: my
          ? "Penerangan dasar perakaunan bagi belanja susut nilai [blok teks]"
          : "Description of accounting policy for depreciation expense [text block]",
      },
      {
        id: "policyDividendIncome",
        label: my
          ? "Penerangan dasar perakaunan bagi pendapatan dividen [blok teks]"
          : "Description of accounting policy for dividend income [text block]",
      },
      {
        id: "policyEps",
        label: my
          ? "Penerangan dasar perakaunan bagi pendapatan sesaham [blok teks]"
          : "Description of accounting policy for earnings per share [text block]",
      },
      {
        id: "policyEmployeeBenefits",
        label: my
          ? "Penerangan dasar perakaunan bagi manfaat pekerja [blok teks]"
          : "Description of accounting policy for employee benefits [text block]",
        preview: "(h) Employment benefits",
      },
      {
        id: "policyEquityInstruments",
        label: my
          ? "Penerangan dasar perakaunan bagi instrumen ekuiti [blok teks]"
          : "Description of accounting policy for equity instruments [text block]",
        preview: "(h) Share capital",
      },
      {
        id: "policyFeeCommission",
        label: my
          ? "Penerangan dasar perakaunan bagi pendapatan dan belanja yuran & komisen [blok teks]"
          : "Description of accounting policy for fee and commission income and expense [text block]",
      },
      {
        id: "policyFinancialInstruments",
        label: my
          ? "Penerangan dasar perakaunan bagi instrumen kewangan [blok teks]"
          : "Description of accounting policy for financial instruments [text block]",
        preview: "(c) Financial assets",
      },
      {
        id: "policyForeignCurrency",
        label: my
          ? "Penerangan dasar perakaunan bagi mata wang asing [blok teks]"
          : "Description of accounting policy for foreign currency [text block]",
      },
      {
        id: "policyFunctionalCurrency",
        label: my
          ? "Penerangan dasar perakaunan bagi mata wang fungsian dan persembahan [blok teks]"
          : "Description of accounting policy for functional and presentation currency [text block]",
      },
      {
        id: "policyGoodsSold",
        label: my
          ? "Penerangan dasar perakaunan bagi barang dijual [blok teks]"
          : "Description of accounting policy for goods sold [text block]",
      },
      {
        id: "policyGoodwill",
        label: my
          ? "Penerangan dasar perakaunan bagi muhibah [blok teks]"
          : "Description of accounting policy for goodwill [text block]",
      },
      {
        id: "policyGovernmentGrants",
        label: my
          ? "Penerangan dasar perakaunan bagi geran kerajaan [blok teks]"
          : "Description of accounting policy for government grants [text block]",
      },
      {
        id: "policyImpairmentNonFinancial",
        label: my
          ? "Penerangan dasar perakaunan bagi rosot nilai aset bukan kewangan [blok teks]"
          : "Description of accounting policy for impairment of non-financial assets [text block]",
      },
      {
        id: "policyIncomeTax",
        label: my
          ? "Penerangan dasar perakaunan bagi cukai pendapatan [blok teks]"
          : "Description of accounting policy for income tax [text block]",
        preview: "(i) Income tax",
      },
      {
        id: "policyIntangibleAssets",
        label: my
          ? "Penerangan dasar perakaunan bagi aset tidak ketara [blok teks]"
          : "Description of accounting policy for intangible assets [text block]",
      },
      {
        id: "policyInterestIncomeExpense",
        label: my
          ? "Penerangan dasar perakaunan bagi pendapatan dan perbelanjaan faedah [blok teks]"
          : "Description of accounting policy for interest income and expense [text block]",
      },
      {
        id: "policyInventories",
        label: my
          ? "Penerangan dasar perakaunan bagi inventori [blok teks]"
          : "Description of accounting policy for inventories [text block]",
        preview: "(a) Inventories",
      },
      {
        id: "policyInvestmentInAssociates",
        label: my
          ? "Penerangan dasar perakaunan bagi pelaburan dalam syarikat bersekutu [blok teks]"
          : "Description of accounting policy for investment in associates [text block]",
      },
      {
        id: "policyInvestmentsInSubsidiaries",
        label: my
          ? "Penerangan dasar perakaunan bagi pelaburan dalam anak syarikat [blok teks]"
          : "Description of accounting policy for investments in subsidiaries [text block]",
      },
      {
        id: "policyInvestmentProperty",
        label: my
          ? "Penerangan dasar perakaunan bagi hartanah pelaburan [blok teks]"
          : "Description of accounting policy for investment property [text block]",
      },
      {
        id: "policyInvestmentsInJointVentures",
        label: my
          ? "Penerangan dasar perakaunan bagi pelaburan dalam usaha sama [blok teks]"
          : "Description of accounting policy for investments in joint ventures [text block]",
      },
      {
        id: "policyIssueExpenses",
        label: my
          ? "Penerangan dasar perakaunan bagi perbelanjaan terbitan [blok teks]"
          : "Description of accounting policy for issue expenses [text block]",
      },
      {
        id: "policyLeases",
        label: my
          ? "Penerangan dasar perakaunan bagi pajakan [blok teks]"
          : "Description of accounting policy for leases [text block]",
      },
      {
        id: "policyNonCurrentAssetsHeldForSale",
        label: my
          ? "Penerangan dasar perakaunan bagi aset bukan semasa atau kumpulan pelupusan dikelaskan sebagai dipegang untuk jualan dan operasi dihentikan [blok teks]"
          : "Description of accounting policy for non-current assets or disposal groups classified as held for sale and discontinued operations [text block]",
      },
      {
        id: "policyOnerousContracts",
        label: my
          ? "Penerangan dasar perakaunan bagi kontrak membebankan [blok teks]"
          : "Description of accounting policy for onerous contracts [text block]",
      },
      {
        id: "policyPreferenceShareCapital",
        label: my
          ? "Penerangan dasar perakaunan bagi modal saham keutamaan [blok teks]"
          : "Description of accounting policy for preference share capital [text block]",
      },
      {
        id: "policyPpe",
        label: my
          ? "Penerangan dasar perakaunan bagi hartanah, loji dan peralatan [blok teks]"
          : "Description of accounting policy for property, plant and equipment [text block]",
        preview: "(a) Property, plant and equipment",
      },
      {
        id: "policyProvisions",
        label: my
          ? "Penerangan dasar perakaunan bagi peruntukan [blok teks]"
          : "Description of accounting policy for provisions [text block]",
        preview: "(g) Provisions",
      },
      {
        id: "policyRentalIncome",
        label: my
          ? "Penerangan dasar perakaunan bagi pendapatan sewa [blok teks]"
          : "Description of accounting policy for rental income [text block]",
      },
      {
        id: "policyRestructuring",
        label: my
          ? "Penerangan dasar perakaunan bagi penstrukturan semula [blok teks]"
          : "Description of accounting policy for restructuring [text block]",
      },
      {
        id: "policyRevenueAndOtherIncome",
        label: my
          ? "Penerangan dasar perakaunan bagi hasil dan pendapatan lain [blok teks]"
          : "Description of accounting policy for revenue and other income [text block]",
        preview: "(g) Revenue",
      },
      {
        id: "policySegmentReporting",
        label: my
          ? "Penerangan dasar perakaunan bagi pelaporan segmen [blok teks]"
          : "Description of accounting policy for segment reporting [text block]",
      },
      {
        id: "policyStatePlans",
        label: my
          ? "Penerangan dasar perakaunan bagi pelan negeri [blok teks]"
          : "Description of accounting policy for state plans [text block]",
      },
      {
        id: "policyRelatedParties",
        label: my
          ? "Penerangan dasar perakaunan bagi transaksi dengan pihak berkaitan [blok teks]"
          : "Description of accounting policy for transactions with related parties [text block]",
      },
      {
        id: "policyWarranties",
        label: my
          ? "Penerangan dasar perakaunan bagi waranti [blok teks]"
          : "Description of accounting policy for warranties [text block]",
      },
      {
        id: "policyOtherSignificant",
        label: my
          ? "Penerangan dasar perakaunan penting lain yang berkaitan dengan pemahaman penyata kewangan [blok teks]"
          : "Description of other significant accounting policies relevant to understanding of financial statements [text block]",
        preview: "(e) Liabilities and Equity",
      },
      {
        id: "policyBasisOfConsolidation",
        label: my
          ? "Penerangan dasar perakaunan bagi asas penyatuan [blok teks]"
          : "Description of accounting policy for basis of consolidation [text block]",
      },
      {
        id: "policyBasisOfPreparation",
        label: my
          ? "Penerangan dasar perakaunan bagi asas penyediaan penyata kewangan [blok teks]"
          : "Description of accounting policy for basis of preparation of financial statements [text block]",
      },
    ]
  }

  get noteOtherLabels() {
    const my = this.language.isMalay()
    return {
      edit: my ? "Sunting" : "Edit",
      done: my ? "Selesai" : "Done",
      placeholder: my ? "<p>Masukkan kandungan HTML nota...</p>" : "<p>Enter note HTML content...</p>",
    }
  }

  get otherNotesRows(): OtherNoteRowDef[] {
    const my = this.language.isMalay()
    return [
      {
        id: "noteAcquisitionDisposal",
        label: my
          ? "Pendedahan pemerolehan dan pelupusan anak syarikat [blok teks]"
          : "Disclosure of acquisition and disposal of subsidiary [text block]",
      },
      {
        id: "noteAuditorsRemuneration",
        label: my ? "Pendedahan ganjaran juruaudit [blok teks]" : "Disclosure of auditors' remuneration [text block]",
      },
      {
        id: "noteAuthorisation",
        label: my
          ? "Pendedahan kebenaran penyata kewangan [blok teks]"
          : "Disclosure of authorisation of financial statements [text block]",
        preview: "15 AUTHORISATION OF FINANCIAL STATEMENTS",
      },
      {
        id: "noteBasisOfPreparation",
        label: my
          ? "Pendedahan asas penyediaan penyata kewangan [blok teks]"
          : "Disclosure of basis of preparation of financial statements [text block]",
        preview: "2 BASIS OF PREPARATION",
      },
      {
        id: "noteBiologicalAssets",
        label: my ? "Pendedahan aset biologi [blok teks]" : "Disclosure of biological assets [text block]",
      },
      {
        id: "noteBorrowings",
        label: my ? "Pendedahan pinjaman [blok teks]" : "Disclosure of borrowings [text block]",
        preview: "8 HIRE PURCHASE CREDITORS",
      },
      {
        id: "noteCapitalAndReserves",
        label: my ? "Pendedahan modal dan rizab [blok teks]" : "Disclosure of capital and reserves [text block]",
      },
      {
        id: "noteCashAndEquivalents",
        label: my
          ? "Pendedahan tunai dan kesetaraan tunai [blok teks]"
          : "Disclosure of cash and cash equivalents [text block]",
      },
      {
        id: "noteChangesInPolicies",
        label: my
          ? "Pendedahan perubahan dasar perakaunan, anggaran & kesilapan [blok teks]"
          : "Disclosure of changes in accounting policies, accounting estimates and errors [text block]",
      },
      {
        id: "noteClaimsAndBenefits",
        label: my
          ? "Pendedahan tuntutan dan manfaat dibayar [blok teks]"
          : "Disclosure of claims and benefits paid [text block]",
      },
      { id: "noteCollateral", label: my ? "Pendedahan cagaran [blok teks]" : "Disclosure of collateral [text block]" },
      {
        id: "noteCommitments",
        label: my ? "Pendedahan komitmen [blok teks]" : "Disclosure of commitments [text block]",
      },
      {
        id: "noteContingentAssetsLiab",
        label: my
          ? "Pendedahan aset luar jangka dan liabiliti luar jangka [blok teks]"
          : "Disclosure of contingent assets and contingent liabilities [text block]",
      },
      {
        id: "noteConvertibleNotes",
        label: my ? "Pendedahan nota boleh tukar [blok teks]" : "Disclosure of convertible notes [text block]",
      },
      {
        id: "noteCostOfSales",
        label: my ? "Pendedahan kos jualan [blok teks]" : "Disclosure of cost of sales [text block]",
      },
      {
        id: "noteCreditRisk",
        label: my ? "Pendedahan risiko kredit [blok teks]" : "Disclosure of credit risk [text block]",
      },
      {
        id: "noteCurrentTax",
        label: my
          ? "Pendedahan aset cukai semasa atau liabiliti cukai semasa [blok teks]"
          : "Disclosure of current tax assets or current tax liabilities [text block]",
      },
      {
        id: "noteDeferredIncome",
        label: my ? "Pendedahan pendapatan tertunda [blok teks]" : "Disclosure of deferred income [text block]",
      },
      {
        id: "noteDeferredTax",
        label: my
          ? "Pendedahan aset/(liabiliti) cukai tertunda [blok teks]"
          : "Disclosure of deferred tax assets/(liabilities) [text block]",
      },
      {
        id: "noteDepositsFromBanks",
        label: my ? "Pendedahan deposit daripada bank [blok teks]" : "Disclosure of deposits from banks [text block]",
      },
      {
        id: "noteDepreciationAmort",
        label: my
          ? "Pendedahan belanja susut nilai dan pelunasan [blok teks]"
          : "Disclosure of depreciation and amortisation expense [text block]",
      },
      {
        id: "noteDerivatives",
        label: my
          ? "Pendedahan instrumen kewangan derivatif [blok teks]"
          : "Disclosure of derivative financial instruments [text block]",
      },
      {
        id: "noteDiscontinuedOps",
        label: my ? "Pendedahan operasi dihentikan [blok teks]" : "Disclosure of discontinued operations [text block]",
      },
      { id: "noteDividends", label: my ? "Pendedahan dividen [blok teks]" : "Disclosure of dividends [text block]" },
      {
        id: "noteEps",
        label: my
          ? "Pendedahan pendapatan/(kerugian) sesaham [blok teks]"
          : "Disclosure of earnings/loss per share [text block]",
      },
      {
        id: "noteForeignExchange",
        label: my
          ? "Pendedahan kesan perubahan kadar pertukaran asing [blok teks]"
          : "Disclosure of effect of changes in foreign exchange rates [text block]",
      },
      {
        id: "noteEmpTerminationBenefits",
        label: my
          ? "Pendedahan manfaat penamatan pekerjaan [blok teks]"
          : "Disclosure of employment termination benefits [text block]",
      },
      {
        id: "noteOperatingSegments",
        label: my
          ? "Pendedahan segmen operasi entiti [blok teks]"
          : "Disclosure of entity's operating segments [text block]",
      },
      {
        id: "noteTransitionMpers",
        label: my
          ? "Pendedahan penjelasan peralihan kepada MPERS [blok teks]"
          : "Disclosure of explanation of transition to the MPERS [text block]",
      },
      {
        id: "noteFeeCommission",
        label: my
          ? "Pendedahan pendapatan (perbelanjaan) yuran dan komisen [blok teks]"
          : "Disclosure of fee and commission income (expense) [text block]",
      },
      {
        id: "noteFinanceCosts",
        label: my ? "Pendedahan kos kewangan [blok teks]" : "Disclosure of finance costs [text block]",
      },
      {
        id: "noteFinanceIncome",
        label: my ? "Pendedahan pendapatan kewangan [blok teks]" : "Disclosure of finance income [text block]",
      },
      {
        id: "noteFinancialInstruments",
        label: my ? "Pendedahan instrumen kewangan [blok teks]" : "Disclosure of financial instruments [text block]",
        preview: "14 FINANCIAL INSTRUMENTS",
      },
      {
        id: "noteFiAmortisedCost",
        label: my
          ? "Pendedahan instrumen kewangan diukur pada kos terlunas [blok teks]"
          : "Disclosure of financial instrument measured at amortised cost [text block]",
      },
      {
        id: "noteFiFvtpl",
        label: my
          ? "Pendedahan instrumen kewangan pada nilai saksama melalui untung atau rugi [blok teks]"
          : "Disclosure of financial instruments at fair value through profit or loss [text block]",
      },
      {
        id: "noteFirstTimeAdoption",
        label: my
          ? "Pendedahan penerimaan pakai kali pertama [blok teks]"
          : "Disclosure of first-time adoption [text block]",
      },
      {
        id: "noteForeignCurrency",
        label: my ? "Pendedahan mata wang asing [blok teks]" : "Disclosure of foreign currency [text block]",
      },
      {
        id: "noteGeneralInfo",
        label: my
          ? "Pendedahan maklumat am mengenai penyata kewangan [blok teks]"
          : "Disclosure of general information about financial statements [text block]",
        preview: "1 GENERAL INFORMATION",
      },
      {
        id: "noteGoingConcern",
        label: my ? "Pendedahan usaha berterusan [blok teks]" : "Disclosure of going concern [text block]",
      },
      {
        id: "noteGovernmentGrants",
        label: my ? "Pendedahan geran kerajaan [blok teks]" : "Disclosure of government grants [text block]",
      },
      {
        id: "noteHedgingActivities",
        label: my ? "Pendedahan aktiviti lindung nilai [blok teks]" : "Disclosure of hedging activities [text block]",
      },
      {
        id: "noteImpairmentOfAssets",
        label: my ? "Pendedahan rosot nilai aset [blok teks]" : "Disclosure of impairment of assets [text block]",
      },
      {
        id: "noteIncomeTaxExpense",
        label: my
          ? "Pendedahan perbelanjaan cukai pendapatan [blok teks]"
          : "Disclosure of income tax expense [text block]",
        preview: "13 INCOME TAX EXPENSE",
      },
      {
        id: "noteIntangibleAssets",
        label: my ? "Pendedahan aset tidak ketara [blok teks]" : "Disclosure of intangible assets [text block]",
      },
      {
        id: "noteInterestExpense",
        label: my ? "Pendedahan perbelanjaan faedah [blok teks]" : "Disclosure of interest expense [text block]",
      },
      {
        id: "noteInterestAssocJv",
        label: my
          ? "Pendedahan kepentingan dalam syarikat bersekutu, usaha sama atau operasi dikawal bersama [blok teks]"
          : "Disclosure of interest in associates, joint ventures or jointly controlled operation [text block]",
      },
      {
        id: "noteInterestIncome",
        label: my ? "Pendedahan pendapatan faedah [blok teks]" : "Disclosure of interest income [text block]",
      },
      {
        id: "noteInventories",
        label: my ? "Pendedahan inventori [blok teks]" : "Disclosure of inventories [text block]",
        preview: "5 INVENTORIES",
      },
      {
        id: "noteInvJce",
        label: my
          ? "Pendedahan pelaburan dalam entiti dikawal bersama [blok teks]"
          : "Disclosure of investment in jointly controlled entities [text block]",
      },
      {
        id: "noteInvSubsidiaries",
        label: my
          ? "Pendedahan pelaburan dalam anak syarikat [blok teks]"
          : "Disclosure of investment in subsidiaries [text block]",
      },
      {
        id: "noteInvestmentProperty",
        label: my ? "Pendedahan hartanah pelaburan [blok teks]" : "Disclosure of investment property [text block]",
      },
      {
        id: "noteInvAssociates",
        label: my
          ? "Pendedahan pelaburan dalam syarikat bersekutu [blok teks]"
          : "Disclosure of investment in associates [text block]",
      },
      { id: "noteLeases", label: my ? "Pendedahan pajakan [blok teks]" : "Disclosure of leases [text block]" },
      {
        id: "noteLiquidityRisk",
        label: my ? "Pendedahan risiko kecairan [blok teks]" : "Disclosure of liquidity risk [text block]",
      },
      {
        id: "noteLoansAdvancesBanks",
        label: my
          ? "Pendedahan pinjaman dan pendahuluan kepada bank [blok teks]"
          : "Disclosure of loans and advances to banks [text block]",
      },
      {
        id: "noteMarketRisk",
        label: my ? "Pendedahan risiko pasaran [blok teks]" : "Disclosure of market risk [text block]",
      },
      {
        id: "noteNonAdjustingEvents",
        label: my
          ? "Pendedahan peristiwa bukan pelarasan selepas akhir tempoh pelaporan [blok teks]"
          : "Disclosure of non-adjusting events after the end of reporting period [text block]",
      },
      {
        id: "noteNci",
        label: my
          ? "Pendedahan kepentingan bukan kawalan [blok teks]"
          : "Disclosure of non-controlling interests [text block]",
      },
      {
        id: "noteNcaHeldForSale",
        label: my
          ? "Pendedahan aset bukan semasa atau kumpulan pelupusan dikelaskan sebagai dipegang untuk jualan [blok teks]"
          : "Disclosure of non-current assets or disposal groups classified as held for sale [text block]",
      },
      {
        id: "noteOci",
        label: my
          ? "Pendedahan pendapatan komprehensif lain [blok teks]"
          : "Disclosure of other comprehensive income [text block]",
      },
      {
        id: "noteOtherCurrentAssets",
        label: my ? "Pendedahan aset semasa lain [blok teks]" : "Disclosure of other current assets [text block]",
      },
      {
        id: "noteOtherCurrentLiab",
        label: my
          ? "Pendedahan liabiliti semasa lain [blok teks]"
          : "Disclosure of other current liabilities [text block]",
      },
      {
        id: "noteOtherIncome",
        label: my ? "Pendedahan pendapatan lain [blok teks]" : "Disclosure of other income [text block]",
      },
      {
        id: "noteOtherInvestments",
        label: my ? "Pendedahan pelaburan lain [blok teks]" : "Disclosure of other investments [text block]",
      },
      {
        id: "noteOtherLtEmpBenefits",
        label: my
          ? "Pendedahan manfaat pekerjaan jangka panjang lain [blok teks]"
          : "Disclosure of other long-term employment benefits [text block]",
      },
      {
        id: "noteOtherNonCurrentAssets",
        label: my
          ? "Pendedahan aset bukan semasa lain [blok teks]"
          : "Disclosure of other non-current assets [text block]",
      },
      {
        id: "noteOtherNonCurrentLiab",
        label: my
          ? "Pendedahan liabiliti bukan semasa lain [blok teks]"
          : "Disclosure of other non-current liabilities [text block]",
      },
      {
        id: "noteOtherNotesToAccounts",
        label: my
          ? "Pendedahan nota lain kepada akaun [blok teks]"
          : "Disclosure of other notes to accounts [text block]",
      },
      {
        id: "noteOtherOperatingExpense",
        label: my
          ? "Pendedahan perbelanjaan operasi lain [blok teks]"
          : "Disclosure of other operating expense [text block]",
      },
      {
        id: "noteOtherReserves",
        label: my ? "Pendedahan rizab lain [blok teks]" : "Disclosure of other reserves [text block]",
      },
      {
        id: "notePerpetualSukuk",
        label: my ? "Pendedahan sukuk kekal [blok teks]" : "Disclosure of perpetual sukuk [text block]",
      },
      {
        id: "notePostEmploymentBenefit",
        label: my
          ? "Pendedahan obligasi manfaat pasca pekerjaan [blok teks]"
          : "Disclosure of post employment benefit obligation [text block]",
      },
      {
        id: "noteProfitOrLossForYear",
        label: my
          ? "Pendedahan untung atau rugi bagi tahun tersebut [blok teks]"
          : "Disclosure of profit or loss for the year [text block]",
        preview: "12 PROFIT/(LOSS) BEFORE TAX",
      },
      {
        id: "notePpe",
        label: my
          ? "Pendedahan hartanah, loji dan peralatan [blok teks]"
          : "Disclosure of property, plant and equipment [text block]",
        preview: "4 PROPERTY, PLANT AND EQUIPMENT",
      },
      {
        id: "noteProvisions",
        label: my ? "Pendedahan peruntukan [blok teks]" : "Disclosure of provisions [text block]",
      },
      {
        id: "noteRedeemablePrefShares",
        label: my
          ? "Pendedahan saham keutamaan boleh tebus [blok teks]"
          : "Disclosure of redeemable preference shares [text block]",
      },
      {
        id: "noteRevenue",
        label: my ? "Pendedahan hasil [blok teks]" : "Disclosure of revenue [text block]",
        preview: "11 REVENUE",
      },
      {
        id: "noteServiceConcession",
        label: my
          ? "Pendedahan pengaturan konsesi perkhidmatan [blok teks]"
          : "Disclosure of service concession arrangements [text block]",
      },
      {
        id: "noteShareCapital",
        label: my ? "Pendedahan modal saham [blok teks]" : "Disclosure of share capital [text block]",
        preview: "7 SHARE CAPITAL",
      },
      {
        id: "noteShareBasedPayment",
        label: my
          ? "Pendedahan pengaturan bayaran berasaskan saham [blok teks]"
          : "Disclosure of share-based payment arrangements [text block]",
      },
      {
        id: "noteSubsequentEvent",
        label: my ? "Pendedahan peristiwa susulan [blok teks]" : "Disclosure of subsequent event [text block]",
      },
      {
        id: "noteTradeAndOtherPayables",
        label: my
          ? "Pendedahan pemiutang dagangan dan lain-lain [blok teks]"
          : "Disclosure of trade and other payables [text block]",
        preview: "9 PAYABLES",
      },
      {
        id: "noteTradeAndOtherReceivables",
        label: my
          ? "Pendedahan penghutang dagangan dan lain-lain [blok teks]"
          : "Disclosure of trade and other receivables [text block]",
        preview: "6 RECEIVABLES",
      },
    ]
  }

  get noteIssuedCapitalLabels() {
    const my = this.language.isMalay()
    return {
      textBlock: my ? "Pendedahan modal diterbitkan [blok teks]" : "Disclosure of issued capital [text block]",
      heading: my ? "Modal Diterbitkan" : "Issued Capital",
      period: my ? "Tempoh" : "Period",
      components: my ? "Komponen" : "Components",
      showAllCols: this.showAllIssuedCapitalColumns.value
        ? my
          ? "Sembunyikan Lajur Kosong"
          : "Hide Empty Columns"
        : my
          ? "Tunjukkan Semua Lajur"
          : "Show All Columns",
      edit: my ? "Sunting" : "Edit",
      done: my ? "Selesai" : "Done",
      placeholder: my
        ? "<p>Masukkan kandungan HTML nota modal diterbitkan...</p>"
        : "<p>Enter issued capital HTML content...</p>",
    }
  }

  get issuedCapitalColumns(): IssuedCapitalColumnDef[] {
    const my = this.language.isMalay()
    const cols: IssuedCapitalColumnDef[] = [
      { id: "ordinary", label: my ? "Saham biasa [ahli]" : "Ordinary shares [member]", defaultVisible: true },
      { id: "preference", label: my ? "Saham keutamaan [ahli]" : "Preference shares [member]", defaultVisible: false },
      { id: "total", label: my ? "Jumlah" : "Total", defaultVisible: true },
    ]
    return this.showAllIssuedCapitalColumns.value ? cols : cols.filter((c) => c.defaultVisible)
  }

  get issuedCapitalRows(): IssuedCapitalRowDef[] {
    const my = this.language.isMalay()
    return [
      { id: "ic_sec_root", label: my ? "Modal diterbitkan" : "Issued capital", type: "section" },

      // 1. Shares issued and fully paid
      {
        id: "ic_sec_fp",
        label: my ? "Saham diterbitkan dan dibayar penuh" : "Shares issued and fully paid",
        type: "subsection",
        level: 1,
      },
      {
        id: "ic_fp_num_sub",
        label: my ? "Bilangan saham diterbitkan dan dibayar penuh" : "Number of shares issued and fully paid",
        type: "subsection",
        level: 2,
      },
      {
        id: "ic_fp_num",
        label: my ? "Bilangan saham diterbitkan dan dibayar penuh" : "Number of shares issued and fully paid",
        type: "item",
        level: 2,
        source: "issuedShares",
      },
      {
        id: "ic_fp_num_other",
        label: my
          ? "Perubahan lain dalam bilangan saham diterbitkan dan dibayar penuh"
          : "Other changes in number of shares issued and fully paid",
        type: "item",
        level: 2,
      },

      {
        id: "ic_fp_amt_sub",
        label: my ? "Amaun saham diterbitkan dan dibayar penuh" : "Amount of shares issued and fully paid",
        type: "subsection",
        level: 2,
      },
      {
        id: "ic_fp_amt_open",
        label: my ? "Baki pada awal tempoh (pembukaan)" : "Balance at the beginning of period (opening)",
        type: "item",
        level: 2,
        source: "openingAmount",
      },
      {
        id: "ic_fp_amt_esos",
        label: my ? "Amaun saham diterbitkan untuk tunai di bawah ESOS" : "Amount of shares issued for cash under ESOS",
        type: "item",
        level: 2,
      },
      {
        id: "ic_fp_amt_pp",
        label: my
          ? "Amaun saham diterbitkan untuk tunai di bawah penempatan persendirian"
          : "Amount of shares issued for cash under private placement",
        type: "item",
        level: 2,
      },
      {
        id: "ic_fp_amt_iculs_sur",
        label: my
          ? "Amaun saham terhasil daripada penukaran ICULS secara pilihan serahan"
          : "Amount of shares arising from conversion of ICULS by surrender option",
        type: "item",
        level: 2,
      },
      {
        id: "ic_fp_amt_iculs_man",
        label: my
          ? "Amaun saham terhasil daripada penukaran ICULS secara wajib"
          : "Amount of shares arising from conversion of ICULS by mandatory conversion",
        type: "item",
        level: 2,
      },
      {
        id: "ic_fp_amt_issued",
        label: my
          ? "Jumlah amaun saham diterbitkan semasa tahun kewangan"
          : "Total amount of shares issued during financial year",
        type: "item",
        level: 2,
        source: "issuedAmount",
      },
      {
        id: "ic_fp_amt_other",
        label: my
          ? "Perubahan lain dalam amaun saham diterbitkan dan dibayar penuh"
          : "Other changes in amount of shares issued and fully paid",
        type: "item",
        level: 2,
      },
      {
        id: "ic_fp_amt_close",
        label: my ? "Baki pada akhir tempoh (penutup)" : "Balance at the end of period (closing)",
        type: "subtotal",
        level: 2,
        source: "closingAmount",
      },

      // 2. Shares issued but not fully paid
      {
        id: "ic_sec_nfp",
        label: my ? "Saham diterbitkan tetapi belum dibayar penuh" : "Shares issued but not fully paid",
        type: "subsection",
        level: 1,
      },
      {
        id: "ic_nfp_num_sub",
        label: my
          ? "Bilangan saham diterbitkan tetapi belum dibayar penuh"
          : "Number of shares issued but not fully paid",
        type: "subsection",
        level: 2,
      },
      {
        id: "ic_nfp_num",
        label: my
          ? "Bilangan saham diterbitkan tetapi belum dibayar penuh"
          : "Number of shares issued but not fully paid",
        type: "item",
        level: 2,
      },
      {
        id: "ic_nfp_num_other",
        label: my
          ? "Perubahan lain dalam bilangan saham diterbitkan tetapi belum dibayar penuh"
          : "Other changes in number of shares issued but not fully paid",
        type: "item",
        level: 2,
      },

      {
        id: "ic_nfp_amt_sub",
        label: my ? "Amaun saham diterbitkan tetapi belum dibayar penuh" : "Amount of shares issued but not fully paid",
        type: "subsection",
        level: 2,
      },
      {
        id: "ic_nfp_amt",
        label: my ? "Amaun saham diterbitkan tetapi belum dibayar penuh" : "Amount of shares issued but not fully paid",
        type: "item",
        level: 2,
      },
      {
        id: "ic_nfp_amt_other",
        label: my
          ? "Perubahan lain dalam amaun saham diterbitkan tetapi belum dibayar penuh"
          : "Other changes in amount of shares issued but not fully paid",
        type: "item",
        level: 2,
      },

      // 3. Shares outstanding
      { id: "ic_sec_out", label: my ? "Saham belum tebus" : "Shares outstanding", type: "subsection", level: 1 },
      {
        id: "ic_out_num_sub",
        label: my ? "Bilangan saham belum tebus" : "Number of shares outstanding",
        type: "subsection",
        level: 2,
      },
      {
        id: "ic_out_num_open",
        label: my
          ? "Bilangan saham belum tebus pada awal tempoh (pembukaan)"
          : "Number of shares outstanding at beginning of period (opening)",
        type: "item",
        level: 2,
      },
      {
        id: "ic_out_num_issued",
        label: my
          ? "Bilangan saham belum tebus diterbitkan semasa tahun kewangan"
          : "Number of outstanding shares issued during financial year",
        type: "item",
        level: 2,
      },
      {
        id: "ic_out_num_other",
        label: my ? "Perubahan lain dalam bilangan saham belum tebus" : "Other changes in number of shares outstanding",
        type: "item",
        level: 2,
      },
      {
        id: "ic_out_num_close",
        label: my
          ? "Bilangan saham belum tebus pada akhir tempoh (penutup)"
          : "Number of shares outstanding at end of period (closing)",
        type: "subtotal",
        level: 2,
      },

      {
        id: "ic_out_amt_sub",
        label: my ? "Amaun saham belum tebus" : "Amount of shares outstanding",
        type: "subsection",
        level: 2,
      },
      {
        id: "ic_out_amt_open",
        label: my
          ? "Amaun saham belum tebus pada awal tempoh (pembukaan)"
          : "Amount of shares outstanding at beginning of period (opening)",
        type: "item",
        level: 2,
      },
      {
        id: "ic_out_amt_issued",
        label: my
          ? "Amaun saham belum tebus diterbitkan semasa tempoh"
          : "Amount of outstanding shares issued during period",
        type: "item",
        level: 2,
      },
      {
        id: "ic_out_amt_other",
        label: my ? "Perubahan lain dalam amaun saham belum tebus" : "Other changes in amount of shares outstanding",
        type: "item",
        level: 2,
      },
      {
        id: "ic_out_amt_close",
        label: my
          ? "Amaun saham belum tebus pada akhir tempoh (penutup)"
          : "Amount of shares outstanding at end of period (closing)",
        type: "subtotal",
        level: 2,
      },
    ]
  }

  get noteRelatedPartyLabels() {
    const my = this.language.isMalay()
    return {
      textBlock: my
        ? "Pendedahan transaksi antara pihak berkaitan [blok teks]"
        : "Disclosure of transactions between related parties [text block]",
      heading: my
        ? "Pendedahan transaksi antara pihak berkaitan"
        : "Disclosure of transactions between related parties",
      period: my ? "Tempoh" : "Period",
      components: my ? "Komponen" : "Components",
      showAllCols: this.showAllRelatedPartyColumns.value
        ? my
          ? "Sembunyikan Lajur Kosong"
          : "Hide Empty Columns"
        : my
          ? "Tunjukkan Semua Lajur"
          : "Show All Columns",
      edit: my ? "Sunting" : "Edit",
      done: my ? "Selesai" : "Done",
      placeholder: my
        ? "<p>Masukkan kandungan HTML nota pihak berkaitan...</p>"
        : "<p>Enter related party disclosure HTML content...</p>",
    }
  }

  get relatedPartyColumns(): RelatedPartyColumnDef[] {
    const my = this.language.isMalay()
    const cols: RelatedPartyColumnDef[] = [
      {
        id: "kmp",
        label: my
          ? "Kakitangan pengurusan utama entiti atau induk [ahli]"
          : "Key management personnel of entity or parent [member]",
        defaultVisible: true,
      },
      { id: "subsidiaries", label: my ? "Anak syarikat [ahli]" : "Subsidiaries [member]", defaultVisible: false },
      { id: "associates", label: my ? "Syarikat bersekutu [ahli]" : "Associates [member]", defaultVisible: false },
      { id: "total", label: my ? "Jumlah" : "Total", defaultVisible: true },
    ]
    return this.showAllRelatedPartyColumns.value ? cols : cols.filter((c) => c.defaultVisible)
  }

  get relatedPartyRows(): RelatedPartyRowDef[] {
    const my = this.language.isMalay()
    return [
      // --- Related party transactions [abstract] ---
      { id: "rp_sec_tx", label: my ? "Transaksi pihak berkaitan" : "Related party transactions", type: "section" },
      { id: "rp_contrib_fund", label: my ? "Sumbangan kepada dana" : "Contribution to fund", type: "item" },
      { id: "rp_disposal_sub", label: my ? "Pelupusan anak syarikat" : "Disposal of subsidiaries", type: "item" },
      { id: "rp_dividend_inc", label: my ? "Pendapatan dividen" : "Dividend income", type: "item" },
      { id: "rp_interest_inc", label: my ? "Pendapatan faedah" : "Interest income", type: "item" },
      {
        id: "rp_issue_bonds",
        label: my ? "Terbitan saham bagi bon boleh tukar" : "Issue of shares for exchangeable bonds",
        type: "item",
      },
      {
        id: "rp_kmp_comp",
        label: my ? "Pampasan kakitangan pengurusan utama" : "Key management personnel compensation",
        type: "item",
        defaultAmount: 180000,
      },
      {
        id: "rp_kmp_fee",
        label: my ? "Yuran perkhidmatan kakitangan pengurusan utama" : "Key management personnel services fee",
        type: "item",
      },
      { id: "rp_mgmt_fee", label: my ? "Yuran pengurusan" : "Management fees", type: "item" },
      { id: "rp_other_exp", label: my ? "Perbelanjaan lain" : "Other expenses", type: "item" },
      {
        id: "rp_other_kmp",
        label: my ? "Kakitangan pengurusan utama lain" : "Other key management personnel",
        type: "item",
      },
      { id: "rp_other_rev", label: my ? "Hasil lain" : "Other revenue", type: "item" },
      {
        id: "rp_edu_training",
        label: my
          ? "Penyediaan perkhidmatan pendidikan dan latihan kakitangan"
          : "Provision of education and staff training services",
        type: "item",
      },
      {
        id: "rp_leasing_hp",
        label: my ? "Penyediaan kemudahan pajakan dan sewa beli" : "Provision of leasing and hire purchase facilities",
        type: "item",
      },
      { id: "rp_purchase_goods", label: my ? "Pembelian barang" : "Purchases of goods", type: "item" },
      {
        id: "rp_purchase_ppe",
        label: my ? "Pembelian hartanah dan aset lain" : "Purchases of property and other assets",
        type: "item",
      },
      { id: "rp_rental_exp", label: my ? "Belanja sewa" : "Rental expense", type: "item" },
      { id: "rp_rental_inc", label: my ? "Pendapatan sewa" : "Rental income", type: "item" },
      {
        id: "rp_rev_services",
        label: my ? "Hasil daripada pemberian perkhidmatan" : "Revenue from rendering of services",
        type: "item",
      },
      { id: "rp_rev_goods", label: my ? "Hasil daripada jualan barang" : "Revenue from sale of goods", type: "item" },
      { id: "rp_royalty_exp", label: my ? "Belanja royalti" : "Royalty expense", type: "item" },
      { id: "rp_royalty_inc", label: my ? "Pendapatan royalti" : "Royalty income", type: "item" },
      {
        id: "rp_sales_ppe",
        label: my ? "Jualan hartanah dan aset lain" : "Sales of property and other assets",
        type: "item",
      },
      { id: "rp_services_recv", label: my ? "Perkhidmatan diterima" : "Services received", type: "item" },
      { id: "rp_share_opt", label: my ? "Opsyen saham dicaj semula" : "Share options recharged", type: "item" },
      {
        id: "rp_sbp",
        label: my ? "Transaksi bayaran berasaskan saham" : "Share-based payment transactions",
        type: "item",
      },
      {
        id: "rp_supp_bonus",
        label: my ? "Bayaran tambahan dan bonus tandatangan" : "Supplemental payments and signature bonus",
        type: "item",
      },
      {
        id: "rp_shareholders_gov",
        label: my ? "Transaksi dengan pemegang saham dan kerajaan" : "Transactions with shareholders and governments",
        type: "item",
      },
      {
        id: "rp_other_tx",
        label: my ? "Transaksi pihak berkaitan lain" : "Other related parties transactions",
        type: "item",
      },

      // --- Outstanding balances for related party transactions [abstract] ---
      {
        id: "rp_sec_balances",
        label: my
          ? "Baki belum jelas bagi transaksi pihak berkaitan"
          : "Outstanding balances for related party transactions",
        type: "section",
      },
      {
        id: "rp_bal_payable",
        label: my ? "Amaun belum bayar" : "Amounts payable",
        type: "item",
        defaultAmount: 345884,
      },
      { id: "rp_bal_receivable", label: my ? "Amaun belum terima" : "Amounts receivable", type: "item" },
      { id: "rp_bal_other", label: my ? "Baki belum jelas lain" : "Other outstanding balances", type: "item" },
    ]
  }

  getIssuedCapitalCellValue(row: IssuedCapitalRowDef, colId: string): number {
    if (!this.mappedData.value || !row.source) return 0
    if (colId === "preference") return 0

    const cur = this.mappedData.value.current
    const prev = this.mappedData.value.prior

    if (row.source === "issuedShares") return cur.balanceSheet.issuedCapital
    if (row.source === "openingAmount") return prev.balanceSheet.issuedCapital
    if (row.source === "issuedAmount") return cur.sharesIssuedDuringPeriodAmount || 0
    if (row.source === "closingAmount") return cur.balanceSheet.issuedCapital
    return 0
  }

  get canAddMsicCode(): boolean {
    const list = this.mappedData.value?.dei.businessActivities
    return !!list && list.length < 3
  }

  get numberOfDirectorsSigning(): number {
    return this.mappedData.value?.directors?.length === 2 ? 2 : 1
  }

  get directorsReportOptions() {
    return {
      dividendStatus: ["Mentioned but not recommended", "Declared and paid", "Recommended", "Not applicable"],
      yesNoNa: ["Yes", "No", "Not applicable"],
      idTypes: ["MyKad", "Passport"],
      directorCounts: [1, 2],
    }
  }

  get directorsReportData(): DirectorsReportDisclosures {
    if (!this.mappedData.value) {
      return {
        dividendStatus: "Not applicable",
        contingentLiabilityWithin12Months: "No",
        materialUnusualItemsOccurred: "No",
        directorsOtherBenefitsByContract: "No",
        dateOfSigning: "",
      }
    }
    if (!this.mappedData.value.directorsReport) {
      this.mappedData.value.directorsReport = {
        dividendStatus: "Not applicable",
        contingentLiabilityWithin12Months: "No",
        materialUnusualItemsOccurred: "No",
        directorsOtherBenefitsByContract: "No",
        dateOfSigning: this.mappedData.value.dei.dates.boardApproval || "",
      }
    }
    return this.mappedData.value.directorsReport
  }

  get availableDirectorNames(): string[] {
    return (this.directors.value || [])
      .map((d) => d?.name)
      .filter((name): name is string => Boolean(name && name.trim()))
  }

  get validationIssues(): ValidationIssue[] {
    const issues: ValidationIssue[] = []
    const d = this.mappedData.value
    if (!d) return issues

    const my = this.language.isMalay()
    const num = (v?: number | null): number => Number(v ?? 0)
    const add = (
      id: string,
      tabId: XbrlTabId,
      field: string,
      message: string,
      severity: "error" | "warning" = "error"
    ) => {
      issues.push({ id, tabId, field, message, severity })
    }

    // 1. Filing Information / DEI
    if (!d.dei.newRegNo?.trim()) {
      add(
        "dei_reg_no",
        "filing_info",
        "newRegNo",
        my ? "No. Pendaftaran SSM (12 digit) diperlukan." : "SSM New Registration Number (12 digits) is required."
      )
    }
    if (!d.dei.entityName?.trim()) {
      add(
        "dei_entity_name",
        "filing_info",
        "entityName",
        my ? "Nama entiti diperlukan." : "Reporting entity name is required."
      )
    }
    if (!d.dei.dates.currentStart || !d.dei.dates.currentEnd) {
      add(
        "dei_curr_dates",
        "filing_info",
        "currentDates",
        my
          ? "Tarikh mula dan tamat tahun kewangan semasa diperlukan."
          : "Current financial year start and end dates are required."
      )
    }
    if (!d.dei.dates.priorStart || !d.dei.dates.priorEnd) {
      add(
        "dei_prior_dates",
        "filing_info",
        "priorDates",
        my
          ? "Tarikh mula dan tamat tahun kewangan terdahulu diperlukan."
          : "Previous financial year start and end dates are required."
      )
    }

    // 2. Directors Report
    const firstDir = d.directors?.[0]
    if (!firstDir?.name?.trim()) {
      add(
        "dir_1_name",
        "directors_report",
        "director0Name",
        my ? "Nama pengarah pertama diperlukan." : "First signing director name is required."
      )
    }
    if (!firstDir?.idNumber?.trim()) {
      add(
        "dir_1_id",
        "directors_report",
        "director0Id",
        my
          ? "No. MyKad/Pasport pengarah pertama diperlukan."
          : "First signing director MyKad/Passport number is required."
      )
    }

    // 3. Auditors Report
    if (d.dei.auditStatus === "Audited") {
      if (!d.auditor.auditorName?.trim()) {
        add(
          "aud_name",
          "auditors_report",
          "auditorName",
          my ? "Nama juruaudit diperlukan." : "Auditor name is required for audited statements."
        )
      }
      if (!d.auditor.licenseNumber?.trim()) {
        add(
          "aud_license",
          "auditors_report",
          "licenseNumber",
          my ? "No. lesen juruaudit diperlukan." : "Auditor license number is required."
        )
      }
      if (!d.auditor.firmRegNumber?.trim()) {
        add(
          "aud_firm_reg",
          "auditors_report",
          "firmRegNumber",
          my ? "No. pendaftaran firma audit diperlukan." : "Audit firm registration number (e.g. AF1300) is required."
        )
      }
    }

    // 4. SOFP CuNonCu (Balance Sheet Equations)
    const checkBalanceSheet = (
      label: string,
      bs: MbrsFinancialData["current"]["balanceSheet"],
      prefix: "curr" | "prior"
    ) => {
      if (Math.abs(num(bs.assets) - (num(bs.nonCurrentAssets) + num(bs.currentAssets))) > 0.01) {
        add(
          `${prefix}_bs_assets_sum`,
          "sofp",
          "assets",
          `${label}: Total Assets (${num(bs.assets).toLocaleString()}) ≠ Non-current (${num(bs.nonCurrentAssets).toLocaleString()}) + Current (${num(bs.currentAssets).toLocaleString()}).`
        )
      }

      const eqTotal = num(bs.totalEquity ?? num(bs.equityAttributableToOwners) + num(bs.nonControllingInterests))
      if (Math.abs(num(bs.liabilities) - (num(bs.nonCurrentLiabilities) + num(bs.currentLiabilities))) > 0.01) {
        add(
          `${prefix}_bs_liab_sum`,
          "sofp",
          "liabilities",
          `${label}: Total Liabilities (${num(bs.liabilities).toLocaleString()}) ≠ Non-current (${num(bs.nonCurrentLiabilities).toLocaleString()}) + Current (${num(bs.currentLiabilities).toLocaleString()}).`
        )
      }

      if (Math.abs(num(bs.equityAndLiabilities) - (eqTotal + num(bs.liabilities))) > 0.01) {
        add(
          `${prefix}_bs_eq_liab`,
          "sofp",
          "equityAndLiabilities",
          `${label}: Equity & Liabilities (${num(bs.equityAndLiabilities).toLocaleString()}) ≠ Total Equity (${eqTotal.toLocaleString()}) + Liabilities (${num(bs.liabilities).toLocaleString()}).`
        )
      }

      if (Math.abs(num(bs.assets) - num(bs.equityAndLiabilities)) > 0.01) {
        add(
          `${prefix}_bs_imbalance`,
          "sofp",
          "equityAndLiabilities",
          `${label}: Total Assets (${num(bs.assets).toLocaleString()}) ≠ Equity & Liabilities (${num(bs.equityAndLiabilities).toLocaleString()}).`
        )
      }
    }

    checkBalanceSheet(my ? "Tahun Semasa" : "Current Year", d.current.balanceSheet, "curr")
    checkBalanceSheet(my ? "Tahun Terdahulu" : "Prior Year", d.prior.balanceSheet, "prior")

    // 5. SOPL Function + Cross-Statement Cascades (CI, Cash Flow, SOCIE)
    const checkSopl = (
      label: string,
      is: MbrsFinancialData["current"]["incomeStatement"],
      bs: MbrsFinancialData["current"]["balanceSheet"],
      prefix: "curr" | "prior"
    ) => {
      const expectedGp = num(is.revenue) - num(is.costOfSales)
      if (Math.abs(num(is.grossProfit) - expectedGp) > 0.01) {
        add(
          `${prefix}_sopl_gp`,
          "sopl",
          "grossProfit",
          `${label}: Gross Profit (${num(is.grossProfit).toLocaleString()}) ≠ Revenue (${num(is.revenue).toLocaleString()}) - Cost of Sales (${num(is.costOfSales).toLocaleString()}).`
        )
      }

      const expectedOp =
        num(is.grossProfit) +
        num(is.otherIncome) -
        num(is.sellingAndDistributionExpenses) -
        num(is.administrativeExpense) -
        num(is.researchAndDevelopmentExpense) -
        num(is.otherExpenses)
      if (Math.abs(num(is.profitLossFromOperatingActivities) - expectedOp) > 0.01) {
        add(
          `${prefix}_sopl_op`,
          "sopl",
          "profitLossFromOperatingActivities",
          `${label}: Operating Profit (${num(is.profitLossFromOperatingActivities).toLocaleString()}) ≠ expected (${expectedOp.toLocaleString()}).`
        )
      }

      const expectedPbt =
        num(is.profitLossFromOperatingActivities) +
        num(is.financeIncome) -
        num(is.financeCosts) +
        num(is.shareOfProfitOfAssociatesAndJointVentures)
      if (Math.abs(num(is.profitLossBeforeTax) - expectedPbt) > 0.01) {
        add(
          `${prefix}_sopl_pbt`,
          "sopl",
          "profitLossBeforeTax",
          `${label}: Profit Before Tax (${num(is.profitLossBeforeTax).toLocaleString()}) ≠ expected (${expectedPbt.toLocaleString()}).`
        )
      }

      const expectedCont = num(is.profitLossBeforeTax) - num(is.incomeTaxExpense) - num(is.contributionToZakat)
      if (Math.abs(num(is.profitLossFromContinuingOperations) - expectedCont) > 0.01) {
        add(
          `${prefix}_sopl_cont`,
          "sopl",
          "profitLossFromContinuingOperations",
          `${label}: Profit from continuing operations (${num(is.profitLossFromContinuingOperations).toLocaleString()}) ≠ expected (${expectedCont.toLocaleString()}).`
        )
      }

      // Profit (loss) vs Attribution check (catches the red `!` from your screenshot!)
      const plVal = num(is.profitLoss ?? is.profitLossFromContinuingOperations)
      const expectedPl = num(is.profitLossFromContinuingOperations) + num(is.profitLossFromDiscontinuedOperations)
      if (Math.abs(plVal - expectedPl) > 0.01) {
        add(
          `${prefix}_sopl_pl`,
          "sopl",
          "profitLoss",
          `${label}: Profit (loss) (${plVal.toLocaleString()}) ≠ Continuing (${num(is.profitLossFromContinuingOperations).toLocaleString()}) + Discontinued (${num(is.profitLossFromDiscontinuedOperations).toLocaleString()}).`
        )
      }

      const totalAttr =
        num(is.profitLossAttributableToOwnersOfParent) +
        num(is.profitLossAttributableToEquityOtherComponents) +
        num(is.profitLossAttributableToNonControllingInterests)
      if (
        (is.profitLossAttributableToOwnersOfParent !== undefined ||
          is.profitLossAttributableToNonControllingInterests !== undefined) &&
        Math.abs(plVal - totalAttr) > 0.01
      ) {
        add(
          `${prefix}_sopl_attr`,
          "sopl",
          "totalProfitLoss",
          `${label}: Profit (loss) (${plVal.toLocaleString()}) ≠ Total Profit (Loss) attributable (${totalAttr.toLocaleString()}).`
        )
        // Cascade markers to dependent tabs just like MBRS Preparation Tool
        add(
          `${prefix}_ci_cascade`,
          "ci",
          "ci_profit_loss",
          `${label}: Profit (loss) in CI does not tally with SOPL attributable total.`,
          "error"
        )
        add(
          `${prefix}_cf_cascade`,
          "cash_flow",
          "cf_pbt_cont",
          `${label}: Verify Profit before tax against SOPL.`,
          "warning"
        )
        add(
          `${prefix}_socie_cascade`,
          "socie",
          "eq_pl",
          `${label}: Profit (loss) in SOCIE does not tally with SOPL.`,
          "error"
        )
      }

      // 6. Cross-check: SOCIE Closing Equity vs SOFP Total Equity
      const eqClosing = num(bs.issuedCapital) + num(bs.retainedEarnings)
      if (prefix === "curr" && Math.abs(eqClosing - num(bs.equityAttributableToOwners)) > 0.01) {
        add(
          "curr_socie_sofp",
          "socie",
          "eq_closing",
          `${label}: SOCIE closing equity (${eqClosing.toLocaleString()}) ≠ SOFP Equity attributable to owners (${num(bs.equityAttributableToOwners).toLocaleString()}).`,
          "warning"
        )
      }
    }

    checkSopl(my ? "Tahun Semasa" : "Current Year", d.current.incomeStatement, d.current.balanceSheet, "curr")
    checkSopl(my ? "Tahun Terdahulu" : "Prior Year", d.prior.incomeStatement, d.prior.balanceSheet, "prior")

    return issues
  }

  get hasBlockingErrors(): boolean {
    return this.validationIssues.some((i) => i.severity === "error")
  }

  getTabErrorCount(tabId: XbrlTabId): number {
    return this.validationIssues.filter((i) => i.tabId === tabId && i.severity === "error").length
  }

  getTabWarningCount(tabId: XbrlTabId): number {
    return this.validationIssues.filter((i) => i.tabId === tabId && i.severity === "warning").length
  }

  hasFieldError(tabId: XbrlTabId, field: string): boolean {
    return this.validationIssues.some((i) => i.tabId === tabId && i.field === field && i.severity === "error")
  }

  getFieldErrorMessage(tabId: XbrlTabId, field: string): string {
    return this.validationIssues.find((i) => i.tabId === tabId && i.field === field)?.message || ""
  }

  jumpToIssue(issue: ValidationIssue): void {
    this.activeTab.value = issue.tabId
  }
}
