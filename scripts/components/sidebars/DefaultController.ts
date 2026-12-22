import { PageSidebar, Sidebar, SidebarGroup } from "~/scripts/constants/Sidebar"
import _ from "lodash"

export class DefaultController {
  sidebarGroups: Ref<SidebarGroup[]> = ref<SidebarGroup[]>(PageSidebar.ITEMS)
  emitEvents: any | null = null

  isCollapsed: Ref<boolean> = ref<boolean>(false)

  pendingCounts: Ref<any> = ref<any>({})

  constructor(emitEvents: any) {
    this.emitEvents = emitEvents

    this.fetchPendingCounts()
  }

  async fetchPendingCounts(): Promise<void> {
    try {
      let repository = useAdminToDoStore()
      let response = await repository.fetchPendingCounts()

      this.pendingCounts.value = _.cloneDeep(response.data)
    } catch (e) {
      console.error(e)
    }
  }

  onGroupClicked(sidebarGroup: SidebarGroup): void {
    sidebarGroup.isExpanded = true

    this.sidebarGroups.value.forEach((sbg: SidebarGroup) => {
      if (sbg.labelEn !== sidebarGroup.labelEn) {
        sbg.isExpanded = false
        return
      }
    })
  }

  onBurgerClicked(): void {
    this.isCollapsed.value = !this.isCollapsed.value

    this.emitEvents(this.isCollapsed.value ? "collapsed" : "expanded")
  }

  get liveSidebarGroups(): SidebarGroup[] {
    return this.sidebarGroups.value.map((sbg: SidebarGroup) => {
      let hasPendings = false
      sbg.items.forEach((sb: Sidebar) => {
        sb.hasPending = false

        if (this.pendingCounts.value[sb.target] !== undefined && this.pendingCounts.value[sb.target] !== null) {
          sb.hasPending = this.pendingCounts.value[sb.target] > 0
        }

        if (sb.hasPending) {
          hasPendings = true
        }
      })

      sbg.hasPendings = hasPendings

      return sbg
    })
  }
}
