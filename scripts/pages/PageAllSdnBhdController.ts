import { PageController } from "~/scripts/pages/PageController"
import { PropsBreadCrumb, PropsBreadCrumbItem } from "../props/PropsBreadCrumb"
import { PropsTableFilter, PropsDataDateFilter, PropsDataOrders } from "../props/PropsTableFilter"

export class PageAllSdnBhdController extends PageController {
  searchText: Ref<string> = ref<string>("")
  sortOrder: Ref<string> = ref<string>("asc")
  isIncludeDemo: Ref<boolean> = ref<boolean>(false)
  isSdnBhdSelected: Ref<boolean> = ref<boolean>(false)
  isOverdueAnnualReturn: Ref<boolean> = ref<boolean>(false)
  selectedStartWith: Ref<string> = ref<string>("")

  constructor() {
    let title: string = "Admin Dashboard - iCompany Malaysia"
    let description: string = "Admin Dashboard"

    super(title, description, "All Sdn Bhd")
  }

  onSearchInput(searchInput: string): void {
    this.searchText.value = searchInput
  }

  onSortOrderChanged(data: PropsDataOrders): void {
    if (data.orderColumn === this.sortOrderLabel) {
      this.sortOrder.value = data.sortOrder ? "desc" : "asc"
      return
    }

    if (data.orderColumn === "Show Demo") {
      this.isIncludeDemo.value = data.sortOrder ? true : false
      return
    }

    if (data.orderColumn === "Pending Annual Returns") {
      this.isOverdueAnnualReturn.value = data.sortOrder ? true : false
    }
  }

  onSdnBhdSelected(): void {
    this.isSdnBhdSelected.value = true
  }

  onSdnBhdUnselected(): void {
    this.isSdnBhdSelected.value = false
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
    return new PropsBreadCrumb([new PropsBreadCrumbItem("Companies", ""), new PropsBreadCrumbItem("All", "")])
  }

  get sortOrderLabel(): string {
    return this.sortOrder.value === "asc" ? "By A/Z" : "By Z/A"
  }

  get propsDataOrders(): PropsDataOrders[] {
    return [
      new PropsDataOrders(this.sortOrderLabel, "asc"),
      new PropsDataOrders("Show Demo", "false"),
      // new PropsDataOrders("Pending Annual Returns", "false"),
    ]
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
