import { User } from "~/scripts/models/User"
import { BaseDrawerController } from "./BaseDrawerController"
import type { PropsDrawerUserDetail } from "~/scripts/props/PropsDrawerUserDetail"
import { StringUtil } from "~/scripts/utils/String"
import { UserDetail } from "~/scripts/models/UserDetail"
import { Error } from "~/scripts/library/Error"
import { Toast } from "~/scripts/library/Toast"
import { SelectOption } from "~/scripts/types/SelectOption"
import { Salutations } from "~/scripts/constants/UserProfile"

export class UserDetailController extends BaseDrawerController {
  user: Ref<User> = ref<User>(new User())
  userDetail: Ref<UserDetail> = ref<UserDetail>(new UserDetail())

  isProfileImageEnlarged: Ref<boolean> = ref<boolean>(false)

  isVerifiedEmail: Ref<boolean> = ref<boolean>(false)
  isVerifiedPhone: Ref<boolean> = ref<boolean>(false)

  isFileEnlarged: Ref<boolean> = ref<boolean>(false)

  isUpdating: Ref<boolean> = ref<boolean>(false)
  isUpdatingEmailVerifiedAt: Ref<boolean> = ref<boolean>(false)
  isUpdatingPhoneVerifiedAt: Ref<boolean> = ref<boolean>(false)

  constructor(props: PropsDrawerUserDetail, emitEvents: any) {
    super(emitEvents)

    this.setDataFromProps(props)
  }

  setDataFromProps(props: PropsDrawerUserDetail): void {
    this.user.value = new User(props.user)
    this.userDetail.value = new UserDetail(props.user.detail)

    this.isVerifiedEmail.value = !StringUtil.isNullOrEmpty(this.user.value.emailVerifiedAt)
  }

  resetValues(): void {
    this.user.value = new User()
    this.userDetail.value = new UserDetail()

    this.isVerifiedEmail.value = false
  }

  async onProceedClicked(): Promise<void> {
    if (this.isUpdating.value) {
      return
    }

    this.isUpdating.value = true
    this.user.value.detail = new UserDetail(this.userDetail.value)

    try {
      let repository = useUserStore()
      await this.user.value.update(repository)

      let toastTitle = this.language.isMalay() ? "Maklumat telah dikemaskini." : "The details are updated."
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.emitEvents("updated", this.user.value)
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

  onEnlargeProfileImageClicked(): void {
    if (!this.hasProfileImage) {
      return
    }

    this.isProfileImageEnlarged.value = true
  }

  onMinimizeProfileImageClicked(): void {
    this.isProfileImageEnlarged.value = false
  }

  async updateEmailVerified(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.user.value.id) || this.isUpdatingEmailVerifiedAt.value) {
      return
    }

    this.isUpdatingEmailVerifiedAt.value = true

    try {
      let dayjs = useDayjs()
      let emailVerifiedAt = this.isVerifiedEmail.value ? dayjs().format("YYYY-MM-DD HH:mm:ss") : null

      let repository = useUserStore()
      let data = {
        email_verified_at: emailVerifiedAt,
      }

      this.user.value.emailVerifiedAt = emailVerifiedAt ?? ""

      await repository.update(this.user.value.id, data)

      let toastTitle = this.language.isMalay()
        ? `Alamat emel ${!this.isVerifiedEmail.value ? "belum" : "telah"} disahkan.`
        : `Email Address is ${!this.isVerifiedEmail.value ? "not " : ""}verified.`
      let toast = new Toast(toastTitle, "")
      toast.success()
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
      this.isUpdatingEmailVerifiedAt.value = false
    }
  }

  async updatePhoneVerified(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.user.value.id) || this.isUpdatingPhoneVerifiedAt.value) {
      return
    }

    this.isUpdatingPhoneVerifiedAt.value = true

    try {
      let dayjs = useDayjs()
      let phoneVerifiedAt = this.isVerifiedPhone.value ? dayjs().format("YYYY-MM-DD HH:mm:ss") : null

      let repository = useUserStore()
      let data = {
        phone_verified_at: phoneVerifiedAt,
      }

      this.user.value.phoneVerifiedAt = phoneVerifiedAt ?? ""

      await repository.update(this.user.value.id, data)

      let toastTitle = this.language.isMalay()
        ? `No Tel Bimbit ${!this.isVerifiedPhone.value ? "belum" : "telah"} disahkan.`
        : `Mobile No is ${!this.isVerifiedPhone.value ? "not " : ""}verified.`
      let toast = new Toast(toastTitle, "")
      toast.success()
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
      this.isUpdatingPhoneVerifiedAt.value = false
    }
  }

  get drawerTitle(): string {
    return this.language.isMalay()
      ? `Kemas Kini Maklumat ${this.user.value.name}`
      : `Update ${this.user.value.name} Details`
  }

  get hasProfileImage(): boolean {
    return !StringUtil.isNullOrEmpty(this.profileImage)
  }

  get profileImage(): string {
    return this.userDetail.value.image?.url ?? ""
  }

  get nameLabel(): string {
    return this.language.isMalay() ? "Nama" : "Name"
  }

  get displayNameLabel(): string {
    return this.language.isMalay() ? "Nama Tertera" : "Display Name"
  }

  get salutationOptions(): SelectOption[] {
    return [
      new SelectOption(Salutations.None, Salutations.None, Salutations.None),
      new SelectOption(Salutations.Mr, Salutations.Mr, Salutations.Mr),
      new SelectOption(Salutations.Mrs, Salutations.Mrs, Salutations.Mrs),
      new SelectOption(Salutations.Ms, Salutations.Ms, Salutations.Ms),
      new SelectOption(Salutations.Encik, Salutations.Encik, Salutations.Encik),
      new SelectOption(Salutations.Puan, Salutations.Puan, Salutations.Puan),
      new SelectOption(Salutations.Tuan, Salutations.Tuan, Salutations.Tuan),
      new SelectOption(Salutations.Cik, Salutations.Cik, Salutations.Cik),
      new SelectOption(Salutations.Dato, Salutations.Dato, Salutations.Dato),
      new SelectOption(Salutations.Datuk, Salutations.Datuk, Salutations.Datuk),
      new SelectOption(Salutations.DatoSeri, Salutations.DatoSeri, Salutations.DatoSeri),
      new SelectOption(Salutations.DatukSeri, Salutations.DatukSeri, Salutations.DatukSeri),
      new SelectOption(Salutations.Datin, Salutations.Datin, Salutations.Datin),
      new SelectOption(Salutations.DatinSeri, Salutations.DatinSeri, Salutations.DatinSeri),
      new SelectOption(Salutations.TanSri, Salutations.TanSri, Salutations.TanSri),
      new SelectOption(Salutations.PuanSri, Salutations.PuanSri, Salutations.PuanSri),
      new SelectOption(Salutations.Others, Salutations.Others, "Insert Own"),
    ]
  }

  get emailLabel(): string {
    return this.language.isMalay() ? "Alamat Emel" : "Email Address"
  }

  get isEmailVerified(): boolean {
    return !StringUtil.isNullOrEmpty(this.user.value.emailVerifiedAt)
  }

  get emailVerifiedLabel(): string {
    if (this.isEmailVerified) {
      return this.language.isMalay() ? "Alamat emel telah disahkan!" : "Email Address is verified!"
    }

    return this.language.isMalay() ? "Alamat emel belum disahkan." : "Email Address is not verified."
  }

  get phoneLabel(): string {
    return this.language.isMalay() ? "No Tel Bimbit" : "Mobile No"
  }

  get isPhoneVerified(): boolean {
    return !StringUtil.isNullOrEmpty(this.user.value.phoneVerifiedAt)
  }

  get phoneVerifiedLabel(): string {
    if (this.isPhoneVerified) {
      return this.language.isMalay() ? "No Tel Bimbit telah disahkan!" : "Mobile No is verified!"
    }

    return this.language.isMalay() ? "No Tel Bimbit belum disahkan." : "Mobile No is not verified."
  }

  get identificationLabel(): string {
    return this.language.isMalay() ? "No MyKad / Passport" : "MyKad / Passport No"
  }

  get altIdentificationLabel(): string {
    return this.language.isMalay()
      ? "No. Kad Pengenalan Luar Negara (bagi bukan warganegara Malaysia)"
      : "Foreign NRIC (for non-Malaysian, if any)"
  }

  get identificationVerifiedLabel(): string {
    if (this.userDetail.value.identificationVerified) {
      return this.language.isMalay() ? "Telah lengkapkan eKYC!" : "eKYC Completed!"
    }

    return this.language.isMalay() ? "eKYC Tidak Lengkap" : "eKYC is not Completed"
  }
}
