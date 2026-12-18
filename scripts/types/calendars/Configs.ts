import type { AnnualReturnCalendarItemCompany } from "~/scripts/models/AnnualReturnCalendar"
import type { CalendarRecordStatus, FinancialPeriodEventType } from "./CalendarTypes"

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
    showDeadlineMarker: false, // Lodged items show only on anniversary date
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
  FinancialPeriodEventType,
  {
    groupId: string
    color: string
    contrastColor: string
    className: string
    prefix: string
  }
> = {
  fye_end: {
    groupId: "fye-end",
    color: "#7C3AED",
    contrastColor: "#4c1d95", // Dark violet for #f5f3ff pastel background
    className: "fp-fye-end",
    prefix: "FYE:",
  },
  circulate_due: {
    groupId: "fye-circulate-due",
    color: "#D97706",
    contrastColor: "#92400e", // Dark amber for #fffbeb pastel background
    className: "fp-circulate-due",
    prefix: "CIRCULATE DUE:",
  },
  lodge_due: {
    groupId: "fye-lodge-due",
    color: "#DC2626",
    contrastColor: "#991b1b", // Dark red for #fef2f2 pastel background
    className: "fp-lodge-due",
    prefix: "LODGE DUE:",
  },
}

export interface FinancialPeriodDetail {
  id: string
  companyName: string
  eventType: FinancialPeriodEventType
  eventLabel: string
  isFirst: boolean
  incorporatedAt: string | null
  fyeDate: string | null
  circulateDeadline: string | null
  lastDateToLodge: string | null
  position: {
    top: number
    left: number
    placement: "top" | "bottom"
  }
}
