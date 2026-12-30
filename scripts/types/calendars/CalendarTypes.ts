export type CalendarRecordStatus = "lodged" | "paid" | "unpaid"

export type PaymentFilter = "all" | CalendarRecordStatus

export type CalendarMode = "annual_return" | "financial_period" | "bo"
export type FinancialPeriodEventType = "fye_end" | "circulate_due" | "lodge_due"
export type FinancialPeriodDisplayStatus = FinancialPeriodEventType | "lodged"
export type FinancialPeriodFilter = "all" | FinancialPeriodDisplayStatus | "paid"
export type FyeDateClassification = "director_set" | "statutory_18m"

export type BOStatus = "pending" // "completed" | "pending"
export type BOFilter = "all" | BOStatus | "reminder_start" | "due_date"
