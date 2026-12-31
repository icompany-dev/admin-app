import type { PropsGenerateXBRLForFS } from "~/scripts/props/PropsGenerateXBRLForFS"
import { BaseDrawerController } from "./BaseDrawerController"
import { FinancialStatementXBRLGenerator } from "~/scripts/library/FinancialStatementXBRLGenerator"
import type { AccountingStandard } from "~/scripts/types/AnnualReturnXBRLGenerator"
import { StringUtil } from "~/scripts/utils/String"
import type { MbrsFinancialData } from "~/scripts/types/financial-statement-xbrl-generator/Mbrs"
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
  XbrlNavGroup,
  XbrlRowItem,
  XbrlTabId,
  XbrlTabItem,
} from "~/scripts/types/financial-statement-xbrl-generator/XbrlForm"

export class GenerateXBRLForFinancialStatementController extends BaseDrawerController {
  fsFileUrl: Ref<string> = ref<string>("")
  fsFileName: Ref<string> = ref<string>("")
  msicCodes: Ref<MsicCode[]> = ref<MsicCode[]>([])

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

    if (this.mappedData.value !== null) {
      this.mappedData.value.dei.businessActivities = this.msicCodes.value.map((msicCode: MsicCode) => {
        return {
          msicCode: msicCode.code,
          businessDescription: msicCode.descriptionEn,
        }
      })

      // Need to get from financially authorised persons
      this.mappedData.value.directors = [
        {
          name: "",
          idType: "MyKad",
          idNumber: "",
          isPrimarilyResponsibleForFinance: true,
        },
      ]
      return
    }

    await this.runOcr()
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
    if (!this.canProceed || !this.mappedData.value) {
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

  // --- State Getters ---

  get isOcrRunning(): boolean {
    return this.xbrlGenerator.value.isOcrRunning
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
      this.isPriorBalanced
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

      // Non-current assets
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

      // Current assets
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
        id: "receivables",
        label: my ? "Penghutang dagangan dan lain-lain" : "Trade and other current receivables",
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
        id: "cash",
        label: my ? "Tunai dan kesetaraan tunai" : "Cash and cash equivalents",
        type: "item",
        key: "cashAndBankBalances",
        hasDetails: true,
        detailSectionId: "detail-cash",
      },
      {
        id: "total_ca",
        label: my ? "Jumlah aset semasa" : "Total current assets",
        type: "subtotal",
        key: "currentAssets",
      },

      { id: "total_assets", label: my ? "Jumlah aset" : "Total assets", type: "total", key: "assets" },

      // Equity and liabilities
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
        id: "total_eq",
        label: my ? "Jumlah ekuiti" : "Total equity",
        type: "subtotal",
        key: "equityAttributableToOwners",
      },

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
        id: "payables",
        label: my ? "Pemiutang dagangan dan lain-lain" : "Trade and other current payables",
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
          : "Construction in progress / Asset work-in progress",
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
          ? "Hak cipta, paten dan hak operasi"
          : "Copyrights, patents and other industrial property rights, service and operating rights",
        type: "item",
        level: 2,
      },
      { id: "int_other", label: my ? "Aset tidak ketara lain" : "Other intangible assets", type: "item", level: 2 },
      { id: "int_goodwill", label: my ? "Muhibah" : "Goodwill", type: "item", level: 1 },
      {
        id: "int_total",
        label: my ? "Jumlah aset tidak ketara dan muhibah" : "Total intangible assets and goodwill",
        type: "total",
        level: 1,
      },

      // 4. Investments in subsidiaries, associates & joint ventures
      {
        id: "detail-investments",
        label: my
          ? "Pelaburan dalam anak syarikat, syarikat bersekutu & usaha sama"
          : "Investments in subsidiaries, associates and joint ventures",
        type: "section",
      },
      {
        id: "inv_subsidiaries",
        label: my ? "Pelaburan dalam anak syarikat" : "Investments in subsidiaries",
        type: "item",
        level: 1,
      },
      {
        id: "inv_associates",
        label: my ? "Pelaburan dalam syarikat bersekutu" : "Investments in associates",
        type: "item",
        level: 1,
      },
      {
        id: "inv_jv",
        label: my ? "Pelaburan dalam usaha sama" : "Investments in joint ventures",
        type: "item",
        level: 1,
      },

      // 5. Trade and other non-current receivables
      {
        id: "detail-nc-receivables",
        label: my ? "Penghutang dagangan dan lain-lain bukan semasa" : "Trade and other non-current receivables",
        type: "section",
      },
      {
        id: "nc_rec_trade",
        label: my ? "Penghutang dagangan bukan semasa" : "Non-current trade receivables",
        type: "item",
        level: 1,
      },
      {
        id: "nc_rec_related",
        label: my
          ? "Terhutang daripada pihak berkaitan bukan semasa"
          : "Other non-current receivables due from related parties",
        type: "item",
        level: 1,
      },
      {
        id: "nc_rec_nontrade",
        label: my ? "Penghutang bukan dagangan bukan semasa lain" : "Other non-current non-trade receivables",
        type: "item",
        level: 1,
      },
      {
        id: "nc_rec_total",
        label: my ? "Jumlah penghutang bukan semasa" : "Total non-current receivables",
        type: "total",
        level: 1,
      },

      // 6. Inventories
      { id: "detail-inventories", label: my ? "Inventori" : "Inventories", type: "section" },
      { id: "inv_raw", label: my ? "Bahan mentah" : "Raw materials", type: "item", level: 1 },
      { id: "inv_wip", label: my ? "Kerja dalam kemajuan" : "Work in progress", type: "item", level: 1 },
      { id: "inv_finished", label: my ? "Barang siap" : "Finished goods", type: "item", level: 1 },
      { id: "inv_other", label: my ? "Inventori lain" : "Other inventories", type: "item", level: 1 },
      {
        id: "inv_total",
        label: my ? "Jumlah inventori" : "Total inventories",
        type: "total",
        key: "inventoriesTotal",
        level: 1,
      },

      // 7. Trade and other current receivables
      {
        id: "detail-receivables",
        label: my ? "Penghutang dagangan dan lain-lain semasa" : "Trade and other current receivables",
        type: "section",
      },
      {
        id: "rec_trade",
        label: my ? "Penghutang dagangan semasa" : "Current trade receivables",
        type: "item",
        level: 1,
      },
      {
        id: "rec_related",
        label: my ? "Terhutang daripada pihak berkaitan" : "Other current receivables due from related parties",
        type: "item",
        level: 1,
      },
      {
        id: "rec_prepayments",
        label: my ? "Prabayaran dan pendapatan terakru" : "Other current prepayments and accrued income",
        type: "item",
        level: 1,
      },
      { id: "rec_deposits", label: my ? "Deposit" : "Other current non-trade deposits", type: "item", level: 1 },
      {
        id: "rec_misc",
        label: my ? "Penghutang bukan dagangan pelbagai lain" : "Other current miscellaneous non-trade receivables",
        type: "item",
        level: 1,
      },
      {
        id: "rec_total",
        label: my ? "Jumlah penghutang dagangan dan lain-lain semasa" : "Total trade and other current receivables",
        type: "total",
        key: "tradeAndOtherCurrentReceivables",
        level: 1,
      },

      // 8. Cash and cash equivalents
      { id: "detail-cash", label: my ? "Tunai dan kesetaraan tunai" : "Cash and cash equivalents", type: "section" },
      { id: "cash_on_hand", label: my ? "Tunai di tangan" : "Cash", type: "item", level: 1 },
      { id: "cash_equiv", label: my ? "Kesetaraan tunai" : "Cash equivalents", type: "item", level: 1 },
      {
        id: "cash_other",
        label: my ? "Tunai dan kesetaraan tunai lain" : "Other cash and cash equivalents",
        type: "item",
        level: 1,
      },
      {
        id: "cash_total",
        label: my ? "Jumlah tunai dan baki bank" : "Total cash and bank balances",
        type: "total",
        key: "cashAndBankBalances",
        level: 1,
      },

      // 9. Issued capital & Reserves
      { id: "detail-issued-capital", label: my ? "Modal diterbitkan" : "Issued capital", type: "section" },
      {
        id: "cap_ordinary",
        label: my ? "Modal daripada saham biasa" : "Capital from ordinary shares",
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

      { id: "detail-reserves", label: my ? "Rizab" : "Reserves", type: "section" },
      {
        id: "res_nondist",
        label: my ? "Rizab tidak boleh diagihkan" : "Non-distributable reserves",
        type: "item",
        level: 1,
      },
      { id: "res_dist", label: my ? "Rizab boleh diagihkan" : "Distributable reserves", type: "item", level: 1 },
      { id: "res_other", label: my ? "Rizab lain" : "Other reserves", type: "item", level: 1 },

      // 10. Non-current borrowings (Loans & Finance Leases)
      {
        id: "detail-nc-borrowings",
        label: my ? "Pinjaman dan peminjaman bukan semasa" : "Non-current loans and borrowings",
        type: "section",
      },
      {
        id: "nc_fin_lease",
        label: my
          ? "Bahagian bukan semasa liabiliti pajakan kewangan"
          : "Non-current portion of finance lease liabilities",
        type: "item",
        level: 1,
      },
      {
        id: "nc_borr_total",
        label: my ? "Jumlah pinjaman bukan semasa" : "Total non-current borrowings",
        type: "total",
        key: "noncurrentBorrowings",
        level: 1,
      },

      // 11. Current borrowings (Loans & Finance Leases)
      {
        id: "detail-c-borrowings",
        label: my ? "Pinjaman dan peminjaman semasa" : "Current loans and borrowings",
        type: "section",
      },
      {
        id: "c_fin_lease",
        label: my ? "Bahagian semasa liabiliti pajakan kewangan" : "Current portion of finance lease liabilities",
        type: "item",
        level: 1,
      },
      {
        id: "c_borr_total",
        label: my ? "Jumlah pinjaman jangka pendek" : "Total short-term borrowings",
        type: "total",
        key: "shorttermBorrowings",
        level: 1,
      },

      // 12. Trade and other current payables
      {
        id: "detail-payables",
        label: my ? "Pemiutang dagangan dan lain-lain semasa" : "Trade and other current payables",
        type: "section",
      },
      {
        id: "pay_trade",
        label: my ? "Pemiutang dagangan semasa lain" : "Other current trade payables",
        type: "item",
        level: 1,
      },
      {
        id: "pay_related",
        label: my ? "Terhutang kepada pihak berkaitan" : "Other current payables due to other related parties",
        type: "item",
        level: 1,
      },
      {
        id: "pay_accruals",
        label: my ? "Akruan bukan dagangan semasa" : "Current non-trade accruals",
        type: "item",
        level: 1,
      },
      {
        id: "pay_nontrade_other",
        label: my ? "Pemiutang bukan dagangan semasa lain" : "Other current non-trade payables",
        type: "item",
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
        id: "admin_exp",
        label: my ? "Perbelanjaan pentadbiran" : "Administrative expenses",
        type: "item",
        key: "administrativeExpense",
      },
      {
        id: "operating_profit",
        label: my ? "Untung (rugi) daripada aktiviti operasi" : "Profit (loss) from operating activities",
        type: "subtotal",
        key: "profitLossFromOperatingActivities",
      },
      {
        id: "finance_costs",
        label: my ? "Kos kewangan" : "Finance costs",
        type: "item",
        key: "financeCosts",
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
        id: "pat_cont",
        label: my
          ? "Untung (rugi) daripada operasi berterusan, bersih"
          : "Profit (loss) from continuing operations, net",
        type: "subtotal",
        key: "profitLossFromContinuingOperations",
      },

      // Discontinued & Totals
      { id: "sec_disc", label: my ? "Operasi dihentikan" : "Discontinued operations", type: "section" },
      {
        id: "total_pl",
        label: my ? "Jumlah Untung (Rugi)" : "Total Profit (Loss)",
        type: "total",
        key: "profitLossFromContinuingOperations",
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
        label: my ? "Jualan jalur lebar dan telekomunikasi" : "Revenue from sale of broadband and telecommunication",
        type: "item",
        level: 2,
      },
      {
        id: "rev_goods_property",
        label: my ? "Pembangunan hartanah" : "Revenue from property development",
        type: "item",
        level: 2,
      },
      {
        id: "rev_goods_construction",
        label: my ? "Kontrak pembinaan" : "Revenue from construction contracts",
        type: "item",
        level: 2,
      },
      {
        id: "rev_goods_water",
        label: my
          ? "Air bersih & rawatan air sisa"
          : "Revenue from sale of clean water, treatment and disposal of waste water",
        type: "item",
        level: 2,
      },
      {
        id: "rev_goods_fb",
        label: my ? "Makanan dan minuman" : "Revenue from sale of food and beverage",
        type: "item",
        level: 2,
      },
      {
        id: "rev_goods_agri",
        label: my ? "Hasil pertanian" : "Revenue from sale of agricultural produce",
        type: "item",
        level: 2,
      },
      {
        id: "rev_goods_og",
        label: my ? "Produk minyak dan gas" : "Revenue from sale of oil and gas products",
        type: "item",
        level: 2,
      },
      {
        id: "rev_goods_other",
        label: my ? "Hasil daripada jualan barang lain" : "Revenue from sale of other goods",
        type: "item",
        key: "revenue",
        level: 2,
      },
      {
        id: "rev_goods_total",
        label: my ? "Jumlah hasil daripada jualan barang" : "Total revenue from sale of goods",
        type: "subtotal",
        key: "revenue",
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
        label: my ? "Perkhidmatan hiburan" : "Revenue from rendering of entertainment services",
        type: "item",
        level: 2,
      },
      {
        id: "rev_svc_telco",
        label: my ? "Perkhidmatan telekomunikasi" : "Revenue from rendering of telecommunication services",
        type: "item",
        level: 2,
      },
      {
        id: "rev_svc_transport",
        label: my ? "Perkhidmatan pengangkutan" : "Revenue from rendering of transportation services",
        type: "item",
        level: 2,
      },
      {
        id: "rev_svc_it",
        label: my ? "Perkhidmatan teknologi maklumat" : "Revenue from rendering of information technology services",
        type: "item",
        level: 2,
      },
      {
        id: "rev_svc_edu",
        label: my ? "Perkhidmatan pendidikan" : "Revenue from rendering of educational services",
        type: "item",
        level: 2,
      },
      {
        id: "rev_svc_health",
        label: my ? "Perkhidmatan kesihatan" : "Revenue from rendering of healthcare services",
        type: "item",
        level: 2,
      },
      {
        id: "rev_svc_ship",
        label: my ? "Perkhidmatan perkapalan" : "Revenue from rendering of shipping and shipping related services",
        type: "item",
        level: 2,
      },
      {
        id: "rev_svc_other",
        label: my ? "Perkhidmatan lain" : "Revenue from rendering of other services",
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
          ? "Faedah ke atas pinjaman, pendahuluan dan pembiayaan"
          : "Interest income on loans, advances and financing",
        type: "item",
        level: 2,
      },
      {
        id: "rev_int_other",
        label: my ? "Faedah ke atas aset kewangan lain" : "Interest income on other financial assets",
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
        label: my ? "Komisen taja jamin & pengurusan dana" : "Underwriting commissions and fund management income",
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
      { id: "rev_total", label: my ? "Jumlah hasil" : "Total revenue", type: "total", key: "revenue", level: 1 },

      // 2. Cost of sales [abstract] (jump target from SOPL Function)
      { id: "detail-cost-of-sales", label: my ? "Kos jualan" : "Cost of sales", type: "section" },
      {
        id: "cos_other",
        label: my ? "Kos jualan lain" : "Other cost of sales",
        type: "item",
        key: "costOfSales",
        level: 1,
      },
      {
        id: "cos_total",
        label: my ? "Jumlah kos jualan" : "Total cost of sales",
        type: "total",
        key: "costOfSales",
        level: 1,
      },

      // 3. Other income [abstract] (jump target from SOPL Function)
      { id: "detail-other-income", label: my ? "Pendapatan lain" : "Other income", type: "section" },
      {
        id: "oi_fx_gain",
        label: my ? "Keuntungan pertukaran asing" : "Gains on foreign exchange",
        type: "item",
        level: 1,
      },
      {
        id: "oi_disposal",
        label: my
          ? "Keuntungan pelupusan anak syarikat / usaha sama"
          : "Gains on disposal of subsidiary, joint ventures and associates",
        type: "item",
        level: 1,
      },
      {
        id: "oi_impairment_rev",
        label: my ? "Pembalikan kerugian rosot nilai" : "Reversal of impairment loss recognised in profit or loss",
        type: "item",
        level: 1,
      },
      {
        id: "oi_misc",
        label: my ? "Pendapatan pelbagai lain" : "Other miscellaneous income",
        type: "item",
        key: "otherIncome",
        level: 1,
      },
      {
        id: "oi_total",
        label: my ? "Jumlah pendapatan lain" : "Total other income",
        type: "total",
        key: "otherIncome",
        level: 1,
      },

      // 4. Profit (loss) before tax details [abstract] (jump target from SOPL Function)
      {
        id: "detail-pbt",
        label: my ? "Butiran untung (rugi) sebelum cukai" : "Profit (loss) before tax details",
        type: "section",
      },
      { id: "pbt_auditors_rem", label: my ? "Ganjaran juruaudit" : "Auditors' remuneration", type: "item", level: 1 },
      {
        id: "pbt_employee_benefits",
        label: my ? "Perbelanjaan manfaat pekerja" : "Employee benefits expense",
        type: "item",
        level: 1,
      },
      { id: "pbt_directors_rem", label: my ? "Ganjaran pengarah" : "Directors' remuneration", type: "item", level: 1 },
      { id: "pbt_depreciation", label: my ? "Belanja susut nilai" : "Depreciation expense", type: "item", level: 1 },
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

      // Operating Activities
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
          ? "Pelarasan untuk penurunan (peningkatan) inventori"
          : "Adjustments for decrease (increase) in inventories",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_rec",
        label: my
          ? "Pelarasan untuk penurunan (peningkatan) penghutang dagangan"
          : "Adjustments for decrease (increase) in trade accounts receivable",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_other_rec",
        label: my
          ? "Pelarasan untuk penurunan (peningkatan) penghutang operasi lain"
          : "Adjustments for decrease (increase) in other operating receivables",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_pay",
        label: my
          ? "Pelarasan untuk peningkatan (penurunan) pemiutang dagangan"
          : "Adjustments for increase (decrease) in trade accounts payable",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_other_pay",
        label: my
          ? "Pelarasan untuk peningkatan (penurunan) pemiutang operasi lain"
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
          ? "(Pembalikan) kerugian rosot nilai aset tidak ketara"
          : "(Reversal of) impairment loss on intangible assets",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_imp_ppe",
        label: my
          ? "(Pembalikan) kerugian rosot nilai hartanah, loji dan peralatan"
          : "(Reversal of) impairment loss on property, plant and equipment",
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
          ? "Pelarasan bahagian untung syarikat bersekutu & usaha sama"
          : "Adjustments for share of profit of equity-accounted associates and joint ventures, net of tax",
        type: "item",
        level: 2,
      },
      {
        id: "cf_adj_accrued",
        label: my
          ? "Pelarasan perbelanjaan (pendapatan) terakru"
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

      // Net Cash Flows
      {
        id: "cf_ops",
        label: my ? "Aliran tunai daripada (digunakan dalam) operasi" : "Cash flows from (used in) operations",
        type: "subtotal",
        level: 1,
      },
      { id: "cf_interest_paid", label: my ? "Faedah dibayar" : "Interest paid", type: "item", level: 1 },
      {
        id: "cf_op_net",
        label: my
          ? "Aliran tunai bersih daripada (digunakan dalam) aktiviti operasi"
          : "Cash flows from (used in) operating activities",
        type: "total",
        level: 1,
      },

      // Investing Activities
      {
        id: "cf_inv_sub",
        label: my
          ? "Aliran tunai daripada (digunakan dalam) aktiviti pelaburan"
          : "Cash flows from (used in) investing activities",
        type: "subsection",
        level: 1,
      },
      {
        id: "cf_inv_ppe",
        label: my ? "Pembelian hartanah, loji dan peralatan" : "Purchase of property, plant and equipment",
        type: "item",
        level: 2,
      },
      {
        id: "cf_inv_net",
        label: my
          ? "Aliran tunai bersih daripada (digunakan dalam) aktiviti pelaburan"
          : "Cash flows from (used in) investing activities",
        type: "total",
        level: 1,
      },

      // Financing Activities
      {
        id: "cf_fin_sub",
        label: my
          ? "Aliran tunai daripada (digunakan dalam) aktiviti pembiayaan"
          : "Cash flows from (used in) financing activities",
        type: "subsection",
        level: 1,
      },
      {
        id: "cf_fin_lease",
        label: my ? "Bayaran liabiliti pajakan kewangan" : "Payments of finance lease liabilities",
        type: "item",
        level: 2,
      },
      {
        id: "cf_fin_net",
        label: my
          ? "Aliran tunai bersih daripada (digunakan dalam) aktiviti pembiayaan"
          : "Cash flows from (used in) financing activities",
        type: "total",
        level: 1,
      },

      // Summary
      {
        id: "cf_net_change",
        label: my
          ? "Peningkatan (penurunan) bersih tunai dan kesetaraan tunai"
          : "Increase (decrease) in cash and cash equivalents",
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
        preview: "(e) Cash and cash equivalents",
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
          ? "Penerangan dasar perakaunan bagi peruntukan penyahtauliahan [blok teks]"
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
        preview: "(f) Share capital",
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
        preview: "15 AUTHORISATION OF FINANCIAL...",
      },
      {
        id: "noteBasisOfPreparation",
        label: my
          ? "Pendedahan asas penyediaan penyata kewangan [blok teks]"
          : "Disclosure of basis of preparation of financial statements [text block]",
        preview: "2 BASIS OF PREPARATION OF THE...",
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
          ? "Penyediaan perkhidmatan pendidikan & latihan kakitangan"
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
      {
        id: "rp_sec_balances",
        label: my
          ? "Baki belum jelas bagi transaksi pihak berkaitan"
          : "Outstanding balances for related party transactions",
        type: "section",
      },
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
}
