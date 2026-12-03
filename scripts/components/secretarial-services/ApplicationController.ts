import { Company } from "~/scripts/models/Company"
import { PropsAttachedNotes } from "~/scripts/props/PropsAttachedNotes"
import type { PropsSecretarialService } from "~/scripts/props/PropsSecretarialService"
import { StringUtil } from "~/scripts/utils/String"

export class ApplicationController {
  company = ref<Company>(new Company())
  emitEvents: any | null = null

  target: Ref<string> = ref<string>("")
  targetId: Ref<string> = ref<string>("")

  language = useLanguage()

  constructor(props: PropsSecretarialService, emitEvents: any) {
    this.emitEvents = emitEvents

    this.setDataFromProps(props)
  }

  setDataFromProps(props: PropsSecretarialService): void {
    this.target.value = props.target
    this.targetId.value = props.applicationId
  }

  onCompanyUpdated(company: Company): void {
    this.company.value = new Company(company)
  }

  get companyName(): string {
    return this.company.value.getFullName()
  }

  get registrationNumber(): string {
    return `${this.company.value.registrationNumberNew} (${this.company.value.registrationNumberOld})`
  }

  get isLoading(): boolean {
    return StringUtil.isNullOrEmpty(this.company.value.id)
  }

  get loaderLabel(): string {
    return this.language.isMalay() ? "Sedang Memaut" : "Retrieving the"
  }

  get loaderSublabel(): string {
    return this.language.isMalay() ? "Permohonan" : "Application"
  }

  get sdnbhdLink(): string {
    return `${window.location.origin}/sdnbhds/${this.company.value.id}`
  }

  get attachedNotesProps(): PropsAttachedNotes {
    return new PropsAttachedNotes(this.target.value, this.targetId.value)
  }
}
