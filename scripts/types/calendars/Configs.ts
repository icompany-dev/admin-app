import type { AnnualReturnCalendarItemCompany } from "~/scripts/models/AnnualReturnCalendar"
import type {
  CalendarRecordStatus,
  FinancialPeriodDisplayStatus,
  FinancialPeriodEventType,
  FyeDateClassification,
  BOStatus,
} from "./CalendarTypes"
import type { FinancialPeriodCalendarItemCompany } from "~/scripts/models/FinancialPeriodCalendar"
import type { CompanyAuditExtensionOfTime } from "~/scripts/models/CompanyAuditExtensionOfTime"
import type { BOCalendarItemCompany } from "~/scripts/models/BOCalendar"

export interface StatusVisualConfig {
  groupId: string
  color: string
  contrastColor: string
  className: string
  showDeadlineMarker: boolean
  deadlinePrefix: string
}

export const STATUS_CONFIG: Record<CalendarRecordStatus, StatusVisualConfig> = {
  lodged: {
    groupId: "ar-lodged",
    color: "#dbeafe",
    contrastColor: "#1e3a8a",
    className: "ar-lodged",
    showDeadlineMarker: false,
    deadlinePrefix: "LODGED FOR",
  },
  paid: {
    groupId: "ar-paid",
    color: "#10b981",
    contrastColor: "#065f46",
    className: "ar-paid",
    showDeadlineMarker: true,
    deadlinePrefix: "DEADLINE FOR",
  },
  unpaid: {
    groupId: "ar-unpaid",
    color: "#f59e0b",
    contrastColor: "#92400e",
    className: "ar-unpaid",
    showDeadlineMarker: false,
    deadlinePrefix: "DEADLINE FOR",
  },
}

export interface NormalizedCalendarCompany {
  company: AnnualReturnCalendarItemCompany
  bucket: "paid" | "unpaid"
  status: CalendarRecordStatus
  annualReturnDate: string // YYYY-MM-DD
  lastLodgementDate: string // YYYY-MM-DD
  lodgedOn: string | null
  paidAt: string | null
}

export interface AnnualReturnDetail {
  id: string
  companyName: string
  annualReturnDate: string
  lastDateToLodge: string
  lodgedOn: string | null
  paidAt: string | null
  paymentStatus: CalendarRecordStatus
  paymentLabel: string
  lodgementStatus: string
  position: {
    top: number
    left: number
    placement: "top" | "bottom"
  }
}

export interface DateContextMenu {
  date: string // YYYY-MM-DD
  formattedDate: string // DD MMM YYYY
  position: {
    top: number
    left: number
  }
}

export const FINANCIAL_PERIOD_CONFIG: Record<
  FinancialPeriodDisplayStatus,
  {
    groupId: string
    color: string
    contrastColor: string
    className: string
    prefix: string
  }
> = {
  lodged: {
    groupId: "fp-lodged",
    color: "#dbeafe",
    contrastColor: "#1e3a8a",
    className: "fp-lodged",
    prefix: "LODGED:",
  },
  fye_end: {
    groupId: "fye-end",
    color: "#f5f3ff",
    contrastColor: "#4c1d95",
    className: "fp-fye-end",
    prefix: "FYE:",
  },
  circulate_due: {
    groupId: "fye-circulate-due",
    color: "#fffbeb",
    contrastColor: "#92400e",
    className: "fp-circulate-due",
    prefix: "CIRCULATE DUE:",
  },
  lodge_due: {
    groupId: "fye-lodge-due",
    color: "#fef2f2",
    contrastColor: "#991b1b",
    className: "fp-lodge-due",
    prefix: "LODGE DUE:",
  },
}

export interface FinancialPeriodDetail {
  id: string
  companyName: string
  eventType: FinancialPeriodEventType
  displayStatus: FinancialPeriodDisplayStatus
  paymentStatus: "paid" | "unpaid"
  eventLabel: string
  isFirst: boolean
  isLodged: boolean
  lodgedOn: string | null
  incorporatedAt: string | null
  fyeDate: string | null
  statutoryFyeDate: string | null
  directorFyeDate: string | null
  paidAt: string | null
  circulateDeadline: string | null
  lastDateToLodge: string | null
  fyeClassification: FyeDateClassification | null
  fyeClassificationLabel: string | null
  monthsFromIncorporation: number | null
  position: {
    top: number
    left: number
    placement: "top" | "bottom"
  }
  hasEot: boolean
  isEotDate: boolean
  eot: FinancialPeriodEotSummary | null
}

export interface NormalizedFinancialPeriodEvent {
  company: FinancialPeriodCalendarItemCompany
  eventType: FinancialPeriodEventType
  displayStatus: FinancialPeriodDisplayStatus
  paymentStatus: "paid" | "unpaid"
  date: string // YYYY-MM-DD
  fyeDate: string
  circulateDeadline: string
  lastDateToLodge: string
  isLodged: boolean
  lodgedOn: string | null
  paidAt: string
  hasEot: boolean
  isEotDate: boolean
  eot: CompanyAuditExtensionOfTime | null
}

export interface FinancialPeriodEotSummary {
  id: string
  status: string | null
  originalCirculationDueDate: string | null
  proposedExtensionOfTimePeriod: number
  proposedExtensionOfTimePeriodLabel: string
  proposedExtensionOfTimeDueDate: string | null
  proposedLodgmentPeriod: number
  proposedLodgmentPeriodLabel: string
  proposedLodgmentDueDate: string | null
  reasons: string | null
  isLodgementOnlyEot: boolean
  hasCirculationEot: boolean
  hasLodgementEot: boolean
}

export const BO_CONFIG: Record<
  BOStatus,
  {
    groupId: string
    color: string
    contrastColor: string
    className: string
    showDeadlineMarker: boolean
    deadlinePrefix: string
  }
> = {
  // completed: {
  //   groupId: "bo-completed",
  //   color: "#dbeafe",
  //   contrastColor: "#1e3a8a",
  //   className: "bo-completed",
  //   showDeadlineMarker: false, // Completed items only show on incorporation date
  //   deadlinePrefix: "BO COMPLETED:",
  // },
  pending: {
    groupId: "bo-pending",
    color: "#fef3c7",
    contrastColor: "#92400e",
    className: "bo-pending",
    showDeadlineMarker: true,
    deadlinePrefix: "BO DUE:",
  },
}

export interface NormalizedBORecord {
  company: BOCalendarItemCompany
  status: BOStatus
  incorporatedAt: string // YYYY-MM-DD
  reminderDate: string // YYYY-MM-DD
  lastDateToSubmit: string // YYYY-MM-DD
  isCompleted: boolean
  completedAt: string | null
}

export interface BODetail {
  id: string
  companyName: string
  incorporatedAt: string
  reminderDate: string
  lastDateToSubmit: string
  status: BOStatus
  statusLabel: string
  completedAt: string | null
  position: {
    top: number
    left: number
    placement: "top" | "bottom"
  }
}
