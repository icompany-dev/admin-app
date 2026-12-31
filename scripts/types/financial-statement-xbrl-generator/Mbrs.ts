export type AccountingStandard = "MPERS" | "MFRS"

export interface OcrResult {
  rawText: string
  blocks?: any[]
}

export interface BusinessActivity {
  msicCode: string
  businessDescription: string
}

export interface DirectorsReportDisclosures {
  dividendStatus: "Mentioned but not recommended" | "Declared and paid" | "Recommended" | "Not applicable"
  contingentLiabilityWithin12Months: "Yes" | "No" | "Not applicable"
  materialUnusualItemsOccurred: "Yes" | "No" | "Not applicable"
  directorsOtherBenefitsByContract: "Yes" | "No" | "Not applicable"
  dateOfSigning?: string
}

export interface DeiAndMeta {
  standard: AccountingStandard
  newRegNo: string
  oldRegNo: string
  entityName: string
  origin: string
  status: string
  type: string
  auditStatus: "Audited" | "Unaudited"
  natureOfFS: "SeparateMember" | "ConsolidatedMember"
  currency: string
  roundingLevel: "Actuals" | "Thousands"
  decimals: "0" | "-3"
  businessActivities: BusinessActivity[] // Replaces msicCode & businessDescription
  numberOfEmployees: number
  dates: {
    currentStart: string
    currentEnd: string
    priorStart: string
    priorEnd: string
    openingBalanceDate: string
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
  addressTwo: string
  addressThree: string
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
  currentTaxAssetsCurrent: number
  currentTaxLiabilitiesCurrent: number
  noncurrentBorrowings: number
  shorttermBorrowings: number

  investmentProperties?: number
  nonCurrentBiologicalAssets?: number
  intangibleAssets?: number
  investmentsInSubsidiaries?: number
  investmentsInAssociates?: number
  investmentsInJointVentures?: number
  nonCurrentOtherInvestments?: number
  tradeAndOtherNonCurrentReceivables?: number
  deferredTaxAssets?: number

  // Current assets
  currentBiologicalAssets?: number
  currentOtherInvestments?: number
  currentDerivativeFinancialAssets?: number
  otherCurrentAssets?: number

  // Equity
  treasuryShares?: number
  reserves?: number
  equityOtherComponents?: number
  nonControllingInterests?: number
  totalEquity?: number

  // Non-current liabilities
  nonCurrentEmployeeBenefits?: number
  nonCurrentProvisions?: number
  deferredTaxLiabilities?: number
  tradeAndOtherNonCurrentPayables?: number
  otherNonCurrentLiabilities?: number

  // Current liabilities
  currentEmployeeBenefits?: number
  currentProvisions?: number
  currentDerivativeFinancialLiabilities?: number
  otherCurrentLiabilities?: number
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
  sellingAndDistributionExpenses?: number
  researchAndDevelopmentExpense?: number
  otherExpenses?: number
  financeIncome?: number
  shareOfProfitOfAssociatesAndJointVentures?: number
  contributionToZakat?: number
  profitLossFromDiscontinuedOperations?: number
  profitLoss?: number
  profitLossAttributableToOwnersOfParent?: number
  profitLossAttributableToEquityOtherComponents?: number
  profitLossAttributableToNonControllingInterests?: number
  totalProfitLoss?: number
}

export interface ExplanatoryHtmlBlocks {
  directorsReportHtml: string
  statementByDirectorsHtml: string
  auditorsReportHtml: string
  corporateInfoHtml: string
  accountingPoliciesHtml: string
  businessReviewHtml?: string
  restatementReasonHtml?: string
  reclassificationReasonHtml?: string
  reportingPeriodReasonHtml?: string
}

export interface FootnoteItem {
  factId: string // Matches id attribute on the XBRL tag
  label: string // Human-readable breakdown note
}

export interface MbrsFinancialData {
  dei: DeiAndMeta
  directors: DirectorSigner[]
  directorsReport?: DirectorsReportDisclosures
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
