import { Error } from "~/scripts/library/Error"
import { Filter } from "~/scripts/library/Filter"
import { Company } from "~/scripts/models/Company"
import { SelectOption } from "~/scripts/types/SelectOption"
import { ObjectUtil } from "~/scripts/utils/Object"
import { StringUtil } from "~/scripts/utils/String"

export class CompanySearchableDropdownController {
  companies: Ref<Company[]> = ref<Company[]>([])

  emitEvents: any | null = null

  isFetchingCompanies: Ref<boolean> = ref<boolean>(false)
  searchText: Ref<string> = ref<string>("")

  isShowDropdown: Ref<boolean> = ref<boolean>(false)
  isShowSearchBar: Ref<boolean> = ref<boolean>(false)

  language = useLanguage()

  dropdownRef: any | null = null

  constructor(props: any, emitEvents: any) {
    this.emitEvents = emitEvents

    this.fetchCompanies()
  }

  setDropdownRef(dropdownRef: any): void {
    this.dropdownRef = dropdownRef
  }

  async fetchCompanies(): Promise<void> {
    if (this.isFetchingCompanies.value) {
      return
    }

    this.isFetchingCompanies.value = true
    try {
      let repository = useCompanyStore()
      let filter = new Filter()
      filter.takeAll = true

      let response = await repository.fetchCompact(filter.getSlug())

      let companies = response.map((c: any) => {
        return new Company(c)
      })

      this.companies.value = ObjectUtil.sort<Company>(companies, "name", "asc")
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.type = Error.ERROR_TYPE_DATA
        error.title = this.language.isMalay()
          ? "Kami menghadapi masalah untuk memaut senarai syarikat."
          : "We encountered an error to retrieve the list of companies."
        error.message = this.language.isMalay()
          ? "Sila muat semula halaman ini."
          : "Please refresh the page and try again later."
        error.handle()
      }
    } finally {
      this.isFetchingCompanies.value = false
    }
  }

  onIconClicked(): void {
    this.searchText.value = ""
    this.isShowSearchBar.value = false
    this.isShowDropdown.value = !this.isShowDropdown.value
  }

  hide(): void {
    this.searchText.value = ""
    this.isShowDropdown.value = false
    this.isShowSearchBar.value = false
  }

  onOptionClicked(id: string): void {
    this.emitEvents("selected", id)
  }

  onSearchIconClicked(): void {
    this.searchText.value = ""
    this.isShowDropdown.value = false
    this.isShowSearchBar.value = !this.isShowSearchBar.value
  }

  handleClickOutside(event: MouseEvent | TouchEvent): void {
    if (!this.dropdownRef) {
      return
    }

    if (this.dropdownRef.contains(event.target as Node)) {
      return
    }

    this.hide()
  }

  getOptionsForAlphabet(alphabet: string): SelectOption[] {
    if (this.isFetchingCompanies.value) {
      return [
        new SelectOption("", "", "<i class='fa-solid fa-spinner fa-spin'></i> Retrieving List of Companies", true),
      ]
    }

    let filteredCompanies = this.companyOptions.filter((so: SelectOption) => {
      if (alphabet === "#") {
        return /^\d/.test(so.label)
      }

      return so.label.startsWith(alphabet)
    })

    if (filteredCompanies.length <= 0) {
      return []
    }

    return filteredCompanies
  }

  get companyOptions(): SelectOption[] {
    if (this.isFetchingCompanies.value) {
      return [
        new SelectOption("", "", "<i class='fa-solid fa-spinner fa-spin'></i> Retrieving List of Companies", true),
      ]
    }

    return this.companies.value
      .filter((c: Company) => {
        if (StringUtil.isNullOrEmpty(this.searchText.value)) {
          return true
        }

        return StringUtil.contains(c.name, this.searchText.value)
      })
      .map((c: Company) => {
        return new SelectOption(c.id, c.id, c.name, false)
      })
  }

  get alphabetsList(): string[] {
    if (this.isFetchingCompanies.value) {
      return ["."]
    }

    let alphabets = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i))

    return ["#", ...alphabets]
  }

  get isShowCompanyList(): boolean {
    if (this.isShowDropdown.value) {
      return true
    }

    return (
      this.isShowSearchBar.value && !StringUtil.isNullOrEmpty(this.searchText.value) && this.companyOptions.length > 0
    )
  }
}
