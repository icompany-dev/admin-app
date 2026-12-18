import { Company } from "~/scripts/models/Company"
import { Filter } from "~/scripts/library/Filter"
import { Error } from "~/scripts/library/Error"
import { PropsTablePagination } from "~/scripts/props/PropsTablePagination"
import { TableDataFetcher } from "~/scripts/library/TableDataFetcher"
import { StringUtil } from "~/scripts/utils/String"

export class AllController {
  tableDataFetcher = ref<TableDataFetcher<Company>>(new TableDataFetcher(Company, useCompanyStore()))

  selectedCompanyId: Ref<string> = ref<string>("")

  language = useLanguage()

  filter = ref<Filter>(new Filter())

  emitEvents: any | null = null

  sdnbhdRefs: Record<string, any> = {}

  constructor(emitEvents: any) {
    this.emitEvents = emitEvents

    this.tableDataFetcher.value.filter.take = 10
    this.tableDataFetcher.value.filter.takeAll = false
    this.tableDataFetcher.value.filter.orderBy = "name"
    this.tableDataFetcher.value.filter.sortOrder = "asc"

    this.filter.value = new Filter()

    // this.tableDataFetcher.value.fetchData()
  }

  setSdnbhdRef(startsWith: string, ref: any): void {
    this.sdnbhdRefs[startsWith] = ref
  }

  async setSearch(searchText: string): Promise<void> {
    this.tableDataFetcher.value.filter.searchText = searchText
    this.filter.value.searchText = searchText

    console.log("yes?")
    // await this.tableDataFetcher.value.fetchData()
  }

  async setSortOrder(sortOrder: string): Promise<void> {
    this.tableDataFetcher.value.filter.sortOrder = sortOrder
    this.filter.value.sortOrder = sortOrder
    // await this.tableDataFetcher.value.fetchData()
  }

  async setIsIncludeDemo(isIncludeDemo: boolean): Promise<void> {
    this.tableDataFetcher.value.filter.includeTestAccount = isIncludeDemo
    this.filter.value.includeTestAccount = isIncludeDemo
    // await this.tableDataFetcher.value.fetchData()
  }

  async setSelectedStartWith(selectedStartWith: string): Promise<void> {
    this.tableDataFetcher.value.filter.startsWith = selectedStartWith
    // await this.tableDataFetcher.value.fetchData()
  }

  async setIsOverdueAnnualReturn(isOverdueAnnualReturn: boolean): Promise<void> {
    this.tableDataFetcher.value.filter.isOverdueAnnualReturn = isOverdueAnnualReturn
    if (isOverdueAnnualReturn) {
      this.tableDataFetcher.value.filter.orderBy = "incorporated_at"
      this.tableDataFetcher.value.filter.sortOrder = "asc"
    } else {
      this.tableDataFetcher.value.filter.orderBy = "name"
      this.tableDataFetcher.value.filter.sortOrder = "asc"
    }

    this.filter.value = this.tableDataFetcher.value.filter
    // await this.tableDataFetcher.value.fetchData()
  }

  async goToPage(page: number): Promise<void> {
    await this.tableDataFetcher.value.goToPage(page)
  }

  onCompanySelected(companyId: string): void {
    this.selectedCompanyId.value = companyId

    let router = useRouter()
    router.push(`/sdnbhds/${this.selectedCompanyId.value}`)
    //this.emitEvents("sdnbhdSelected")
  }

  onCompanyUnselected(): void {
    this.selectedCompanyId.value = ""
  }

  onExpanded(startsWith: string): void {
    let keys = Object.keys(this.sdnbhdRefs)

    keys.forEach((k: string) => {
      if (k === startsWith) {
        return
      }

      if (!this.sdnbhdRefs[k]) {
        return
      }

      this.sdnbhdRefs[k].onCollapseClicked()
    })
  }

  // getters
  get loaderLabel(): string {
    return this.language.isMalay() ? "Sedang Memaut" : "Retrieving the"
  }

  get loaderSublabel(): string {
    return this.language.isMalay() ? "Sdn Bhd" : "Sdn Bhds"
  }

  get noRecordTitle(): string {
    return this.language.isMalay() ? `Tiada Syarikat Ditemui.` : `No Company Found`
  }

  get noRecordSubtitle(): string {
    if (!StringUtil.isNullOrEmpty(this.tableDataFetcher.value.filter.searchText)) {
      return this.language.isMalay()
        ? `Tiada syarikat ditemui dengan kata kunci tersebut.`
        : `Use a different keyword and search again.`
    }

    return this.language.isMalay()
      ? `Data akan dipaparkan apabila tersedia.`
      : `Data will appear once it becomes available.`
  }

  get tablePaginationProps(): PropsTablePagination {
    return new PropsTablePagination(this.tableDataFetcher.value.filter)
  }

  get isShowSelectedSdnBhd(): boolean {
    return !StringUtil.isNullOrEmpty(this.selectedCompanyId.value)
  }

  get alphabetsList(): string[] {
    let alphabets = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i))

    if (this.filter.value.sortOrder === "desc") {
      let range = alphabets.sort((a, b) => {
        return b.localeCompare(a)
      })

      return [...range, "#", "SO"]
    }

    return [...alphabets, "#", "SO"]
  }
}
