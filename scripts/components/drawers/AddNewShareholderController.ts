import type { PropsAddNewShareholder } from "~/scripts/props/PropsAddNewShareholder"
import { BaseDrawerController } from "./BaseDrawerController"
import { Shareholder } from "~/scripts/models/Shareholder"
import { User } from "~/scripts/models/User"
import { StringUtil } from "~/scripts/utils/String"
import { Error } from "~/scripts/library/Error"
import { Toast } from "~/scripts/library/Toast"
import { PropsSendEmail } from "~/scripts/props/PropsSendEmail"

export class AddNewShareholderController extends BaseDrawerController {
  companyId: Ref<string> = ref<string>("")
  companyName: Ref<string> = ref<string>("")
  directorEmails: Ref<string[]> = ref<string[]>([])
  shareholderEmails: Ref<string[]> = ref<string[]>([])

  isSubmitting: Ref<boolean> = ref<boolean>(false)

  shareholder: Ref<Shareholder> = ref<Shareholder>(new Shareholder())
  newUser: Ref<User> = ref<User>(new User())

  name: Ref<string> = ref<string>("")
  defaultPassword: Ref<string> = ref<string>("iCompany2026!!")
  email: Ref<string> = ref<string>("")
  phone: Ref<string> = ref<string>("")

  isEmailShareholderOnComplete: Ref<boolean> = ref<boolean>(false)
  sendEmailRef: any | null = null

  constructor(props: PropsAddNewShareholder, emitEvents: any) {
    super(emitEvents)

    this.setDataFromProps(props)
  }

  setDataFromProps(props: PropsAddNewShareholder): void {
    this.companyId.value = props.companyId
    this.companyName.value = props.companyName
    this.directorEmails.value = props.directorEmails
    this.shareholderEmails.value = props.shareholderEmails

    this.shareholder.value.companyId = this.companyId.value
  }

  setSendEmailRef(sendEmailRef: any): void {
    this.sendEmailRef = sendEmailRef
  }

  resetValues(): void {
    this.companyId.value = ""
    this.companyName.value = ""
    this.shareholder.value = new Shareholder()
    this.newUser.value = new User()
  }

  async onProceedClicked(): Promise<void> {
    if (!this.canProceed) {
      let error = new Error()
      error.isMalay = this.language.isMalay()
      error.setForIncompleteData()
      error.handle()
      return
    }

    if (this.isSubmitting.value || !this.canProceed) {
      return
    }

    this.isSubmitting.value = true
    try {
      // 1. Register the user first
      let userRepository = useUserStore()
      let userResponse = await userRepository.fetchByEmail(this.email.value)

      if (!userResponse) {
        let auth = useAuthStore()
        let registered = await auth.registerNewUser({
          email: this.email.value,
          password: this.defaultPassword.value,
          passwordConfirmation: this.defaultPassword.value,
        })

        if (!registered) {
          let error = new Error()
          error.type = Error.ERROR_TYPE_API
          error.title = this.language.isMalay()
            ? "Ralat berlaku ketika mendaftar Pemegang Saham baharu."
            : "An error encountered when registering the new Shareholder."
          error.message = this.language.isMalay()
            ? "Sila muat semula halaman ini dan cuba sebentar lagi."
            : "Please refresh the page and try again later."
          throw error
        }

        userResponse = await userRepository.fetchByEmail(this.email.value)
      }

      let newUser = new User(userResponse)

      this.shareholder.value.userId = newUser.id

      let shareholderRepository = useShareholderStore()
      await this.shareholder.value.create(shareholderRepository)

      if (!StringUtil.isNullOrEmpty(this.shareholder.value.id)) {
        let toastTitle = this.language.isMalay()
          ? "Pemegang Saham Baharu telah ditambah ke Syarikat."
          : "New Shareholder is added to the Company."
        let toastMessage = this.language.isMalay() ? "" : ""
        let toast = new Toast(toastTitle, toastMessage)
        toast.success()

        this.emitEvents("newShareholder", this.shareholder.value)

        if (this.isEmailShareholderOnComplete.value && this.sendEmailRef) {
          this.sendEmailRef.show()
        }

        this.hide()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForCUD()
        throw error
      }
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
      this.isSubmitting.value = false
    }
  }

  get drawerTitle(): string {
    return this.language.isMalay()
      ? `Tambah Pemegang Saham Baharu ke ${this.companyName.value}`
      : `Add New Shareholder to ${this.companyName.value}`
  }

  get canProceed(): boolean {
    return (
      this.shareholder.value.canSubmit &&
      !StringUtil.isNullOrEmpty(this.name.value) &&
      !StringUtil.isNullOrEmpty(this.defaultPassword.value) &&
      !StringUtil.isNullOrEmpty(this.email.value) &&
      !StringUtil.isNullOrEmpty(this.phone.value)
    )
  }

  get sendEmailProps(): PropsSendEmail {
    let props = new PropsSendEmail()
    props.recipients = [this.email.value]
    props.directorEmails = this.directorEmails.value
    props.shareholderEmails = this.shareholderEmails.value

    return props
  }
}
