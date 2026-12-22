import { Error } from "~/scripts/library/Error"
import { Filter } from "~/scripts/library/Filter"
import { Toast } from "~/scripts/library/Toast"
import { Company } from "~/scripts/models/Company"
import { User } from "~/scripts/models/User"
import type { PropsCompaniesCategory } from "~/scripts/props/PropsCompaniesCategory"
import { PropsTablePagination } from "~/scripts/props/PropsTablePagination"
import { CurrentUser } from "~/scripts/utils/CurrentUser"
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

  user: Ref<User> = ref<User>(new User())
  favouriteCompanies: Ref<string[]> = ref<string[]>([])
  hiddenCompanies: Ref<string[]> = ref<string[]>([])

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

    this.user.value = await CurrentUser.get()
    this.setFavouriteCompanies()
    this.setHiddenCompanies()

    this.filter.value.startsWith = this.startsWith.value
    this.filter.value.isStrikedOffSwitchOuts = this.isStrikedOffSwitchOuts.value
    if (this.isStrikedOffSwitchOuts.value) {
      this.filter.value.startsWith = ""
    }

    if (this.startsWith.value === "" && !this.isStrikedOffSwitchOuts.value) {
      this.filter.value.startsWith = "#"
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

  // --- Shared Cookie Helper ---
  private getPreferenceCookie(suffix: string) {
    let config = useRuntimeConfig()
    const cookiePrefix = `${config.public.appName}_${this.user.value.id}`
    const cookieOptions = {
      maxAge: 60 * 60 * 24 * 30,
      sameSite: "lax" as const,
      path: "/", // CRITICAL for S3/Cloudflare sub-routes
      secure: true, // Always true for Cloudflare HTTPS
    }
    return useCookie<string | null>(`${cookiePrefix}_${suffix}`, cookieOptions)
  }

  // --- Favourites ---
  isFavourited(code: string): boolean {
    return this.favouriteCompanies.value.includes(code)
  }

  onStarClicked(code: string): void {
    if (this.isFavourited(code)) {
      this.favouriteCompanies.value = this.favouriteCompanies.value.filter((d: string) => d !== code)

      let title = this.language.isMalay()
        ? "Anda telah membuang satu Syarikat dari senarai ini.."
        : "You have removed a Company from list of favourites."
      let message = this.language.isMalay()
        ? "Klik 'Bintang' untuk tambah semula."
        : "Click on the 'Star' to add it back."
      new Toast(title, message).success()
    } else {
      if (this.favouriteCompanies.value.length === 3) {
        let title = this.language.isMalay()
          ? "Terhad kepada tiga (3) syarikat kegemaran sahaja."
          : "Maximum limit of three (3) favourite companies only."
        let message = this.language.isMalay()
          ? "Sila buang satu pilihan anda untuk teruskan."
          : "Please remove one favourite to continue."

        new Toast(title, message).warning()
        return
      }

      // If it was hidden, unhide it since a favourite cannot be in the hidden list
      if (this.isHidden(code)) {
        this.hiddenCompanies.value = this.hiddenCompanies.value.filter((d: string) => d !== code)
        this.updateHiddenCookie()
      }

      this.favouriteCompanies.value.push(code)

      let title = this.language.isMalay()
        ? "Anda telah pilih Syarikat Kegemeran."
        : "You have selected a Favourite Company."
      let message = this.language.isMalay()
        ? "Maklumat ini disimpan di dalam alat peranti ini sahaja dan akan dibuang jika anda buang cookies."
        : "This preference is stored in this device only and it will be removed if you clear your cookies."
      new Toast(title, message).success()
    }

    this.updateCookie()
  }

  updateCookie(): void {
    let favouriteCookie = this.getPreferenceCookie("companies")
    favouriteCookie.value = this.favouriteCompanies.value.join(",")
  }

  setFavouriteCompanies(): void {
    let favouriteCookie = this.getPreferenceCookie("companies")

    if (favouriteCookie.value !== null && favouriteCookie.value !== undefined) {
      this.favouriteCompanies.value = favouriteCookie.value.split(",").filter((d: string) => {
        return !StringUtil.isNullOrEmpty(d)
      })
    } else {
      this.favouriteCompanies.value = []
    }
  }

  // --- Hidden from View ---
  isHidden(id: string): boolean {
    return this.hiddenCompanies.value.includes(id)
  }

  onHideClicked(code: string): void {
    if (this.isHidden(code)) {
      this.hiddenCompanies.value = this.hiddenCompanies.value.filter((d: string) => d !== code)

      let title = this.language.isMalay() ? "Syarikat telah dipaparkan semula." : "Company is now visible again."
      let message = this.language.isMalay()
        ? "Ia telah dibuang dari senarai tersembunyi."
        : "It has been removed from your hidden list."
      new Toast(title, message).success()
    } else {
      // A favourite cannot be on the hidden list
      if (this.isFavourited(code)) {
        let title = this.language.isMalay()
          ? "Syarikat kegemaran tidak boleh disembunyikan."
          : "A favourite company cannot be hidden."
        let message = this.language.isMalay()
          ? "Sila buang dari senarai kegemaran terlebih dahulu."
          : "Please remove it from favourites first."
        new Toast(title, message).warning()
        return
      }

      this.hiddenCompanies.value.push(code)

      let title = this.language.isMalay()
        ? "Syarikat telah disembunyikan dari paparan."
        : "Company has been hidden from view."
      let message = this.language.isMalay()
        ? "Ia akan dipaparkan di bahagian paling bawah. Maklumat ini disimpan di dalam alat peranti ini sahaja."
        : "It will appear at the bottom of the list. This preference is stored in this device only."
      new Toast(title, message).success()
    }

    this.updateHiddenCookie()
  }

  updateHiddenCookie(): void {
    let hiddenCookie = this.getPreferenceCookie("hidden_companies")
    hiddenCookie.value = this.hiddenCompanies.value.join(",")
  }

  setHiddenCompanies(): void {
    let hiddenCookie = this.getPreferenceCookie("hidden_companies")

    if (hiddenCookie.value !== null && hiddenCookie.value !== undefined) {
      this.hiddenCompanies.value = hiddenCookie.value
        .split(",")
        .filter((d: string) => !StringUtil.isNullOrEmpty(d))
        // Defensive guard: ensure no favourited code leaks into hidden (e.g., stale cookie)
        .filter((d: string) => !this.isFavourited(d))
    } else {
      this.hiddenCompanies.value = []
    }
  }

  isDemoCompany(company: Company): boolean {
    return StringUtil.contains(company.name, "bahtera kelola") || StringUtil.contains(company.name, "neraca dunia")
  }

  private getSortRank(code: string): number {
    if (this.isFavourited(code)) {
      return 0
    }

    if (this.isHidden(code)) {
      return 2
    }

    return 1
  }

  get totalRecords(): number {
    return this.filteredCompanies.length
  }

  get totalPages(): number {
    if (this.filteredCompanies.length <= 0) {
      return 1
    }

    let numberOfPages = Math.ceil(this.totalRecords / this.maxToDisplay)

    if (numberOfPages <= 0) {
      return 1
    }

    return numberOfPages
  }

  get filteredCompanies(): Company[] {
    return this.companies.value
      .filter((c: Company) => {
        if (this.isStrikedOffSwitchOuts.value) {
          return c.hasStrikedOut || c.hasSwitchedOut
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
      .sort((a: Company, b: Company) => {
        return this.getSortRank(a.id) - this.getSortRank(b.id)
      })
  }

  get companiesOnPage(): Company[] {
    let startIndex = (this.currentPage.value - 1) * this.maxToDisplay
    let endIndex = startIndex + this.maxToDisplay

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

  get numberOfCompanies(): string {
    let pluralOrSingular = this.totalRecords > 1 ? "Companies" : "Company"
    return `${this.totalRecords} ${this.language.isMalay() ? "Syarikat" : pluralOrSingular}`
  }
}
