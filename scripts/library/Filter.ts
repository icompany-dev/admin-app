import { StringUtil } from "../utils/String"
import type { ApiRecord } from "./ApiRecord"

export class Filter {
  dayjs = useDayjs()

  searchText: string | null = null
  page: number = 1
  take: number = 10
  totalPages: number = 1
  totalRecords: number = 0
  takeAll: boolean = false

  orderBy: string | null = null
  sortOrder: string | null = null

  companyId: string | null = null

  dateColumn: string | null = null
  isIncludeMinutes: boolean = false
  startDate: string | null = null
  endDate: string | null = null

  includeDeleted: boolean = false
  includeTestAccount: boolean = false
  includeIncomplete: boolean = false

  isUnassigned: boolean | null = null
  isWithoutSignatures: boolean | null = null
  isInactive: boolean | null = null

  isOverdueAnnualReturn: boolean | null = null
  isOverdueFinancialStatements: boolean | null = null
  isAnnualReturnIncoming: boolean | null = null

  companyIds: string[] | null = null
  hiddenCompanyIds: string[] | null = null
  excludeCompanyIds: string[] | null = null
  isStrikedOffSwitchOuts: boolean | null = null

  statuses: string[] = []

  // this is for filtering the row based on the column starts with
  startsWith: string | null = null

  constructor() {
    this.takeAll = false
    this.orderBy = null
    this.sortOrder = null
  }

  canNextPage(): boolean {
    return this.page < this.totalPages
  }

  nextPage(): void {
    this.page = Math.min(this.page + 1, this.totalPages)
  }

  canPreviousPage(): boolean {
    return this.page > 1
  }

  previousPage(): void {
    this.page = Math.max(this.page - 1, 1)
  }

  setPage(page: number): void {
    this.page = page
  }

  getSlug(): string {
    const slugElements = []
    slugElements.push(`page=${this.page}&take=${this.take}&take_all=${this.takeAll ? "1" : "0"}`)

    if (this.searchText !== null && this.searchText.length > 0) {
      slugElements.push(`search_text=${encodeURIComponent(this.searchText)}`)
    }

    if (this.orderBy !== null) {
      slugElements.push(`order_by=${encodeURIComponent(this.orderBy)}`)
    }

    if (this.sortOrder !== null) {
      slugElements.push(`sort_order=${this.sortOrder}`)
    }

    if (this.companyId !== null && !StringUtil.isNullOrEmpty(this.companyId)) {
      slugElements.push(`company_id=${this.companyId}`)
    }

    if (this.dateColumn !== null) {
      slugElements.push(`by_date=${this.dateColumn}`)
    }

    if (this.startDate !== null) {
      let format = this.isIncludeMinutes ? "YYYY-MM-DD HH:mm:ss" : "YYYY-MM-DD"
      const date = this.dayjs(this.startDate).format(format)
      slugElements.push(`start_date=${date}`)
    }

    if (this.endDate !== null) {
      let format = this.isIncludeMinutes ? "YYYY-MM-DD HH:mm:ss" : "YYYY-MM-DD"
      const date = this.dayjs(this.endDate).format(format)
      slugElements.push(`end_date=${date}`)
    }

    if (this.isIncludeMinutes) {
      slugElements.push(`include_minutes=1`)
    }

    if (this.includeDeleted) {
      slugElements.push(`include_deleted=${this.includeDeleted ? "1" : "0"}`)
    }

    slugElements.push(`include_incomplete=${this.includeIncomplete ? "1" : "0"}`)

    if (this.includeTestAccount) {
      slugElements.push(`include_test_account=${this.includeTestAccount ? "1" : "0"}`)
    }

    if (this.statuses.length > 0) {
      slugElements.push(`statuses=${this.statuses.join(",")}`)
    }

    if (this.isUnassigned !== null) {
      slugElements.push(`is_unassigned=${this.isUnassigned ? "1" : "0"}`)
    }

    if (this.isWithoutSignatures !== null) {
      slugElements.push(`is_without_signatures=${this.isWithoutSignatures ? "1" : "0"}`)
    }

    if (this.isInactive !== null) {
      slugElements.push(`is_inactive=${this.isInactive ? "1" : "0"}`)
    }

    if (this.isOverdueAnnualReturn !== null) {
      slugElements.push(`is_overdue_annual_return=${this.isOverdueAnnualReturn ? "1" : "0"}`)
    }

    if (this.isOverdueFinancialStatements !== null) {
      slugElements.push(`is_overdue_financial_statements=${this.isOverdueFinancialStatements ? "1" : "0"}`)
    }

    if (this.isAnnualReturnIncoming !== null) {
      slugElements.push(`is_annual_return_incoming=${this.isAnnualReturnIncoming ? "1" : "0"}`)
    }

    if (!StringUtil.isNullOrEmpty(this.startsWith)) {
      slugElements.push(`starts_with=${this.startsWith}`)
    }

    if (this.companyIds !== null && this.companyIds.length > 0) {
      slugElements.push(`company_ids=${this.companyIds.join(",")}`)
    }

    if (this.hiddenCompanyIds !== null && this.hiddenCompanyIds.length > 0) {
      slugElements.push(`hidden_company_ids=${this.hiddenCompanyIds.join(",")}`)
    }

    if (this.excludeCompanyIds !== null && this.excludeCompanyIds.length > 0) {
      slugElements.push(`exclude_company_ids=${this.excludeCompanyIds.join(",")}`)
    }

    if (this.isStrikedOffSwitchOuts !== null && this.isStrikedOffSwitchOuts) {
      slugElements.push(`is_striked_off_switch_outs=1`)
    }

    return slugElements.join("&")
  }

  setDataFromApiRecord(apiRecord: ApiRecord<any>): void {
    this.totalRecords = apiRecord.totalRecords
    this.totalPages = apiRecord.totalPages
    this.page = apiRecord.page
  }
}
