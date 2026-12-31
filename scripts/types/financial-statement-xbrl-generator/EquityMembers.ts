import type { AccountingStandard } from "./Mbrs"

export interface EquityMemberDef {
  id: string
  key: keyof EquityColumnValues
  prefix: "ifrs" | "ssmt" | "cor" // Resolves dynamically for MPERS vs MFRS
}

export interface EquityColumnValues {
  issuedCapital: number
  retainedEarnings: number
  treasuryShares: number
  capitalReserve: number
  foreignCurrencyTranslationReserve: number
  revaluationSurplus: number
  otherNondistributableReserve: number
  nonDistributableReserves: number
  otherDistributableReserve: number
  otherReserves: number
  equityAttributableToOwnersOfParent: number
  otherComponentsOfEquity: number
  noncontrollingInterests: number
  totalEquity: number // Maps to the base context (no ComponentsOfEquityAxis)
}

// The exact 13 dimensional members + 1 total column from SSM_FS-MPERS reference
export const EQUITY_MEMBERS: EquityMemberDef[] = [
  { id: "IssuedCapitalMember", key: "issuedCapital", prefix: "ifrs" },
  { id: "RetainedEarningsMember", key: "retainedEarnings", prefix: "ifrs" },
  { id: "TreasurySharesMember", key: "treasuryShares", prefix: "ifrs" },
  { id: "CapitalReserveMember", key: "capitalReserve", prefix: "cor" },
  { id: "ForeignCurrencyTranslationReserveMember", key: "foreignCurrencyTranslationReserve", prefix: "cor" },
  { id: "RevaluationSurplusMember", key: "revaluationSurplus", prefix: "ifrs" },
  { id: "OtherNondistributableReserveMember", key: "otherNondistributableReserve", prefix: "cor" },
  { id: "NonDistributableReservesMember", key: "nonDistributableReserves", prefix: "ssmt" },
  { id: "OtherDistributableReserveMember", key: "otherDistributableReserve", prefix: "cor" },
  { id: "OtherReservesMember", key: "otherReserves", prefix: "ifrs" },
  { id: "EquityAttributableToOwnersOfParentMember", key: "equityAttributableToOwnersOfParent", prefix: "ifrs" },
  { id: "OtherComponentsOfEquityMember", key: "otherComponentsOfEquity", prefix: "cor" },
  { id: "NoncontrollingInterestsMember", key: "noncontrollingInterests", prefix: "ifrs" },
]
