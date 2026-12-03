// import { DrawerController } from "../drawers/DrawerController"
import { CurrentUser } from "~/scripts/utils/CurrentUser"
import { User } from "~/scripts/models/User"
import { UserProfileTab } from "~/scripts/constants/UserProfile"
import { BaseDrawerController } from "./BaseDrawerController"

export class UserProfileController extends BaseDrawerController {
  activeTab: Ref<string> = ref<string>("")
  currentUser = ref<User>(new User())

  userProfileRef: any | null = null
  discardPopupRef: any | null = null

  eventManager = useEventManagerStore()

  constructor(emitEvents: any | null) {
    super(emitEvents)
    // this.fetchUser()
  }

  setUser(user: User): void {
    this.currentUser.value = new User(user)
  }

  setUserProfileRef(userProfileRef: any | null): void {
    this.userProfileRef = userProfileRef
  }

  setDiscardPopupRef(discardPopupRef: any | null): void {
    this.discardPopupRef = discardPopupRef
  }

  async handleEventManagerChanges(): Promise<void> {
    if (this.eventManager.isShowUserProfilePostEKYC) {
      // clear the data so that it will be fresh data
      let repository = useUserStore()
      repository.user = null
      await this.fetchUser()
      this.openDrawer()
      this.eventManager.setIsShowUserProfilePostEKYC(false)
    }
  }

  handleEventManagerOpenProfileDrawer(): void {
    if (this.eventManager.isShowUserProfile) {
      this.openDrawer()
      this.eventManager.setIsShowUserProfile(false)
      this.activeTab.value = UserProfileTab.Profile
    }
  }

  handleEventManagerOpenPortfolioDrawer(): void {
    if (this.eventManager.isShowUserPortfolio) {
      this.openDrawer()
      this.eventManager.setIsShowUserPortfolio(false)
      this.activeTab.value = UserProfileTab.Portfolio
    }
  }

  handleEventManagerOpenPreferencesDrawer(): void {
    if (this.eventManager.isShowUserPreferences) {
      this.openDrawer()
      this.eventManager.setIsShowUserPreferences(false)
      this.activeTab.value = UserProfileTab.Preferences
    }
  }

  openDrawer(): void {
    this.activeTab.value = "profile"
    this.show()
  }

  attemptCloseDrawer(): void {
    if (this.userProfileRef && this.userProfileRef.hasUnsavedChanges()) {
      this.discardPopupRef.show()
      return
    }

    this.closeDrawer()
  }

  closeDrawer(): void {
    this.hide()
    this.activeTab.value = ""
  }

  async fetchUser(): Promise<void> {
    this.currentUser.value = await CurrentUser.get()
  }

  onClickTab(tab: string): void {
    this.activeTab.value = tab
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape" && this.isShowing.value) {
      this.attemptCloseDrawer()
    }
  }

  onDiscardChanges(): void {
    this.userProfileRef.onCancelSave()
    this.closeDrawer()
  }

  isTabActive(tab: string): boolean {
    return this.activeTab.value === tab
  }

  getDrawerClass(): string {
    return this.activeTab.value
  }

  preferencesLabel(): string {
    return this.language.isMalay() ? `Keutamaan` : `Preferences`
  }

  portfolioLabel(): string {
    return this.language.isMalay() ? `Portfolio` : `Portfolio`
  }

  profileLabel(): string {
    return this.language.isMalay() ? `Profil` : `Profile`
  }

  setDataFromProps(data: any): void {}

  resetValues(): void {}

  async onProceedClicked(): Promise<void> {
    //
  }

  get drawerTitle(): string {
    return ""
  }
}
