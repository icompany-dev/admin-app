import type { PropsGenerateXBRLForFS } from "~/scripts/props/PropsGenerateXBRLForFS"
import { BaseDrawerController } from "./BaseDrawerController"
import { FinancialStatementXBRLGenerator } from "~/scripts/library/FinancialStatementXBRLGenerator"
import type { AccountingStandard } from "~/scripts/types/AnnualReturnXBRLGenerator"
import { StringUtil } from "~/scripts/utils/String"
import type { MbrsFinancialData } from "~/scripts/types/financial-statement-xbrl-generator/Mbrs"
import { Error } from "~/scripts/library/Error"

export type XbrlTabId = "dei" | "bs" | "is" | "signers"

export interface XbrlTabItem {
  id: XbrlTabId
  label: string
}

export interface XbrlRowItem<K extends string = string> {
  key: K
  label: string
  bold: boolean
}

export class GenerateXBRLForFinancialStatementController extends BaseDrawerController {
  fsFileUrl: Ref<string> = ref<string>("")
  fsFileName: Ref<string> = ref<string>("")

  xbrlGenerator = ref<FinancialStatementXBRLGenerator>(new FinancialStatementXBRLGenerator("MPERS"))

  isUseMpers: Ref<boolean> = ref<boolean>(true)
  isGeneratingXBRL: Ref<boolean> = ref<boolean>(false)

  activeTab: Ref<XbrlTabId> = ref<XbrlTabId>("bs")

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

    if (this.mappedData.value !== null) {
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

  get tabs(): XbrlTabItem[] {
    const my = this.language.isMalay()
    return [
      { id: "dei", label: my ? "Entiti & DEI" : "Entity & DEI" },
      { id: "bs", label: my ? "Kunci Kira-Kira" : "Balance Sheet" },
      { id: "is", label: my ? "Penyata Pendapatan" : "Income Statement" },
      { id: "signers", label: my ? "Pengarah & Juruaudit" : "Director & Auditor" },
    ]
  }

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

  get canAddMsicCode(): boolean {
    const list = this.mappedData.value?.dei.businessActivities
    return !!list && list.length < 3
  }
}
