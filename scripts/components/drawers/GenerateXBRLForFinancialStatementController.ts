import type { PropsGenerateXBRLForFS } from "~/scripts/props/PropsGenerateXBRLForFS"
import { BaseDrawerController } from "./BaseDrawerController"
import { FinancialStatementXBRLGenerator } from "~/scripts/library/FinancialStatementXBRLGenerator"
import type { AccountingStandard } from "~/scripts/types/AnnualReturnXBRLGenerator"
import { StringUtil } from "~/scripts/utils/String"
import type { MbrsFinancialData } from "~/scripts/types/financial-statement-xbrl-generator/Mbrs"
import { Error } from "~/scripts/library/Error"
import { MsicCode } from "~/scripts/models/MsicCode"
import type {
  SofpRowDef,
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
          { id: "sopl", label: "SOPL Function" },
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
      },
      {
        id: "receivables",
        label: my ? "Penghutang dagangan dan lain-lain" : "Trade and other current receivables",
        type: "item",
        key: "tradeAndOtherCurrentReceivables",
        hasDetails: true,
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
      },
      { id: "retained", label: my ? "Perolehan tertahan" : "Retained earnings", type: "item", key: "retainedEarnings" },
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
      },
      {
        id: "payables",
        label: my ? "Pemiutang dagangan dan lain-lain" : "Trade and other current payables",
        type: "item",
        key: "tradeAndOtherCurrentPayables",
        hasDetails: true,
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

      { id: "total_liab", label: my ? "Jumlah liabiliti" : "Total liabilities", type: "subtotal", key: "liabilities" },
      {
        id: "total_el",
        label: my ? "Jumlah ekuiti dan liabiliti" : "Total equity and liabilities",
        type: "total",
        key: "equityAndLiabilities",
      },
    ]
  }

  get canAddMsicCode(): boolean {
    const list = this.mappedData.value?.dei.businessActivities
    return !!list && list.length < 3
  }

  get numberOfDirectorsSigning(): number {
    return this.mappedData.value?.directors?.length === 2 ? 2 : 1
  }
}
