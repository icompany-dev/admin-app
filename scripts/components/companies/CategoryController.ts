import { Error } from "~/scripts/library/Error"
import { Filter } from "~/scripts/library/Filter"
import { Company } from "~/scripts/models/Company"
import type { PropsCompaniesCategory } from "~/scripts/props/PropsCompaniesCategory"
import { PropsTablePagination } from "~/scripts/props/PropsTablePagination"
import { StringUtil } from "~/scripts/utils/String"

export class CategoryController {
  startsWith: Ref<string> = ref<string>("")
  filter: Ref<Filter> = ref<Filter>(new Filter())
  isStrikedOffSwitchOuts: Ref<boolean> = ref<boolean>(false)

  emitEvents: any | null = null

  isLoading: Ref<boolean> = ref<boolean>(false)
  isExpanded: Ref<boolean> = ref<boolean>(false)

  language = useLanguage()

  companies: Ref<Company[]> = ref<Company[]>([])

  maxToDisplay: number = 10

  currentPage: Ref<number> = ref<number>(1)

  listRef: Ref<HTMLDivElement | null> = ref<HTMLDivElement | null>(null)

  constructor(props: PropsCompaniesCategory, emitEvents: any) {
    this.emitEvents = emitEvents

    this.setDataFromProps(props)
    this.fetchData()
  }

  setListRef(listRef: HTMLDivElement | null): void {
    this.listRef.value = listRef
  }

  setDataFromProps(props: PropsCompaniesCategory): void {
    this.startsWith.value = props.startsWith
    this.filter.value = props.filter
    this.isStrikedOffSwitchOuts.value = props.isStrikedOffSwitchOuts

    this.currentPage.value = 1
  }

  async fetchData(): Promise<void> {
    if (this.isLoading.value) {
      return
    }

    this.filter.value.startsWith = this.startsWith.value
    this.filter.value.isStrikedOffSwitchOuts = this.isStrikedOffSwitchOuts.value
    if (this.isStrikedOffSwitchOuts.value) {
      this.filter.value.startsWith = null
    }

    this.isLoading.value = true

    try {
      let repository = useCompanyStore()
      let response = await repository.fetchForSdnbhdPages(this.filter.value)

      this.companies.value = response.map((d: any) => {
        return new Company(d)
      })
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForFetchAll()
        error.handle()
      }
    } finally {
      this.isLoading.value = false
    }
  }

  goToPage(page: number): void {
    this.currentPage.value = page
  }

  onCompanyClicked(companyId: string): void {
    let router = useRouter()
    router.push(`/sdnbhds/${companyId}`)
  }

  onExpandClicked(): void {
    let emitMessage = !this.isExpanded.value ? "expanded" : "collapsed"
    this.emitEvents(emitMessage)

    setTimeout(() => {
      this.isExpanded.value = !this.isExpanded.value
      if (this.listRef.value) {
        this.listRef.value.scrollIntoView({
          behavior: "smooth",
          block: "start",
        })
      }
    }, 500)
  }

  onCollapseClicked(): void {
    this.isExpanded.value = false
  }

  get totalRecords(): number {
    return this.companies.value.length
  }

  get totalPages(): number {
    if (this.companies.value.length <= 0) {
      return 1
    }

    let numberOfPages = Math.ceil(this.totalRecords / this.maxToDisplay)

    if (numberOfPages <= 0) {
      return 1
    }

    return numberOfPages
  }

  get filteredCompanies(): Company[] {
    //Filter: sort by favourites, hide the ones to hide
    return this.companies.value
      .filter((c: Company) => {
        if (this.isStrikedOffSwitchOuts.value) {
          return c.hasStrikedOut || c.hasStrikedOut
        }

        if (this.startsWith.value === "#") {
          return /^[^a-zA-Z]/.test(c.name)
        }

        return !c.hasStrikedOut && !c.hasSwitchedOut
      })
      .filter((c: Company) => {
        if (StringUtil.isNullOrEmpty(this.filter.value.searchText)) {
          return true
        }

        return (
          StringUtil.contains(c.name, this.filter.value.searchText ?? "") ||
          StringUtil.contains(c.registrationNumberNew, this.filter.value.searchText ?? "") ||
          StringUtil.contains(c.registrationNumberOld, this.filter.value.searchText ?? "")
        )
      })
  }

  get companiesOnPage(): Company[] {
    let startIndex = (this.currentPage.value - 1) * this.maxToDisplay
    let endIndex = startIndex + this.maxToDisplay

    if (endIndex >= this.filteredCompanies.length) {
      endIndex = this.filteredCompanies.length - 1
    }

    return this.filteredCompanies.slice(startIndex, endIndex)
  }

  get tablePaginationProps(): PropsTablePagination {
    let filterForTable = new Filter()
    filterForTable.page = this.currentPage.value
    filterForTable.totalRecords = this.totalRecords
    filterForTable.totalPages = this.totalPages

    return new PropsTablePagination(filterForTable)
  }

  get hasMore(): boolean {
    return this.filteredCompanies.length > 5
  }

  get expandForMoreLabel(): string {
    return this.language.isMalay() ? "Papar Semua" : "View All"
  }
}
