import { Filter } from "~/scripts/library/Filter"
import { Error } from "~/scripts/library/Error"
import { PropsTablePagination } from "~/scripts/props/PropsTablePagination"
import { TableDataFetcher } from "~/scripts/library/TableDataFetcher"
import { StringUtil } from "~/scripts/utils/String"
import { User } from "~/scripts/models/User"

export class AllController {
  tableDataFetcher = ref<TableDataFetcher<User>>(new TableDataFetcher(User, useUserStore()))

  language = useLanguage()
  time = useLocalTime()

  filter = ref<Filter>(new Filter())

  emitEvents: any | null = null

  constructor(emitEvents: any) {
    this.emitEvents = emitEvents

    this.tableDataFetcher.value.filter.take = 30
    this.tableDataFetcher.value.filter.takeAll = false
    this.tableDataFetcher.value.filter.orderBy = "name"
    this.tableDataFetcher.value.filter.sortOrder = "asc"

    this.tableDataFetcher.value.fetchData()
  }

  async setSearch(searchText: string): Promise<void> {
    this.tableDataFetcher.value.filter.searchText = searchText
    await this.tableDataFetcher.value.fetchData()
  }

  async setSortOrder(sortOrder: string): Promise<void> {
    this.tableDataFetcher.value.filter.sortOrder = sortOrder
    this.tableDataFetcher.value.filter.orderBy = "name"
    await this.tableDataFetcher.value.fetchData()
  }

  async onHeaderClicked(header: string): Promise<void> {
    if (this.tableDataFetcher.value.filter.orderBy === header) {
      if (this.tableDataFetcher.value.filter.sortOrder === "asc") {
        this.tableDataFetcher.value.filter.sortOrder = "desc"
      } else {
        this.tableDataFetcher.value.filter.orderBy = "name"
        this.tableDataFetcher.value.filter.sortOrder = "asc"
      }
    } else {
      this.tableDataFetcher.value.filter.orderBy = header
      this.tableDataFetcher.value.filter.sortOrder = "asc"
    }

    await this.tableDataFetcher.value.fetchData()
  }

  async setSelectedStartWith(selectedStartWith: string): Promise<void> {
    this.tableDataFetcher.value.filter.startsWith = selectedStartWith
    await this.tableDataFetcher.value.fetchData()
  }

  onUserClicked(userId: string): void {
    let router = useRouter()

    router.push(`/users/${userId}`)
  }

  getActualNumber(index: number): number {
    return (this.tableDataFetcher.value.filter.page - 1) * this.tableDataFetcher.value.filter.take + index + 1
  }

  formatRegistrationDate(user: User): string {
    return this.time.formatDateTimeShort(user.createdAt ?? "")
  }

  getEkycStatusLabel(user: User): string {
    let hasCompletedEkyc = !StringUtil.isNullOrEmpty(user.detail?.identification ?? "")

    return hasCompletedEkyc
      ? this.language.isMalay()
        ? "Selesai"
        : "Completed"
      : this.language.isMalay()
        ? "Belum Selesai"
        : "Pending"
  }

  // getters
  get loaderLabel(): string {
    return this.language.isMalay() ? "Sedang Memaut" : "Retrieving Your"
  }

  get loaderSublabel(): string {
    return this.language.isMalay() ? "Maklumat Pengguna" : "User Details"
  }

  get noRecordTitle(): string {
    return this.language.isMalay() ? `Tiada Pengguna Ditemui.` : `No User Found`
  }

  get noRecordSubtitle(): string {
    if (!StringUtil.isNullOrEmpty(this.tableDataFetcher.value.filter.searchText)) {
      return this.language.isMalay()
        ? `Tiada Pengguna ditemui dengan kata kunci tersebut.`
        : `Use a different keyword and search again.`
    }

    return this.language.isMalay()
      ? `Data akan dipaparkan apabila tersedia.`
      : `Data will appear once it becomes available.`
  }

  get tablePaginationProps(): PropsTablePagination {
    return new PropsTablePagination(this.tableDataFetcher.value.filter)
  }
}
