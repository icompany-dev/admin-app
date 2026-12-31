import type { MbrsFinancialData } from "./Mbrs"

export type XbrlNavSection = "disclosure" | "statements" | "notes"

export type XbrlTabId =
  | "filing_info"
  | "scope_of_filing"
  | "directors_report"
  | "statement_by_directors"
  | "business_review"
  | "auditors_report"
  | "sofp"
  | "sofp_details"
  | "sopl"
  | "sopl_details"
  | "ci"
  | "cash_flow"
  | "socie"
  | "note_corporate"
  | "note_accounting"
  | "note_other"
  | "note_issued_capital"
  | "note_related_party"

export interface XbrlNavItem {
  id: XbrlTabId
  label: string
}

export interface XbrlNavGroup {
  id: XbrlNavSection
  title: string
  items: XbrlNavItem[]
}

export interface XbrlTabItem {
  id: XbrlTabId
  label: string
}

export interface XbrlRowItem<K extends string = string> {
  key: K
  label: string
  bold: boolean
}

export interface SofpRowDef {
  id: string
  label: string
  type: "section" | "subsection" | "item" | "subtotal" | "total"
  key?: keyof MbrsFinancialData["current"]["balanceSheet"]
  hasDetails?: boolean
  detailSectionId?: string
}

export interface SofpDetailRowDef {
  id: string
  label: string
  type: "section" | "subsection" | "item" | "subtotal" | "total"
  level?: number // 0 = root, 1 = indented, 2 = deep
  key?: keyof MbrsFinancialData["current"]["balanceSheet"]
}

export interface SoplRowDef {
  id: string
  label: string
  type: "section" | "item" | "subtotal" | "total"
  key?: keyof MbrsFinancialData["current"]["incomeStatement"]
  hasDetails?: boolean
  detailSectionId?: string
}

export interface SoplDetailRowDef {
  id: string
  label: string
  type: "section" | "subsection" | "item" | "subtotal" | "total"
  level?: number
  key?: keyof MbrsFinancialData["current"]["incomeStatement"]
}

export interface CiRowDef {
  id: string
  label: string
  type: "section" | "subsection" | "item" | "subtotal" | "total"
  level?: number
  key?: keyof MbrsFinancialData["current"]["incomeStatement"]
  hasDetails?: boolean
  detailTab?: XbrlTabId
}

export interface CashFlowRowDef {
  id: string
  label: string
  type: "section" | "subsection" | "item" | "subtotal" | "total"
  level?: number
  key?: keyof MbrsFinancialData["current"]["incomeStatement"]
  hasDetails?: boolean
  detailTab?: XbrlTabId
}

export interface SocieColumnDef {
  id: string
  label: string
  field: "issuedCapital" | "retainedEarnings" | "equityAttributableToOwners" | "totalEquity"
  defaultVisible: boolean
}

export interface SocieRowDef {
  id: string
  label: string
  type: "section" | "subsection" | "item" | "subtotal" | "total"
  level?: number
  source?: "opening" | "profitLoss" | "issue" | "closing"
}

export interface AccountingPolicyRowDef {
  id: string
  label: string
  preview?: string
  isPrimary?: boolean
}

export interface OtherNoteRowDef {
  id: string
  label: string
  preview?: string
}

export interface IssuedCapitalColumnDef {
  id: string
  label: string
  defaultVisible: boolean
}

export interface IssuedCapitalRowDef {
  id: string
  label: string
  type: "section" | "subsection" | "item" | "subtotal"
  level?: number
  source?: "issuedShares" | "openingAmount" | "closingAmount" | "issuedAmount"
}

export interface RelatedPartyColumnDef {
  id: string
  label: string
  defaultVisible: boolean
}

export interface RelatedPartyRowDef {
  id: string
  label: string
  type: "section" | "item"
  defaultAmount?: number
}

export interface ValidationIssue {
  id: string
  tabId: XbrlTabId
  field?: string
  message: string
  severity: "error" | "warning"
}
