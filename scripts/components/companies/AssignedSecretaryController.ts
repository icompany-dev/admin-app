import { CompanySecretaryLicenseType } from "~/scripts/constants/CompanySecretary"
import { Error } from "~/scripts/library/Error"
import { Toast } from "~/scripts/library/Toast"
import { CompanyAssignedSecretary } from "~/scripts/models/CompanyAssignedSecretary"
import type { PropsCompanyAssignedSecretary } from "~/scripts/props/PropsCompanyAssignedSecretary"
import { SelectOption } from "~/scripts/types/SelectOption"
import { StringUtil } from "~/scripts/utils/String"

export class AssignedSecretaryController {
  companyId: Ref<string> = ref<string>("")
  assignedSecretary: Ref<CompanyAssignedSecretary> = ref<CompanyAssignedSecretary>(new CompanyAssignedSecretary())
  originalData: Ref<CompanyAssignedSecretary> = ref<CompanyAssignedSecretary>(new CompanyAssignedSecretary())

  emitEvents: any | null = null

  isEditingData: Ref<boolean> = ref<boolean>(false)
  isUpdating: Ref<boolean> = ref<boolean>(false)

  language = useLanguage()
  time = useLocalTime()
  dayjs = useDayjs()

  constructor(props: PropsCompanyAssignedSecretary, emitEvents: any) {
    this.emitEvents = emitEvents

    this.setDataFromProps(props)
  }

  setDataFromProps(props: PropsCompanyAssignedSecretary): void {
    this.companyId.value = props.companyId
    this.assignedSecretary.value = new CompanyAssignedSecretary(props.assignedSecretary)

    this.originalData.value = new CompanyAssignedSecretary(this.assignedSecretary.value)
  }

  onEditClicked(): void {
    this.isEditingData.value = true

    this.originalData.value = new CompanyAssignedSecretary(this.assignedSecretary.value)
  }

  onCancelEdit(): void {
    this.isEditingData.value = false

    this.assignedSecretary.value = new CompanyAssignedSecretary(this.originalData.value)
  }

  async onSaveClicked(): Promise<void> {
    if (!this.isEditingData.value || this.isUpdating.value) {
      return
    }

    this.isUpdating.value = true

    try {
      if (StringUtil.isNullOrEmpty(this.assignedSecretary.value.id)) {
        this.assignedSecretary.value.companyId = this.companyId.value
        await this.assignedSecretary.value.create(useCompanyAssignedSecretaryStore())
      } else {
        await this.assignedSecretary.value.update(useCompanyAssignedSecretaryStore())
      }

      let toastTitle = this.language.isMalay()
        ? "Maklumat Setiausaha Syarikat telah dikemaskini."
        : "The Details of Company Secretary is Updated."
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.isEditingData.value = false
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUpdating.value = false
    }
  }

  get identificationType(): string {
    let type = this.assignedSecretary.value.identificationType === "ic" ? "MYKAD" : "Passport"
    return this.language.isMalay() ? `No. ${type}` : `${type} No.`
  }

  get licenseOptions(): SelectOption[] {
    let keys: Array<keyof typeof CompanySecretaryLicenseType> = Object.keys(CompanySecretaryLicenseType) as Array<
      keyof typeof CompanySecretaryLicenseType
    >

    return keys.map((k: keyof typeof CompanySecretaryLicenseType) => {
      return new SelectOption(k.toLowerCase(), k.toLowerCase(), CompanySecretaryLicenseType[k])
    })
  }

  get licenseType(): string {
    if (StringUtil.isNullOrEmpty(this.assignedSecretary.value.licenseType)) {
      return this.language.isMalay() ? "TIDAK DIETAPKAN" : "NOT SET"
    }

    let key = this.assignedSecretary.value.licenseType as keyof typeof CompanySecretaryLicenseType

    return CompanySecretaryLicenseType[key] ?? CompanySecretaryLicenseType.Others
  }
}
