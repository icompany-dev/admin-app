import type { PropsAddNewShareholder } from "~/scripts/props/PropsAddNewShareholder"
import { BaseDrawerController } from "./BaseDrawerController"
import { Shareholder } from "~/scripts/models/Shareholder"
import { User } from "~/scripts/models/User"
import { StringUtil } from "~/scripts/utils/String"
import { Error } from "~/scripts/library/Error"
import { Toast } from "~/scripts/library/Toast"
import { PropsSendEmail } from "~/scripts/props/PropsSendEmail"
import { SelectOption } from "~/scripts/types/SelectOption"
import { ShareholdingType } from "~/scripts/constants/Shareholder"
import { Company } from "~/scripts/models/Company"

export class AddNewShareholderController extends BaseDrawerController {
  companyId: Ref<string> = ref<string>("")
  companyName: Ref<string> = ref<string>("")
  directorEmails: Ref<string[]> = ref<string[]>([])
  shareholderEmails: Ref<string[]> = ref<string[]>([])

  isSubmitting: Ref<boolean> = ref<boolean>(false)

  shareholder: Ref<Shareholder> = ref<Shareholder>(new Shareholder())
  newUser: Ref<User> = ref<User>(new User())

  repCompanyName: Ref<string> = ref<string>("")
  repCompanyNameType: Ref<string> = ref<string>("sdnbhd")
  repCompanyRegistrationNumberNew: Ref<string> = ref<string>("")
  repCompanyRegistrationNumberOld: Ref<string> = ref<string>("")

  name: Ref<string> = ref<string>("")
  defaultPassword: Ref<string> = ref<string>("iCompany2026!!")
  email: Ref<string> = ref<string>("")
  phone: Ref<string> = ref<string>("")
  dateOfAppointment: Ref<string> = ref<string>("")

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
    this.shareholder.value.type = ShareholdingType.Individual
    this.shareholder.value.representingCompany = new Company()
    this.shareholder.value.representingCompany.nameType = "sdnbhd"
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

  onRepCompanyNameChanged(): void {
    if (!this.shareholder.value.representingCompany) {
      this.shareholder.value.representingCompany = new Company()
    }

    this.shareholder.value.representingCompany.name = this.repCompanyName.value
  }

  onRepCompanyNameTypeChanged(): void {
    if (!this.shareholder.value.representingCompany) {
      this.shareholder.value.representingCompany = new Company()
    }

    this.shareholder.value.representingCompany.nameType = this.repCompanyNameType.value
  }

  onRepCompanyRegistrationNumberNewChanged(): void {
    if (!this.shareholder.value.representingCompany) {
      this.shareholder.value.representingCompany = new Company()
    }

    this.shareholder.value.representingCompany.registrationNumberNew = this.repCompanyRegistrationNumberNew.value
  }

  onRepCompanyRegistrationNumberOldChanged(): void {
    if (!this.shareholder.value.representingCompany) {
      this.shareholder.value.representingCompany = new Company()
    }

    this.shareholder.value.representingCompany.registrationNumberOld = this.repCompanyRegistrationNumberOld.value
  }

  onDateOfAppointmentChanged(): void {
    this.shareholder.value.dateAppointed = this.dateOfAppointment.value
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
      if (StringUtil.isNullOrEmpty(newUser.name)) {
        newUser.name = this.name.value.toUpperCase()
        await newUser.update(userRepository)
      }

      this.shareholder.value.userId = newUser.id

      let shareholderRepository = useShareholderStore()
      await this.shareholder.value.create(shareholderRepository)
      this.shareholder.value.user = new User(newUser)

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
    console.log(this.shareholder.value.canSubmit, "shareholder value")
    return (
      this.shareholder.value.canSubmit &&
      !StringUtil.isNullOrEmpty(this.name.value) &&
      !StringUtil.isNullOrEmpty(this.defaultPassword.value) &&
      !StringUtil.isNullOrEmpty(this.email.value)
    )
  }

  get sendEmailProps(): PropsSendEmail {
    let props = new PropsSendEmail()
    props.recipients = [this.email.value]
    props.directorEmails = this.directorEmails.value
    props.shareholderEmails = this.shareholderEmails.value

    return props
  }

  get typeLabel(): string {
    return this.language.isMalay() ? "Jenis Pemegang Saham" : "Type of Shareholding"
  }

  get typeOptions(): SelectOption[] {
    return [
      new SelectOption(
        ShareholdingType.Individual,
        ShareholdingType.Individual,
        this.language.isMalay() ? "Individu" : "Human Entity"
      ),
      new SelectOption(
        ShareholdingType.Representative,
        ShareholdingType.Representative,
        this.language.isMalay() ? "Badan Korporat" : "Corporate Entity"
      ),
    ]
  }

  get isCorporate(): boolean {
    return this.shareholder.value.isCorporateRepresentative()
  }

  get nameLabel(): string {
    if (this.isCorporate) {
      return this.language.isMalay() ? "Butiran Pemegang Saham Korporat" : "Details of Corporate Shareholder"
    }

    return this.language.isMalay() ? "Nama Pemegang Saham Baharu" : "Name of New Shareholder"
  }

  get nameTypeOptions(): SelectOption[] {
    return [new SelectOption("sdnbhd", "sdnbhd", "SDN BHD"), new SelectOption("", "", "NA")]
  }

  get registrationNumberLabel(): string {
    return this.language.isMalay() ? "No Pendaftaran" : "Registration No"
  }

  get registrationNumberInstructions(): string {
    return this.language.isMalay()
      ? `Anda boleh biarkan ruang ini kosong.<br>
         Jika Badan Korporat ini tidak diperbadankan dalam Malaysia, anda boleh biarkan ruang kedua kosong.`
      : `You can leave this field empty.<br>
         If the Corporate Entity is not incorporated in Malaysia, you can leave the field for registration no in old format blank.`
  }

  get corporateBodyShareholdingCategoryLabel(): string {
    return this.language.isMalay() ? `Kategori Pegangan Saham Badan Korporat` : `Corporate Entity Shareholding Category`
  }

  get shareholdingCategoryOptions(): SelectOption[] {
    return [
      new SelectOption("natives", "Citizens who are Malays and Natives", "Citizens who are Malays and Natives"),
      new SelectOption(
        "non-natives",
        "Citizens who are Non-Malays and Non-Natives",
        "Citizens who are Non-Malays and Non-Natives"
      ),
      new SelectOption("non-citizens", "Non-Citizens", "Non-Citizens"),
      new SelectOption(
        "corp-natives",
        "Bodies corporate controlled by citizens who are Malays and Natives",
        "Bodies corporate controlled by citizens who are Malays and Natives"
      ),
      new SelectOption(
        "corp-non-natives",
        "Bodies corporate controlled by citizens who are Non-Malays and Non-Natives",
        "Bodies corporate controlled by citizens who are Non-Malays and Non-Natives"
      ),
      new SelectOption(
        "corp-non-citizens",
        "Bodies corporate controlled by Non-Citizens",
        "Bodies corporate controlled by Non-Citizens"
      ),
    ]
  }

  get numberOfOrdinarySharesLabel(): string {
    return this.language.isMalay() ? "Saham Biasa" : "Ordinary Shares"
  }

  get numberOfPreferenceSharesLabel(): string {
    return this.language.isMalay() ? "Saham Keutamaan" : "Preference Shares"
  }

  get shareholdingCategoryLabel(): string {
    return this.language.isMalay() ? `Kategori Pegangan Saham` : `Shareholding Category`
  }

  get dateOfAppointmentLabel(): string {
    return this.language.isMalay() ? `Pegangan Saham dari` : `Shareholder Since`
  }

  get accountDetailsLabel(): string {
    if (this.isCorporate) {
      return this.language.isMalay() ? "Butiran Akses Wakil Korporat" : "Corporate Representative Access Details"
    }

    return this.language.isMalay() ? "Butiran Akses" : "Access Details"
  }

  get corporateRepNameLabel(): string {
    return this.language.isMalay() ? "Nama Wakil Korporat" : "Name of Corporate Representative"
  }

  get emailLabel(): string {
    return this.language.isMalay() ? "Alamat Email" : "Email Address"
  }

  get passwordLabel(): string {
    return this.language.isMalay() ? "Kata Laluan" : "Password"
  }

  get sendEmailOnCompleteLabel(): string {
    return this.language.isMalay() ? "Maklumkan melalui emel setelah selesai" : "Notify via Email after completion"
  }

  //Placeholders
  get namePlaceholder(): string {
    if (this.isCorporate) {
      return this.language.isMalay() ? "Nama Badan Korporat" : "Name of Corporate Entity"
    }

    return this.language.isMalay() ? "Masukkan Nama Penuh" : "Insert Full Name"
  }

  get registrationNumberNewPlaceholder(): string {
    return "eg. 20XXX010XXXXX"
  }

  get registrationNumberOldPlaceholder(): string {
    return "eg. XXXXXXX-X"
  }

  get emailPlaceholder(): string {
    return `eg. sifulan@mal.com`
  }
}
