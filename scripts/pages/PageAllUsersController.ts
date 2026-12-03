import { PageController } from "./PageController"
import { PropsBreadCrumb, PropsBreadCrumbItem } from "../props/PropsBreadCrumb"
import { PropsTableFilter, PropsDataDateFilter, PropsDataOrders } from "../props/PropsTableFilter"

export class PageAllUsersController extends PageController {
  searchText: Ref<string> = ref<string>("")
  sortOrder: Ref<string> = ref<string>("asc")
  isIncludeDemo: Ref<boolean> = ref<boolean>(false)

  selectedStartWith: Ref<string> = ref<string>("")

  constructor() {
    super("All Users - iCompany Malaysia", "All Users in iCompany Systems", "All Users")
  }

  onSearchInput(searchInput: string): void {
    this.searchText.value = searchInput
  }

  onSortOrderChanged(data: PropsDataOrders): void {
    if (data.orderColumn === this.sortOrderLabel) {
      this.sortOrder.value = data.sortOrder ? "desc" : "asc"
      return
    }
  }

  onAlphabetClicked(alphabet: string): void {
    if (this.isAlphabetSelected(alphabet)) {
      this.selectedStartWith.value = ""
    } else {
      this.selectedStartWith.value = alphabet
    }
  }

  isAlphabetSelected(alphabet: string): boolean {
    return this.selectedStartWith.value === alphabet
  }

  get breadCrumbProps(): PropsBreadCrumb {
    return new PropsBreadCrumb([new PropsBreadCrumbItem("Users", ""), new PropsBreadCrumbItem("All", "")])
  }

  get sortOrderLabel(): string {
    return this.sortOrder.value === "asc" ? "By A/Z" : "By Z/A"
  }

  get propsDataOrders(): PropsDataOrders[] {
    return [new PropsDataOrders(this.sortOrderLabel, "asc"), new PropsDataOrders("Show Demo", "false")]
  }

  get tableFilterProps(): PropsTableFilter {
    return new PropsTableFilter(
      true,
      this.searchText.value,
      true,
      this.propsDataOrders,
      false,
      new PropsDataDateFilter("", "", ""),
      false
    )
  }

  get alphabetsList(): string[] {
    let alphabets = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i))

    return ["#", ...alphabets]
  }
}
