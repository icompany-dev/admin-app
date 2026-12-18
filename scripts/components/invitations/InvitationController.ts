import { EmitMessages } from "~/scripts/constants/EmitMessages"
import { PaperOrientation, PaperSize } from "~/scripts/constants/Paper"
import { EmailUser } from "~/scripts/library/EmailUser"
import { Error } from "~/scripts/library/Error"
import { Toast } from "~/scripts/library/Toast"
import type { IRepositoryStore } from "~/scripts/models/IRepositoryStore"
import { Invitation } from "~/scripts/models/Invitation"
import { User } from "~/scripts/models/User"
import { PropsIdentificationDocumentWatermark } from "~/scripts/props/PropsIdentificationDocumentWatermark"
import type { PropsInvitationDetail } from "~/scripts/props/PropsInvitationDetail"
import { PdfPaperUtil } from "~/scripts/utils/PdfPaper"
import { StringUtil } from "~/scripts/utils/String"

export abstract class InvitationController {
  id: Ref<string> = ref<string>("")
  abstract invitation: Ref<Invitation>

  emitEvents: any | null = null

  isLoading: Ref<boolean> = ref<boolean>(false)

  isInEditMode: Ref<boolean> = ref<boolean>(false)
  isUpdating: Ref<boolean> = ref<boolean>(false)
  isRemoving: Ref<boolean> = ref<boolean>(false)

  isShowNric: Ref<boolean> = ref<boolean>(false)

  nricDownloadPurpose: Ref<string> = ref<string>("")
  nricDownloadTitle: Ref<string> = ref<string>("")
  nricDownloadSubtitle: Ref<string> = ref<string>("")

  removeConfirmationRef: any | null = null
  identificationRef: any | null = null
  userProfileDrawerRef: any | null = null

  repository: IRepositoryStore

  isEditName: Ref<boolean> = ref<boolean>(false)
  newName: Ref<string> = ref<string>("")
  isUpdatingName: Ref<boolean> = ref<boolean>(false)

  isUpdatingUser: Ref<boolean> = ref<boolean>(false)

  language = useLanguage()
  eventManager = useEventManagerStore()

  constructor(props: PropsInvitationDetail, repository: IRepositoryStore, emitEvents: any) {
    this.emitEvents = emitEvents
    this.repository = repository

    // this.setDataFromProps(props)
  }

  setIdentificationRef(identificationRef: any | null): void {
    this.identificationRef = identificationRef
  }

  setUserProfileDrawerRef(userProfileDrawerRef: any): void {
    this.userProfileDrawerRef = userProfileDrawerRef
  }

  abstract setDataFromProps(props: PropsInvitationDetail): Promise<void>

  setRemoveConfirmationRef(removeConfirmationRef: any): void {
    this.removeConfirmationRef = removeConfirmationRef
  }

  onUpdateClicked(): void {
    this.isInEditMode.value = true
  }

  onCancelUpdateClicked(): void {
    this.isInEditMode.value = false
  }

  async onProceedUpdateClicked(): Promise<void> {
    if (this.isUpdating.value) {
      return
    }

    try {
      this.isUpdating.value = true
      await this.invitation.value.update(this.repository)

      let toastTitle = this.language.isMalay() ? "Rekod telah dikemaskini" : "Your changes have been recorded."
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.isInEditMode.value = false
    } catch (e) {
      if (e instanceof Error) {
        e.isMalay = this.language.isMalay()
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

  async onRemoveClicked(): Promise<void> {
    if (this.removeConfirmationRef) {
      this.removeConfirmationRef.show()
      return
    }
  }

  async onProceedRemove(): Promise<void> {
    if (this.isRemoving.value) {
      return
    }

    try {
      this.isRemoving.value = true
      await this.invitation.value.remove(this.repository)

      let toastTitle = this.language.isMalay() ? "Rekod telah dipadamkan" : "This record has been removed."
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.emitEvents(EmitMessages.REMOVED)
    } catch (e) {
      if (e instanceof Error) {
        e.isMalay = this.language.isMalay()
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isRemoving.value = false
    }
  }

  onDoubleClicked(event: Event): void {
    try {
      let target = event.target as HTMLElement
      let stringToCopy = target.innerHTML
      navigator.clipboard.writeText(stringToCopy)

      let toastTitle = this.language.isMalay() ? `${stringToCopy} telah disalin!` : `"${stringToCopy}" has been copied!`
      let toastMessage = this.language.isMalay()
        ? `Hanya tampalkan dimana anda perlu.`
        : `Just paste it anywhere you need to.`
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()
    } catch (e) {
      //
    }
  }

  onEmailClicked(): void {
    let emailUser = new EmailUser(this.email)
    emailUser.connectToGmail()
  }

  onOpenNricClicked(): void {
    this.isShowNric.value = true

    this.nricDownloadPurpose.value = `BANK ACCOUNT OPENING ONLY`
    // this.nricDownloadPurpose.value = `Copy of ${this.userDetail.value.identificationType === "passport" ? "Passport" : "MYKAD"}`
    this.nricDownloadTitle.value = `${this.name}`
    this.nricDownloadSubtitle.value = `${this.identificationNumber}`
  }

  onCloseNricClicked(): void {
    this.isShowNric.value = false
  }

  async onDownloadNricClicked(): Promise<void> {
    if (!this.identificationRef) {
      return
    }

    const printWindow = window.open("", "_blank")
    if (printWindow) {
      printWindow.document.write("Please wait, generating Spince for printing...")
    } else {
      throw "Fail to open new window"
    }

    let pages = await this.identificationRef.getPdfPages()

    if (pages.length <= 0) {
      printWindow.close()
      return
    }

    const fileName = `${this.invitation.value.user.name} ${this.invitation.value.user?.detail?.identificationType === "passport" ? "Passport" : "MYKAD"}.pdf`
    const blob = await PdfPaperUtil.getPdfBlob(pages, 19, fileName, PaperSize.A4, PaperOrientation.Portrait)
    const blobURL = URL.createObjectURL(blob)

    await nextTick()
    printWindow.location.href = blobURL

    setTimeout(() => {
      printWindow.print()
    }, 500)
  }

  onEditUserClicked(): void {
    if (!this.userProfileDrawerRef) {
      return
    }

    this.userProfileDrawerRef.open()
  }

  onEditNameClicked(): void {
    this.newName.value = this.user.name

    this.isEditName.value = true
  }

  onCancelEditNameClicked(): void {
    this.isEditName.value = false
  }

  async onSaveNameClicked(): Promise<void> {
    if (this.isUpdatingName.value) {
      return
    }

    this.isUpdatingName.value = true
    try {
      await this.updateUser()

      setTimeout(() => {
        this.isEditName.value = false

        let toastTitle = this.language.isMalay() ? "Nama telah dikemaskini" : "Name is updated"
        let toast = new Toast(toastTitle, "")
        toast.success()
      }, 500)
    } finally {
      this.isUpdatingName.value = false
    }
  }

  async updateUser(): Promise<void> {
    if (this.isUpdatingUser.value) {
      return
    }

    this.isUpdatingUser.value = true
    try {
      if (StringUtil.isNullOrEmpty(this.user.id)) {
        // create new???
        return
      }

      let user = new User(this.user)
      user.name = this.newName.value

      let repository = useUserStore()
      await user.update(repository)

      this.invitation.value.user = new User(user)
      this.eventManager.setIsUserEdited(true)
      this.eventManager.setUserInEdit(user)

      // Set timeout
      setTimeout(() => {
        this.eventManager.setIsUserEdited(false)
        this.eventManager.setUserInEdit(null)
      }, 1000)
    } catch (e) {
      //console.error(e) ??
    } finally {
      this.isUpdatingUser.value = false
    }
  }

  onUserUpdated(): void {
    let updatedUser = this.eventManager.userInEdit

    if (!updatedUser) {
      return
    }

    if (this.invitation.value.user.id === updatedUser.id) {
      // We only allow update this details for now.
      if (this.invitation.value.user.name === updatedUser.name) {
        return
      }

      this.invitation.value.user = new User(updatedUser)
    }
  }

  //getters
  get name(): string {
    if (!this.invitation.value.user) {
      return this.language.isMalay() ? "Pengguna Tidak Berdaftar" : "Unregistered User"
    }

    return this.invitation.value.user.name
  }

  get isRegisteredUser(): boolean {
    return (
      !StringUtil.isNullOrEmpty(this.invitation.value.userId) &&
      this.invitation.value.user.detail !== null &&
      !StringUtil.isNullOrEmpty(this.invitation.value.user.detail.identification)
    )
  }

  get user(): User {
    if (!this.isRegisteredUser) {
      return new User()
    }

    return this.invitation.value.user
  }

  get email(): string {
    if (!this.invitation.value.user) {
      return this.invitation.value.email
    }

    return this.invitation.value.user.email
  }

  get phone(): string {
    if (!this.invitation.value.user) {
      return "-"
    }

    return this.invitation.value.user.phone
  }

  get identificationType(): string {
    let type = "MyKad"
    if (this.invitation.value.user) {
      let detail = this.invitation.value.user.detail
      if (detail) {
        type = detail.identificationType === "passport" ? "Passport" : "MyKad"
      }
    }

    return this.language.isMalay() ? `No. ${type}` : `${type} No.`
  }

  get identificationNumber(): string {
    if (!this.invitation.value.user) {
      return "-"
    }

    let detail = this.invitation.value.user.detail
    if (!detail) {
      return "-"
    }

    return detail.identification
  }

  get raceLabel(): string {
    return this.language.isMalay() ? "Bangsa" : "Race"
  }

  get race(): string {
    if (!this.invitation.value.user) {
      return "-"
    }

    let detail = this.invitation.value.user.detail
    if (!detail) {
      return "-"
    }

    return detail.race?.toUpperCase() ?? "(Unknown)"
  }

  get gender(): string {
    if (!this.invitation.value.user) {
      return "-"
    }

    let detail = this.invitation.value.user.detail
    if (!detail) {
      return "-"
    }

    return detail.gender?.toUpperCase() ?? "(Unknown)"
  }

  get addressLabel(): string {
    return this.language.isMalay() ? "Alamat" : "Address"
  }

  get addressLine1(): string {
    if (!this.invitation.value.user) {
      return "-"
    }

    let detail = this.invitation.value.user.detail
    if (!detail) {
      return "-"
    }

    return detail.location?.addressLine1.toUpperCase() ?? "-"
  }

  get addressLine2(): string {
    if (!this.invitation.value.user) {
      return "-"
    }

    let detail = this.invitation.value.user.detail
    if (!detail) {
      return "-"
    }

    return detail.location?.addressLine2?.toUpperCase() ?? "-"
  }

  get addressLine3(): string {
    if (!this.invitation.value.user) {
      return "-"
    }

    let detail = this.invitation.value.user.detail
    if (!detail) {
      return "-"
    }

    return detail.location?.addressLine3?.toUpperCase() ?? "-"
  }

  get addressPostcode(): string {
    if (!this.invitation.value.user) {
      return "-"
    }

    let detail = this.invitation.value.user.detail
    if (!detail) {
      return "-"
    }

    return detail.location?.postcode ?? "-"
  }

  get addressCity(): string {
    if (!this.invitation.value.user) {
      return "-"
    }

    let detail = this.invitation.value.user.detail
    if (!detail) {
      return "-"
    }

    if (StringUtil.isEqual(detail.location?.city?.name ?? "", "others")) {
      return detail.location?.otherCity?.toUpperCase() ?? ""
    }

    return detail.location?.city?.name.toUpperCase() ?? "-"
  }

  get addressState(): string {
    if (!this.invitation.value.user) {
      return "-"
    }

    let detail = this.invitation.value.user.detail
    if (!detail) {
      return "-"
    }

    if (StringUtil.isEqual(detail.location?.state?.name ?? "", "others")) {
      return detail.location?.otherState?.toUpperCase() ?? ""
    }

    return detail.location?.state?.name.toUpperCase() ?? "-"
  }

  get addressCountry(): string {
    if (!this.invitation.value.user) {
      return "-"
    }

    let detail = this.invitation.value.user.detail
    if (!detail) {
      return "-"
    }

    if (StringUtil.isEqual(detail.location?.country?.name ?? "", "others")) {
      return detail.location?.otherCountry?.toUpperCase() ?? ""
    }

    return detail.location?.country?.name.toUpperCase() ?? "-"
  }

  get removeLabel(): string {
    return this.language.isMalay() ? "Padam" : "Remove"
  }

  get identificationDocumentWatermarkProps(): PropsIdentificationDocumentWatermark {
    const detail = this.invitation.value.user.detail

    return new PropsIdentificationDocumentWatermark(
      this.nricDownloadTitle.value,
      this.nricDownloadSubtitle.value,
      detail?.verificationFile?.url ?? "",
      detail?.verificationFileAlt?.url ?? null,
      this.nricDownloadPurpose.value,
      PaperOrientation.Portrait,
      PaperSize.A4
    )
  }
}
