import { PageController } from "./PageController"
import { PropsBreadCrumb, PropsBreadCrumbItem } from "../props/PropsBreadCrumb"
import { PropsTableFilter, PropsDataDateFilter, PropsDataOrders } from "../props/PropsTableFilter"
import { StringUtil } from "../utils/String"

export class PageUsersController extends PageController {
  constructor() {
    super("All Users", "Manage Your Client Details in One Place", "Users Page")
  }

  get breadCrumbProps(): PropsBreadCrumb {
    return new PropsBreadCrumb([
      new PropsBreadCrumbItem("Users", ""),
      new PropsBreadCrumbItem("All Registered Users", ""),
    ])
  }

  get sortOrderLabel(): string {
    return "By Z/A"
  }

  get propsDataOrders(): PropsDataOrders[] {
    return [new PropsDataOrders(this.sortOrderLabel, "asc"), new PropsDataOrders("Show Demo", "false")]
  }

  get tableFilterProps(): PropsTableFilter {
    return new PropsTableFilter(
      false,
      "",
      false,
      this.propsDataOrders,
      false,
      new PropsDataDateFilter("", "", ""),
      true
    )
  }
}
