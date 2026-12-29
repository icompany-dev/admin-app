export type AccountingStandard = "MPERS" | "MFRS"

export interface OcrResult {
  rawText: string
  blocks?: any[]
}

export interface DeiAndMeta {
  standard: AccountingStandard
  newRegNo: string // e.g., '202301049856'
  oldRegNo: string // e.g., '1543770-W'
  entityName: string // e.g., 'SPORT SPARK SDN. BHD.'
  origin: string // 'Incorporated in Malaysia'
  status: string // 'Private company'
  type: string // 'Company limited by shares'
  auditStatus: "Audited" | "Unaudited"
  natureOfFS: "SeparateMember" | "ConsolidatedMember"
  currency: string // 'MYR'
  roundingLevel: "Actuals" | "Thousands"
  decimals: "0" | "-3"
  businessActivities: BusinessActivity[]
  businessDescription: string
  numberOfEmployees: number
  dates: {
    currentStart: string // YYYY-MM-DD
    currentEnd: string // YYYY-MM-DD
    priorStart: string // YYYY-MM-DD
    priorEnd: string // YYYY-MM-DD
    openingBalanceDate: string // Day before priorStart (e.g., '2023-12-13')
    boardApproval: string
    circulation: string
    statutoryDeclaration: string
  }
}

export interface DirectorSigner {
  name: string
  idType: "MyKad" | "Passport"
  idNumber: string
  isPrimarilyResponsibleForFinance: boolean
}

export interface AuditorDetails {
  opinionType: "Unmodified opinion" | "Qualified opinion" | "Adverse opinion" | "Disclaimer of opinion"
  dateOfReport: string
  licenseNumber: string
  auditorName: string
  firmRegNumber: string
  firmName: string
  addressOne: string
  postcode: string
  town: string
  state: string
}

export interface BalanceSheetFacts {
  nonCurrentAssets: number
  otherNonCurrentAssets: number
  currentAssets: number
  assets: number
  propertyPlantAndEquipment: number
  inventoriesTotal: number
  tradeAndOtherCurrentReceivables: number
  otherCurrentNontradeReceivables: number
  cashAndBankBalances: number
  issuedCapital: number
  retainedEarnings: number
  equityAttributableToOwners: number
  nonCurrentLiabilities: number
  currentLiabilities: number
  liabilities: number
  equityAndLiabilities: number
  tradeAndOtherCurrentPayables: number
  otherCurrentPayablesDueToRelatedParties: number
  currentNontradeAccruals: number
}

export interface IncomeStatementFacts {
  revenue: number
  otherRevenue: number
  costOfSales: number
  otherCostOfSales: number
  grossProfit: number
  otherIncome: number
  administrativeExpense: number
  profitLossFromOperatingActivities: number
  financeCosts: number
  profitLossBeforeTax: number
  incomeTaxExpense: number
  profitLossFromContinuingOperations: number
}

export interface ExplanatoryHtmlBlocks {
  directorsReportHtml: string
  statementByDirectorsHtml: string
  auditorsReportHtml: string
  corporateInfoHtml: string
  accountingPoliciesHtml: string
}

export interface FootnoteItem {
  factId: string // Matches id attribute on the XBRL tag
  label: string // Human-readable breakdown note
}

export interface MbrsFinancialData {
  dei: DeiAndMeta
  director: DirectorSigner
  auditor: AuditorDetails
  current: {
    balanceSheet: BalanceSheetFacts
    incomeStatement: IncomeStatementFacts
    sharesIssuedUnits: number
    sharesIssuedDuringPeriodUnits: number
    sharesIssuedDuringPeriodAmount: number
  }
  prior: {
    balanceSheet: BalanceSheetFacts
    incomeStatement: IncomeStatementFacts
    sharesIssuedAmount: number
  }
  explanatory: ExplanatoryHtmlBlocks
  footnotes: FootnoteItem[]
}

export interface XbrlZipResult {
  zipBlob: Blob
  filename: string
  xmlPreview: string
}

export interface BusinessActivity {
  msicCode: string // e.g., "70209"
  businessDescription: string // e.g., "OTHER MANAGEMENT CONSULTANCY ACTIVITIES N.E.C"
}
