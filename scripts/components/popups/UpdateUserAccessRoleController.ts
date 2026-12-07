import { Error } from "~/scripts/library/Error"
import { Toast } from "~/scripts/library/Toast"
import { Director } from "~/scripts/models/Director"
import { Shareholder } from "~/scripts/models/Shareholder"
import { UserAccessRole } from "~/scripts/models/UserAccessRole"
import { SelectOption } from "~/scripts/types/SelectOption"
import { StringUtil } from "~/scripts/utils/String"
import { BasePopupController } from "./BasePopupController"

export class UpdateUserAccessRoleController extends BasePopupController {
  userAccessRole: Ref<UserAccessRole> = ref<UserAccessRole>(new UserAccessRole())

  companyId: Ref<string> = ref<string>("")
  directors: Ref<Director[]> = ref<Director[]>([])
  shareholders: Ref<Shareholder[]> = ref<Shareholder[]>([])

  selectedShareholderIds: Ref<string[]> = ref<string[]>([])
  selectedDirectorIds: Ref<string[]> = ref<string[]>([])

  isSubmitting: Ref<boolean> = ref<boolean>(false)

  constructor(userAccessRole: UserAccessRole, companyId: string, emitEvents: any) {
    super(emitEvents)

    this.setUserAccessRole(userAccessRole)
    this.setCompanyId(companyId)
  }

  setUserAccessRole(userAccessRole: UserAccessRole): void {
    this.userAccessRole.value = new UserAccessRole(userAccessRole)

    this.selectedDirectorIds.value = this.userAccessRole.value.selectedDirectorIds
    this.selectedShareholderIds.value = this.userAccessRole.value.selectedShareholderIds
  }

  async setCompanyId(companyId: string): Promise<void> {
    this.companyId.value = companyId

    await Promise.allSettled([this.fetchDirectors(), this.fetchShareholders()])
  }

  async fetchDirectors(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

    try {
      this.directors.value = []

      let repository = useDirectorStore()
      let response = await repository.fetchAllForCompany(this.companyId.value)
      this.directors.value = response.map((d: any) => {
        return new Director(d)
      })
    } catch (e) {
      this.directors.value = []
    }
  }

  async fetchShareholders(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

    try {
      this.shareholders.value = []

      let repository = useShareholderStore()
      let response = await repository.fetchAllForCompany(this.companyId.value)
      this.shareholders.value = response.map((d: any) => {
        return new Shareholder(d)
      })
    } catch (e) {
      this.shareholders.value = []
    }
  }

  onSignOptionClicked(option: SelectOption): void {
    let isDirector = StringUtil.contains(option.id as string, "director")
    if (option.isSelected) {
      if (isDirector) {
        this.selectedDirectorIds.value = this.selectedDirectorIds.value.filter((s: string) => {
          return s !== option.value
        })
      } else {
        this.selectedShareholderIds.value = this.selectedShareholderIds.value.filter((s: string) => {
          return s !== option.value
        })
      }
    } else {
      if (isDirector) {
        this.selectedDirectorIds.value.push(option.value as string)
      } else {
        this.selectedShareholderIds.value.push(option.value as string)
      }
    }
  }

  isDirectorSelected(directorId: string): boolean {
    return this.selectedDirectorIds.value.includes(directorId)
  }

  isShareholderSelected(shareholderId: string): boolean {
    return this.selectedShareholderIds.value.includes(shareholderId)
  }

  async onProceedClicked(): Promise<void> {
    if (this.isSubmitting.value) {
      return
    }

    try {
      this.isSubmitting.value = true

      if (this.userAccessRole.value.canSignOnBehalf) {
        this.userAccessRole.value.selectedDirectorIds = this.selectedDirectorIds.value
        this.userAccessRole.value.selectedShareholderIds = this.selectedShareholderIds.value
      } else {
        this.userAccessRole.value.selectedDirectorIds = []
        this.userAccessRole.value.selectedShareholderIds = []
      }
      await this.userAccessRole.value.update(useUserAccessRoleStore())

      let toastTitle = this.language.isMalay()
        ? "Akses Pegawai telah dikemaskini."
        : "The access for the Officer is updated."
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.emitEvents("updated", this.userAccessRole.value)

      if (this.popupRef) {
        this.popupRef.hide()
      }
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isSubmitting.value = false
    }
  }

  get cta(): string {
    return this.language.isMalay() ? "Ingin teruskan?" : "Would you like to continue?"
  }

  get title(): string {
    return this.language.isMalay() ? "Notis Penting!" : "Important Notice!"
  }

  get heading(): string {
    return this.language.isMalay() ? "Kemas Kini Akses Pegawai" : "Update Officer Access"
  }

  get nameLabel(): string {
    return this.language.isMalay() ? "Nama Pegawai" : "Name of the Officer"
  }

  get name(): string {
    return this.userAccessRole.value.user.name
  }

  get emailLabel(): string {
    return this.language.isMalay() ? "Emel" : "Email"
  }

  get email(): string {
    return this.userAccessRole.value.getUserEmail()
  }

  get canUseTokenLabel(): string {
    if (!this.userAccessRole.value.canUseToken) {
      return this.language.isMalay()
        ? "Pegawai ini <b>tidak boleh</b> guna token syarikat."
        : "This Officer <b>cannot</b> use company tokens."
    }

    return this.language.isMalay()
      ? "Pegawai ini <b>boleh</b> guna token syarikat."
      : "This Officer <b>can</b> use company tokens."
  }

  get canSignOnBehalfLabel(): string {
    if (!this.userAccessRole.value.canSignOnBehalf) {
      return this.language.isMalay()
        ? "Pegawai ini <b>tidak boleh</b> menandatangan bagi pihak sesiapa."
        : "This Officer <b>cannot</b> sign on behalf of the Directors and/or Shareholders."
    }

    return this.language.isMalay()
      ? "Pegawai ini <b>boleh</b> menandatangan bagi pihak berikut :"
      : "This Officer <b>can</b> sign on behalf of the following :"
  }

  get canProceed(): boolean {
    if (this.userAccessRole.value.canSignOnBehalf) {
      if (
        this.userAccessRole.value.selectedDirectorIds.length <= 0 &&
        this.userAccessRole.value.selectedShareholderIds.length <= 0
      ) {
        return false
      }
    }

    return true
  }

  get optionsToSignOnBehalf(): SelectOption[] {
    let options: SelectOption[] = []

    options.push(new SelectOption("", "", this.language.isMalay() ? "Pengarah" : "Directors", true))
    this.directors.value.forEach((d: Director) => {
      options.push(
        new SelectOption(`director-${d.id}`, d.id, d.name.toUpperCase(), false, this.isDirectorSelected(d.id))
      )
    })

    options.push(new SelectOption("", "", this.language.isMalay() ? "Pemegang Saham" : "Shareholders", true))
    this.shareholders.value.forEach((s: Shareholder) => {
      options.push(
        new SelectOption(
          `shareholder-${s.id}`,
          s.id,
          s.fullName().toUpperCase(),
          false,
          this.isShareholderSelected(s.id)
        )
      )
    })

    return options
  }
}
