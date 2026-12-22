import { Filter } from "~/scripts/library/Filter"
import { Error } from "~/scripts/library/Error"
import { PropsTablePagination } from "~/scripts/props/PropsTablePagination"
import { TableDataFetcher } from "~/scripts/library/TableDataFetcher"
import { StringUtil } from "~/scripts/utils/String"
import { User } from "~/scripts/models/User"
import { PropsSendEmail } from "~/scripts/props/PropsSendEmail"
import { PropsUserDetail } from "~/scripts/props/PropsUserDetail"
import { UserDetail } from "~/scripts/models/UserDetail"

export class AllController {
  tableDataFetcher = ref<TableDataFetcher<User>>(new TableDataFetcher(User, useUserStore()))

  language = useLanguage()
  time = useLocalTime()

  filter = ref<Filter>(new Filter())

  emitEvents: any | null = null

  isGeneratingMagicLink: Ref<boolean> = ref<boolean>(false)
  selectedUser: Ref<User | null> = ref<User | null>(null)

  sendEmailRef: any | null = null
  userProfileDrawerRef: any | null = null
  userDetailDrawerRef: any | null = null

  constructor(emitEvents: any) {
    this.emitEvents = emitEvents

    this.tableDataFetcher.value.filter.take = 30
    this.tableDataFetcher.value.filter.takeAll = false
    this.tableDataFetcher.value.filter.orderBy = "name"
    this.tableDataFetcher.value.filter.sortOrder = "asc"

    this.tableDataFetcher.value.fetchData()
  }

  setSendEmailRef(sendEmailRef: any | null): void {
    this.sendEmailRef = sendEmailRef
  }

  setUserProfileDrawerRef(userProfileDrawerRef: any | null): void {
    this.userProfileDrawerRef = userProfileDrawerRef
  }

  setUserDetailDrawerRef(userDetailDrawerRef: any | null): void {
    this.userDetailDrawerRef = userDetailDrawerRef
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

  hasCompletedEkyc(user: User): boolean {
    return !StringUtil.isNullOrEmpty(user.detail?.identification ?? "")
  }

  async generateMagicLink(user: User): Promise<void> {
    if (this.isGeneratingMagicLink.value || this.selectedUser.value !== null) {
      return
    }

    this.isGeneratingMagicLink.value = true
    this.selectedUser.value = user
    try {
      let repository = useUserStore()
      let response = await repository.generateMagicLink(user.id)
      let magicLinkId = response?.data?.magic_link_id ?? response?.magic_link_id

      window.open(`https://cosec.icompany.my/login/${magicLinkId}`, "_blank")
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.title = this.language.isMalay()
          ? "Kami menghadapi masalah yang tidak disangka."
          : "We faced an unexpected error to generate the magic link."
        error.message = this.language.isMalay() ? "Sila cuba sebentar lagi." : "Please try again later."
        error.type = Error.ERROR_TYPE_API

        error.handle()
      }
    } finally {
      this.isGeneratingMagicLink.value = false
      this.selectedUser.value = null
    }
  }

  isGeneratingMagicLinkFor(user: User): boolean {
    return this.selectedUser.value?.id === user.id && this.isGeneratingMagicLink.value
  }

  onSendEmailClicked(user: User): void {
    this.selectedUser.value = user

    if (this.sendEmailRef) {
      this.sendEmailRef.show()
    }
  }

  onSendEmailClosed(): void {
    this.selectedUser.value = null
  }

  onViewProfileClicked(user: User): void {
    this.selectedUser.value = user

    if (this.userDetailDrawerRef) {
      this.userDetailDrawerRef.show()
    }
  }

  onUserUpdated(user: User): void {
    let matchedUserIndex = this.tableDataFetcher.value.data.findIndex((u: User) => {
      return u.id === user.id
    })

    if (matchedUserIndex < 0) {
      return
    }

    this.tableDataFetcher.value.data[matchedUserIndex] = new User(user)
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

  get sendEmailProps(): PropsSendEmail {
    let props = new PropsSendEmail()
    props.recipients = [this.selectedUser.value?.email ?? ""]
    return props
  }

  get userForProfileDrawer(): User {
    return this.selectedUser.value ?? new User()
  }

  get drawerUserDetailsProps(): PropsUserDetail {
    return new PropsUserDetail(
      this.selectedUser.value ?? new User(),
      this.selectedUser.value?.detail ?? new UserDetail()
    )
  }
}
