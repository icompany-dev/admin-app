export type CalendarRecordStatus = "lodged" | "paid" | "unpaid"

export type PaymentFilter = "all" | CalendarRecordStatus

export type CalendarMode = "annual_return" | "financial_period"
export type FinancialPeriodEventType = "fye_end" | "circulate_due" | "lodge_due"
export type FinancialPeriodDisplayStatus = FinancialPeriodEventType | "lodged"
export type FinancialPeriodFilter = "all" | FinancialPeriodDisplayStatus | "paid"
export type FyeDateClassification = "director_set" | "statutory_18m"
