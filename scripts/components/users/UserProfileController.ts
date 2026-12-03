import { User } from "~/scripts/models/User"
import { Location, City, State, Country } from "~/scripts/models/Location"
import { useFileStore } from "~/stores/Files"
import { StringUtil } from "~/scripts/utils/String"
import { Toast } from "~/scripts/library/Toast"
import { SelectOption } from "~/scripts/types/SelectOption"
import { Salutations } from "~/scripts/constants/UserProfile"
import { Error } from "~/scripts/library/Error"

export class UserProfileController {
  language = useLanguage()
  currentUser: User = new User()
  userLocation: Ref<Location> = ref<Location>(new Location())
  isLocationSet = ref<boolean>(false)
  isShowMoreStatement: Ref<boolean> = ref<boolean>(false)

  displayNameInput: Ref<string> = ref<string>("")
  raceInput: Ref<string> = ref<string>("")
  customRaceInput: Ref<string> = ref<string>("")
  initialRace: string = ""
  initialCustomRace: string = ""
  initialImageUrl: string = ""

  isInEditMode: Ref<boolean> = ref<boolean>(false)

  isSaving: Ref<boolean> = ref<boolean>(false)
  saveError: Ref<string | null> = ref<string | null>(null)

  fileStore = useFileStore()
  fileInput: Ref<HTMLInputElement | null> = ref<HTMLInputElement | null>(null)
  isDraggingImage: Ref<boolean> = ref<boolean>(false)
  isUploadingImage: Ref<boolean> = ref<boolean>(false)
  imageUploadError: Ref<string | null> = ref<string | null>(null)
  previewImageUrl: Ref<string> = ref<string>("")

  emitEvents: any | null = null

  isShowSalutation: Ref<boolean> = ref<boolean>(false)
  selectedSalutation: Ref<string | null> = ref<string | null>(null)
  customSalutation: Ref<string | null> = ref<string | null>(null)

  isShowAltEmail: Ref<boolean> = ref<boolean>(false)
  altEmail: Ref<string | null> = ref<string | null>(null)

  isShowAltPhone: Ref<boolean> = ref<boolean>(false)
  altPhone: Ref<string | null> = ref<string | null>(null)

  isEditRegisteredEmail: Ref<boolean> = ref<boolean>(false)
  originalRegisteredEmail: Ref<string> = ref<string>("")
  registeredEmail: Ref<string> = ref<string>("")

  isEditRegisteredPhone: Ref<boolean> = ref<boolean>(false)
  originalRegisteredPhone: Ref<string> = ref<string>("")
  registeredPhone: Ref<string> = ref<string>("")

  registeredEmailPhoneChangedRef: any | null = null
  hasConfirmedRegisteredAction: Ref<boolean> = ref<boolean>(false)

  isDeliveryAddress: Ref<boolean> = ref<boolean>(true)
  deliveryAddressRequiredRef: any | null = null

  // Constant
  MAX_FILE_SIZE = 2 * 1024 * 1024 // 2MB
  ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]

  constructor(user: User, emitEvents: any | null) {
    this.emitEvents = emitEvents
    this.setUser(user)
  }

  setRegisteredEmailPhoneChangedRef(registeredEmailPhoneChangedRef: any): void {
    this.registeredEmailPhoneChangedRef = registeredEmailPhoneChangedRef
  }

  setDeliveryAddressRequiredRef(deliveryAddressRequiredRef: any): void {
    this.deliveryAddressRequiredRef = deliveryAddressRequiredRef
  }

  setUser(user: User): void {
    this.hasConfirmedRegisteredAction.value = false
    this.currentUser = user
    this.setUserLocation()
    this.displayNameInput.value = this.currentUser.displayName
    this.raceInput.value = this.currentUser.detail?.race ?? ""
    this.customRaceInput.value = this.currentUser.detail?.customRace ?? ""
    this.initialRace = this.currentUser.detail?.race ?? ""
    this.initialCustomRace = this.currentUser.detail?.customRace ?? ""
    this.initialImageUrl = this.currentUser.detail?.image?.url ?? ""
    this.previewImageUrl.value = this.initialImageUrl

    this.registeredEmail.value = this.currentUser.email
    this.originalRegisteredEmail.value = this.currentUser.email
    this.registeredPhone.value = this.currentUser.phone
    this.originalRegisteredPhone.value = this.currentUser.phone

    this.isShowSalutation.value = (this.currentUser.detail?.salutation ?? null) !== null
    this.selectedSalutation.value = this.currentUser.detail?.salutation ?? null

    if (
      this.selectedSalutation.value !== null &&
      !Object.values(Salutations).includes((this.selectedSalutation.value as Salutations) ?? "")
    ) {
      this.customSalutation.value = this.selectedSalutation.value
      this.selectedSalutation.value = Salutations.Others
    }

    this.altEmail.value = this.currentUser.detail?.emailAlt ?? null
    this.isShowAltEmail.value = !StringUtil.isNullOrEmpty(this.altEmail.value)

    this.altPhone.value = this.currentUser.detail?.phoneAlt ?? null
    this.isShowAltPhone.value = !StringUtil.isNullOrEmpty(this.altPhone.value)
  }

  hasProfileImage(): boolean {
    return !!this.currentUser.detail?.image?.url || !!this.previewImageUrl.value
  }

  toggleViewMoreStatement(): void {
    this.isShowMoreStatement.value = !this.isShowMoreStatement.value
  }

  setUserLocation(): void {
    if (this.currentUser.detail && this.currentUser.detail.location) {
      this.userLocation.value = new Location(this.currentUser.detail.location)
      this.isLocationSet.value = true
    } else {
      this.isLocationSet.value = false
    }
  }

  getProfileImageUrl(): string {
    if (this.previewImageUrl.value) {
      return this.previewImageUrl.value
    }
    return this.currentUser.detail?.image?.url ?? ""
  }

  // Address update handlers
  onUpdateAddressLine1(value: string): void {
    this.userLocation.value.addressLine1 = value
  }

  onUpdateAddressLine2(value: string): void {
    this.userLocation.value.addressLine2 = value
  }

  onUpdatePostcode(value: string): void {
    this.userLocation.value.postcode = value
  }

  onUpdateCity(city: City | null): void {
    this.userLocation.value.city = city
  }

  onUpdateOtherCity(otherCity: string | null): void {
    this.userLocation.value.otherCity = otherCity
  }

  onUpdateState(state: State | null): void {
    this.userLocation.value.state = state
  }

  onUpdateOtherState(otherState: string | null): void {
    this.userLocation.value.otherState = otherState
  }

  onUpdateCountry(country: Country | null): void {
    this.userLocation.value.country = country
  }

  onUpdateOtherCountry(otherCountry: string | null): void {
    this.userLocation.value.otherCountry = otherCountry
  }

  canUpdateRace(): boolean {
    return StringUtil.isNullOrEmpty(this.initialRace)
  }

  isOthersRaceSelected(): boolean {
    return this.raceInput.value === "others"
  }

  getRaceOptions(): { label: string; value: string; disabled?: boolean }[] {
    if (this.language.isMalay()) {
      return [
        { label: "Pilih Bangsa", value: "", disabled: true },
        { label: "Melayu", value: "malay" },
        { label: "India", value: "indian" },
        { label: "Cina", value: "chinese" },
        { label: "Lain-lain", value: "others" },
      ]
    }
    return [
      { label: "Select Race", value: "", disabled: true },
      { label: "Malay", value: "malay" },
      { label: "Indian", value: "indian" },
      { label: "Chinese", value: "chinese" },
      { label: "Others", value: "others" },
    ]
  }

  customRaceLabel(): string {
    return this.language.isMalay() ? "Nyatakan Bangsa Lain" : "Specify Other Race"
  }

  setFileInput(input: HTMLInputElement | null): void {
    this.fileInput.value = input
  }

  onClickSelectImage(): void {
    if (this.fileInput.value) {
      this.fileInput.value.click()
    }
  }

  handleDragEnter(e: DragEvent): void {
    e.preventDefault()
    e.stopPropagation()
    this.isDraggingImage.value = true
  }

  handleDragOver(e: DragEvent): void {
    e.preventDefault()
    e.stopPropagation()
    this.isDraggingImage.value = true
  }

  handleDragLeave(e: DragEvent): void {
    e.preventDefault()
    e.stopPropagation()
    this.isDraggingImage.value = false
  }

  handleDrop(e: DragEvent): void {
    e.preventDefault()
    e.stopPropagation()
    this.isDraggingImage.value = false

    const files = e.dataTransfer?.files
    if (files && files.length > 0) {
      this.processImageFile(files[0])
    }
  }

  handleFileInputChange(event: Event): void {
    const input = event.target as HTMLInputElement
    if (input.files && input.files.length > 0) {
      this.processImageFile(input.files[0])
    }
  }

  private async processImageFile(file: globalThis.File): Promise<void> {
    this.imageUploadError.value = null

    if (!this.ALLOWED_IMAGE_TYPES.includes(file.type)) {
      this.imageUploadError.value = this.language.isMalay()
        ? "Sila muat naik fail imej sahaja (JPEG, PNG, GIF, WEBP)"
        : "Please upload image files only (JPEG, PNG, GIF, WEBP)"
      return
    }

    if (file.size > this.MAX_FILE_SIZE) {
      this.imageUploadError.value = this.language.isMalay()
        ? "Saiz fail mesti kurang daripada 2MB"
        : "File size must be less than 2MB"
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      this.previewImageUrl.value = e.target?.result as string
    }
    reader.readAsDataURL(file)

    await this.uploadImage(file)
  }

  private async uploadImage(file: globalThis.File): Promise<void> {
    if (this.isUploadingImage.value) {
      return
    }

    this.isUploadingImage.value = true
    this.imageUploadError.value = null

    try {
      const formData = new FormData()
      const fileName = file.name.length > 40 ? file.name.substring(0, 41) : file.name
      formData.append("attachment", file)
      formData.append("type", file.type)
      formData.append("name", fileName)

      const uploadedFile = await this.fileStore.uploadFile(formData)

      if (this.fileStore.error) {
        this.imageUploadError.value = this.fileStore.error
        return
      }

      if (uploadedFile && this.currentUser.detail) {
        this.currentUser.detail.image = uploadedFile
      }
    } catch (error: any) {
      this.imageUploadError.value =
        error.message || (this.language.isMalay() ? "Gagal memuat naik imej" : "Failed to upload image")
    } finally {
      this.isUploadingImage.value = false
    }
  }

  async saveProfile(): Promise<boolean> {
    if (!this.isInEditMode.value) {
      this.onEditModeClicked()
      return false
    }

    if (this.isSaving.value || this.isUploadingImage.value) {
      return false
    }

    this.isSaving.value = true
    this.saveError.value = null

    try {
      this.currentUser.displayName = this.displayNameInput.value

      if (this.hasRegisteredEmailChanged || this.hasRegisteredPhoneChanged) {
        if (!this.hasConfirmedRegisteredAction.value && this.registeredEmailPhoneChangedRef) {
          this.registeredEmailPhoneChangedRef.show()
          this.isSaving.value = false
          return false
        }

        if (this.hasRegisteredEmailChanged) {
          let repository = useUserStore()
          await repository.updateRegisteredEmail(this.currentUser.id, this.registeredEmail.value)
        }

        if (this.hasRegisteredPhoneChanged) {
          let repository = useUserStore()
          await repository.updateRegisteredPhone(this.currentUser.id, this.registeredPhone.value)
        }
      }

      if (this.canUpdateRace() && this.currentUser.detail) {
        this.currentUser.detail.race = this.raceInput.value
        this.currentUser.detail.customRace = this.isOthersRaceSelected() ? this.customRaceInput.value : ""
      }

      if (this.currentUser.detail) {
        this.currentUser.detail.location = this.userLocation.value

        this.currentUser.detail.salutation = this.isShowCustomSalutation
          ? this.customSalutation.value
          : this.selectedSalutation.value

        this.currentUser.detail.emailAlt = this.altEmail.value
        this.currentUser.detail.phoneAlt = this.altPhone.value
      }

      await this.currentUser.update(useUserStore())

      if (this.currentUser.detail) {
        this.initialRace = this.currentUser.detail.race
        this.initialCustomRace = this.currentUser.detail.customRace
        this.initialImageUrl = this.currentUser.detail.image?.url ?? ""
      }

      let title = this.language.isMalay()
        ? "Profil anda telah berjaya dikemaskini."
        : "Your Profile is sucesssfully updated."
      let message = ""
      let toast = new Toast(title, message)
      toast.success()

      this.isInEditMode.value = false

      this.emitEvents("close")

      if (this.hasRegisteredEmailChanged) {
        let auth = useAuthStore()
        await auth.logout()
      }

      return true
    } catch (error: any) {
      if (error instanceof Error) {
        error.handle()
      } else {
        let errorMessage = new Error()
        errorMessage.setForCUD()
        error.handle()
      }
      console.error(error)
      return false
    } finally {
      this.isSaving.value = false
    }
  }

  hasUnsavedChanges(): boolean {
    const displayNameChanged = this.displayNameInput.value !== this.currentUser.displayName
    const raceChanged = this.canUpdateRace() && this.raceInput.value !== this.initialRace
    const customRaceChanged = this.canUpdateRace() && this.customRaceInput.value !== this.initialCustomRace
    const imageChanged = this.previewImageUrl.value !== this.initialImageUrl
    return displayNameChanged || raceChanged || customRaceChanged || imageChanged
  }

  onCancelSave(): void {
    if (this.isInEditMode.value) {
      this.isInEditMode.value = false
      return
    }

    this.displayNameInput.value = this.currentUser.displayName
    this.raceInput.value = this.initialRace
    this.customRaceInput.value = this.initialCustomRace
    this.previewImageUrl.value = this.initialImageUrl
    this.saveError.value = null
    this.imageUploadError.value = null
    this.isInEditMode.value = false
    this.emitEvents("cancel")
  }

  onAddSalutationClicked(): void {
    this.isShowSalutation.value = true
  }

  onCancelCustomSalutationClicked(): void {
    this.customSalutation.value = null
    this.selectedSalutation.value = null
  }

  onSalutationSelected(value: string): void {
    this.selectedSalutation.value = value
  }

  onCancelSalutationClicked(): void {
    if (this.isShowCustomSalutation) {
      this.onCancelCustomSalutationClicked()
      return
    }

    this.isShowSalutation.value = false
  }

  onAddAlternativeEmailClicked(): void {
    this.isShowAltEmail.value = true
  }

  onCancelAddAlternativeEmailClicked(): void {
    this.altEmail.value = null
    this.isShowAltEmail.value = false
  }

  onAddAlternativePhoneClicked(): void {
    this.isShowAltPhone.value = true
  }

  onCancelAddAlternativePhoneClicked(): void {
    this.altPhone.value = null
    this.isShowAltPhone.value = false
  }

  async onConfirmChangeRegisteredDetails(): Promise<void> {
    this.hasConfirmedRegisteredAction.value = true
    await this.saveProfile()
  }

  async onChangedRegisteredEmailAddress(): Promise<void> {
    if (this.registeredEmail.value === this.originalRegisteredEmail.value) {
      return
    }

    try {
      let userRepository = useUserStore()
      let response = await userRepository.checkExists(this.registeredEmail.value)

      if (response) {
        let error = new Error()
        error.type = Error.ERROR_TYPE_DATA
        error.title = this.language.isMalay()
          ? "Alamat emel sudah berdaftar dengan iCompany"
          : "This email address is already registered with iCompany."
        error.message = this.language.isMalay()
          ? "Sila masukkan alamat emel yang lain."
          : "Please key in a different email address."
        throw error
      }
    } catch (e) {
      this.registeredEmail.value = this.originalRegisteredEmail.value
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.type = Error.ERROR_TYPE_DATA
        error.title = this.language.isMalay()
          ? "Alamat emel sudah berdaftar dengan iCompany"
          : "This email address is already registered with iCompany."
        error.message = this.language.isMalay()
          ? "Sila masukkan alamat emel yang lain."
          : "Please key in a different email address."
        error.handle()
      }
    }
  }

  handleDoubleClicked(): void {
    this.isInEditMode.value = true
  }

  handleKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      this.isInEditMode.value = false
    }
  }

  onEditModeClicked(): void {
    this.isInEditMode.value = true
  }

  onChangedDeliveryAddressCheck(): void {
    if (!this.isDeliveryAddress.value) {
      if (this.deliveryAddressRequiredRef) {
        this.deliveryAddressRequiredRef.show()
      }
    }
  }

  onProceedDeliveryAddressRequired(): void {
    this.isDeliveryAddress.value = true
  }

  //Copywriting
  uploadImageLabel(): string {
    return this.language.isMalay() ? "Muat Naik Gambar" : "Upload Image"
  }

  dragDropLabel(): string {
    return this.language.isMalay()
      ? "Seret dan lepas gambar di sini atau klik untuk memilih"
      : "Drag and drop image here or click to select"
  }

  changeImageLabel(): string {
    return this.language.isMalay() ? "Tukar Gambar" : "Change Image"
  }

  displayNamePlaceholder(): string {
    return this.language.isMalay() ? "Ini Nama Paparan Anda" : "This is Your Display Name"
  }

  learnMoreStatementLabel(): string {
    if (this.isShowMoreStatement.value) {
      return this.language.isMalay() ? "Kurangkan Bacaan" : "Read Less"
    }

    return this.language.isMalay() ? "Teruskan Bacaan" : "Read More"
  }

  raceLabel(): string {
    return this.language.isMalay() ? "Bangsa" : "Race"
  }

  addSalutationLabel(): string {
    return this.language.isMalay() ? `+ Tambah Gelaran` : `+ Add Salutation`
  }

  registeredEmailLabel(): string {
    return this.language.isMalay() ? `Emel Berdaftar` : `Registered Email`
  }

  addOtherEmailLabel(): string {
    return this.language.isMalay() ? "+ Tambah Emel Lain" : "+ Add Other Email"
  }

  otherEmailLabel(): string {
    return this.language.isMalay() ? "Emel Alternatif" : "Alternative Email"
  }

  nameLabel(): string {
    return this.language.isMalay() ? "Nama Penuh Seperti Dalam MyKad / Pasport" : "Full Name As Per MyKad / Passport"
  }

  identificationLabel(): string {
    return this.language.isMalay() ? "No. MyKad / Pasport" : "MyKad No/ Passport"
  }

  mobileNumberLabel(): string {
    return this.language.isMalay() ? "Nombor Telefon Bimbit" : "Mobile Number"
  }

  addOtherMobileNumberLabel(): string {
    return this.language.isMalay() ? "+ Tambah Nombor Telefon Bimbit Lain" : "+ Add Other Mobile Number"
  }

  otherMobileNumberLabel(): string {
    return this.language.isMalay() ? "Telefon Bimbit Alternatif" : "Alternative Mobile Number"
  }

  addressLabel(): string {
    return this.language.isMalay() ? "Alamat:" : "Address:"
  }

  deliveryAddressLabel(): string {
    return this.language.isMalay() ? "Ini adalah alamat penghantaran saya" : "this is also my default delivery address"
  }

  importantNotes(): string[] {
    if (this.language.isMalay()) {
      return [
        "Alamat P.O. Box tidak dibenarkan bagi alamat tempat tinggal tempatan.",
        "Kepilkan salinan bil eletrik atau air, atau perjanjian sewaan bagi butiran alamat yang tidak lengkap seperti tiada nombor rumah, atau nama bangunan atau lorong atau kampung.",
      ]
    }

    return [
      "P.O. Box address is not allowed for local residential address",
      "Attach copy of utilities bill or tenancy agreement for uncompleted address details such as without house's unit/lot number, name of apartment building, lane or village.",
    ]
  }

  statementCopywriting(): string {
    let statementsList = []

    if (this.language.isMalay()) {
      statementsList = [
        `Dengan meneruskan, anda mengisytiharkan bahawa semua maklumat yang dihantar kepada Sistem iCompany adalah benar, tepat, dan dibuat dengan niat baik.`,
        `Di bawah Seksyen 593 Akta Syarikat 2016, memberikan maklumat palsu atau mengelirukan kepada SSM adalah satu kesalahan jenayah yang boleh dihukum denda sehingga RM3,000,000, penjara sehingga 10 tahun, atau kedua-duanya sekali.`,
      ]

      if (this.isShowMoreStatement.value) {
        const moreStatements = [
          `Semua Pengguna iCompany mestilah berumur 18 tahun ke atas semasa pendaftaran dan semasa eKYC. Selaras dengan Perkara 5 dan Perkara 8 Perlembagaan Persekutuan dan nilai-nilai sivik yang terkandung dalam Rukun Negara, anda dianggap mampu melakukan tingkah laku sivik asas, mempunyai akal budi, dan kesopanan umum.`,
          `iCompany berhak untuk menolak, menafikan, atau mengabaikan mana-mana Pengguna yang gagal menunjukkan tingkah laku yang bertanggungjawab dan sah, atau yang tertakluk kepada halangan undang-undang di bawah mana-mana undang-undang, termasuk tetapi tidak terhad kepada sekatan kebankrapan.`,
          `iCompany tidak bertanggungjawab ke atas sebarang maklumat yang tidak betul, tidak lengkap, atau mengelirukan yang dihantar. Segala liabiliti undang-undang kekal sepenuhnya dengan Pengguna.`,
          `Kami tidak melayan aduan, tuduhan, buli, intimidasi, atau ancaman yang timbul daripada kecuaian anda sendiri, arahan anda sendiri, kegagalan anda untuk mematuhi arahan asas, atau tafsiran peribadi anda terhadap undang-undang mengikut kehendak dan angan-angan anda.`,
          `Sdn Bhd Anda. Maklumat Anda. Tanggungjawab Anda. Sila lihat Terma Penggunaan kami.`,
        ]

        statementsList = statementsList.concat(moreStatements)
      }
    } else {
      statementsList = [
        `By continuing, you declare that all information submitted to iCompany Systems is true, accurate, and made in
          good faith.`,
        `Under Section 593 of the Companies Act 2016, providing false or misleading information to SSM is a criminal
          offence punishable by a fine of up to RM3,000,000, imprisonment of up to 10 years, or both.`,
      ]

      if (this.isShowMoreStatement.value) {
        const moreStatements = [
          `All Users of iCompany must be 18 years old or above at registration and during eKYC. Consistent with Article 5
          and Article 8 of the Federal Constitution and the civic values embodied in the Rukun Negara, you are presumed to
          be capable of basic civic conduct, common sense, and common courtesy.`,
          `iCompany reserves the right to refuse, deny, or ignore any User who fails to demonstrate responsible and lawful
          behaviour, or who is subject to legal impediments under any law, including but not limited to bankruptcy
          restrictions.`,
          `iCompany is not responsible for any incorrect, incomplete, or misleading information submitted. All legal
          liability remains solely with the User.`,
          `We do not entertain complaints, accusations, bullying, intimidation, or threats arising from your own oversight,
          your own instructions, your failure to follow basic directions, or your personal misinterpretation of the law
          according to your whims and fancies.`,
          `Your Sdn Bhd. Your information. Your responsibility. Please see our Terms of Use.`,
        ]

        statementsList = statementsList.concat(moreStatements)
      }
    }

    return statementsList
      .map((s) => {
        return `<p>${s}</p>`
      })
      .join("")
  }

  cancelLabel(): string {
    return this.language.isMalay() ? "Batal" : "Cancel"
  }

  proceedLabel(): string {
    if (this.isInEditMode.value) {
      return this.language.isMalay() ? "Simpan" : "Save"
    }

    return this.language.isMalay() ? "Kemas Kini" : "Edit"
  }

  //salutations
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

  get isShowCustomSalutation(): boolean {
    return this.selectedSalutation.value === Salutations.Others
  }

  get selectedSalutationName(): string {
    return this.selectedSalutation.value ?? ""
  }

  // registered email & phone
  get hasRegisteredEmailChanged(): boolean {
    return this.originalRegisteredEmail.value !== this.registeredEmail.value
  }

  get hasRegisteredPhoneChanged(): boolean {
    return this.originalRegisteredPhone.value !== this.registeredPhone.value
  }
}
