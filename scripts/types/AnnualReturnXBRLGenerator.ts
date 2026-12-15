export type FilingType = "FINANCIAL_STATEMENT" | "ANNUAL_RETURN"

export type AccountingStandard = "MPERS" | "MFRS"

export interface CompanyInfo {
  companyName: string
  companyNumber: string // 12-digit format e.g. 202101012345 (1412345-X)
  oldCompanyNumber?: string
  entityType: string // e.g. Private Company Limited by Shares (Sdn. Bhd.)
  accountingStandard: AccountingStandard
  financialYearStart: string // YYYY-MM-DD
  financialYearEnd: string // YYYY-MM-DD
  priorYearEnd: string // YYYY-MM-DD
  currency: string // Default 'MYR'
  levelOfRounding: "Exact" | "Thousands" | "Millions"
  principalActivities: string
  msicCode: string
  auditorName: string
  auditorOpinion: "Unmodified" | "Qualified" | "Adverse" | "Disclaimer"
  registeredOfficeAddress: string
  businessAddress?: string
}

export interface FSTaxonomyTag {
  id: string
  ssmTag: string
  standardLabel: string
  extractedLabel: string
  currentYearValue: number
  priorYearValue?: number
  classification?: string
  balanceType: "debit" | "credit" | "none"
  confidence: number // 0.0 to 1.0
  confirmed: boolean
  notes?: string
  isTotal?: boolean
  level?: number
  activityType?: string
}

export interface FSExtractionResult {
  companyInfo: CompanyInfo
  statementOfProfitOrLoss: FSTaxonomyTag[]
  statementOfFinancialPosition: FSTaxonomyTag[]
  statementOfCashFlows: FSTaxonomyTag[]
  summaryHighlights: {
    totalRevenueCY: number
    profitBeforeTaxCY: number
    profitForYearCY: number
    totalAssetsCY: number
    totalEquityCY: number
    totalLiabilitiesCY: number
    isBalanceSheetBalanced: boolean
    discrepancyAmount: number
    extractionNotes?: string
  }
}

// Annual Return Types
export interface ARDirector {
  id: string
  name: string
  idType: string
  idNumber: string // NRIC or Passport
  residentialAddress: StructuredAddress
  nationality: string
  race: string
  gender: string
  birthdate: string
  email: string
  designation: "Director" | "Managing Director" | "Executive Director" | "Alternate Director"
  appointmentDate: string
}

export interface ARSecretary {
  id: string
  name: string
  idType: string
  idNumber: string
  professionalType: string // e.g., 'Licensed Secretary (LS)' | 'Malaysian Bar Council (BC)'
  licenseNumber: string // e.g. MAICSA 7012345 / LS 0009876
  practicingCertificateNumber: string
  residentialAddress: StructuredAddress
  appointmentDate: string
  nationality: string
  race: string
  gender: string
  birthdate: string
}

export interface ShareholdingClassificationInput {
  malayAndNativesCount: number
  nonMalayAndNonNativesCount: number
  nonCitizensCount: number
  corpMalayAndNativesCount: number
  corpNonMalayAndNonNativesCount: number
  corpNonCitizensCount: number
}

export interface ARAuditor {
  firmName: string
  firmNumber: string // e.g. AF 001928
  firmAddress: string
  appointmentDate: string
}

export interface ARShareCapital {
  ordinarySharesCount: number
  ordinarySharesPaidAmount: number
  preferenceSharesCount?: number
  preferenceSharesPaidAmount?: number
  otherSharesCount?: number
  otherSharesPaidAmount?: number
  sharesPaidInCash?: number
  sharesPaidOtherwiseThanCash?: number
  sharesPartlyUnpaidAmount?: number
  sharesForfeitedCount?: number
  treasurySharesCount?: number
}

export interface ARShareholder {
  id: string
  name: string
  idOrRegNumber: string
  address: string
  address1: string
  address2: string
  address3: string
  postcode: string
  city: string
  state: string
  country: string
  nationalityOrCountry: string
  shareClass: "Ordinary" | "Preference"
  numberOfShares: number
  percentage: number
  isCorporate: boolean
  isMalaysian: boolean
  race: string
  gender: string
  birthdate: string
  passportExpiryDate: string
  shareholdingCategory: string
}

export interface ARIndebtedness {
  hasCharges: boolean
  totalAmountSecured: number
  descriptionOfSecurities?: string
}

export interface ARMsicItem {
  id: string
  code: string
  description: string
  isPrimary?: boolean
}

export interface AnnualReturnData {
  companyName: string
  companyNumber: string
  oldCompanyNumber?: string
  originOfCompany?: string
  statusOfCompany?: string
  applicationOfSubmission?: string
  isFirstAnnualReturn: boolean
  publicCompanyMemberDisclosure: string
  companyType: string
  registeredOfficeAddress: {
    addressLine1: string
    addressLine2: string
    addressLine3: string
    postcode: string
    city: string
    state: string
  }
  businessAddresses: StructuredAddress[]
  businessAddress: {
    addressLine1: string
    addressLine2: string
    addressLine3: string
    postcode: string
    city: string
    state: string
  }
  principalActivities: string
  msicCode: string
  msicCodes?: ARMsicItem[]
  annualReturnDate: string
  periodStartDate: string
  financialYearEndDate: string
  agmDate?: string
  isExemptPrivateCompany: boolean
  shareCapital: ARShareCapital
  directors: ARDirector[]
  secretaries: ARSecretary[]
  auditor: ARAuditor
  shareholders: ARShareholder[]
  indebtedness: ARIndebtedness
  shareholdingClassification: ShareholdingClassificationInput
  certifications?: {
    unclaimedMoneysComplied?: boolean
    shareRegisterInspectionAndTransfers?: boolean
    noPublicInvitation?: boolean
    excessMembersAboveFiftyEmployees?: boolean
    publicCompanyMoreThan500MembersInspection?: boolean
    beneficialOwnerStatus?: string // Defaults to 'Company has beneficial owner(s)'
    beneficialOwnerExemptionCategory?: string // Defaults to 'Not Applicable'
    nomineeDirectorStatus?: string // Defaults to 'None of the director(s) of the company is a nominee director'
  }
}

export interface GeneratedXBRLPackage {
  filename: string
  xbrlFilename: string
  scmCsvFileName: string
  pmCsvFileName: string
  zipBlob: Blob
  sizeBytes: number
  xbrlXml: string
  scmCsv: string
  pmCsv: string
  // manifestXml: string
  // calculationXml: string
  validationReport: {
    isValid: boolean
    errors: string[]
    warnings: string[]
    factCount: number
  }
}

export interface StructuredAddress {
  addressLine1: string
  addressLine2?: string
  addressLine3?: string
  postcode: string
  city: string
  state: string
  country?: string // Defaults to 'MYS'
}
