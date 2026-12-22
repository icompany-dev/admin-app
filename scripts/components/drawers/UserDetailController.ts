import { User } from "~/scripts/models/User"
import { BaseDrawerController } from "./BaseDrawerController"
import type { PropsDrawerUserDetail } from "~/scripts/props/PropsDrawerUserDetail"
import { StringUtil } from "~/scripts/utils/String"
import { UserDetail } from "~/scripts/models/UserDetail"
import { Error } from "~/scripts/library/Error"
import { Toast } from "~/scripts/library/Toast"
import { SelectOption } from "~/scripts/types/SelectOption"
import { Salutations } from "~/scripts/constants/UserProfile"
import * as pdfjsLib from "pdfjs-dist"
import { PDFCanvasItem } from "~/scripts/types/PDFCanvasItem"
import type { PDFPageProxy } from "pdfjs-dist"
import { Location } from "~/scripts/models/Location"

export class UserDetailController extends BaseDrawerController {
  user: Ref<User> = ref<User>(new User())
  userDetail: Ref<UserDetail> = ref<UserDetail>(new UserDetail())

  isProfileImageEnlarged: Ref<boolean> = ref<boolean>(false)
  isIdentificationFileEnlarged: Ref<boolean> = ref<boolean>(false)
  isAltIdentificationFileEnlarged: Ref<boolean> = ref<boolean>(false)

  isVerifiedEmail: Ref<boolean> = ref<boolean>(false)
  isVerifiedPhone: Ref<boolean> = ref<boolean>(false)

  isFileEnlarged: Ref<boolean> = ref<boolean>(false)

  isUpdating: Ref<boolean> = ref<boolean>(false)
  isUpdatingEmailVerifiedAt: Ref<boolean> = ref<boolean>(false)
  isUpdatingPhoneVerifiedAt: Ref<boolean> = ref<boolean>(false)

  identificationFileNumberOfPages = ref<number>(1)
  identificationFileCanvases: Record<number, HTMLCanvasElement | null> = {}

  altIdentificationFileNumberOfPages = ref<number>(1)
  altIdentificationFileCanvases: Record<number, HTMLCanvasElement | null> = {}

  addressRef: any | null = null

  dateOfBirth: Ref<string | null> = ref<string | null>(null)
  passportExpiryDate: Ref<string | null> = ref<string | null>(null)

  dayjs = useDayjs()

  constructor(props: PropsDrawerUserDetail, emitEvents: any) {
    super(emitEvents)

    this.setDataFromProps(props)
  }

  setDataFromProps(props: PropsDrawerUserDetail): void {
    this.user.value = new User(props.user)
    this.userDetail.value = new UserDetail(props.user.detail)

    this.dateOfBirth.value = this.dayjs(this.userDetail.value.dateOfBirth).format("YYYY-MM-DD")
    this.passportExpiryDate.value = StringUtil.isNullOrEmpty(this.userDetail.value.passportExpiryDate)
      ? null
      : this.dayjs(this.userDetail.value.passportExpiryDate).format("YYYY-MM-DD")

    this.isVerifiedEmail.value = !StringUtil.isNullOrEmpty(this.user.value.emailVerifiedAt)
    this.isVerifiedPhone.value = !StringUtil.isNullOrEmpty(this.user.value.phoneVerifiedAt)

    this.renderExistingPdfs()
  }

  setIdentificationFilePageCanvas(pageNumber: number, canvas: HTMLCanvasElement | null): void {
    if (canvas) {
      this.identificationFileCanvases[pageNumber] = canvas
    } else {
      delete this.identificationFileCanvases[pageNumber]
    }
  }

  setAltIdentificationFilePageCanvas(pageNumber: number, canvas: HTMLCanvasElement | null): void {
    if (canvas) {
      this.altIdentificationFileCanvases[pageNumber] = canvas
    } else {
      delete this.altIdentificationFileCanvases[pageNumber]
    }
  }

  setAddressRef(addressRef: any): void {
    this.addressRef = addressRef
  }

  resetValues(): void {
    this.user.value = new User()
    this.userDetail.value = new UserDetail()

    this.isVerifiedEmail.value = false
    this.identificationFileCanvases = {}
    this.altIdentificationFileCanvases = {}

    this.isProfileImageEnlarged.value = false
    this.isIdentificationFileEnlarged.value = false
    this.isAltIdentificationFileEnlarged.value = false
  }

  async onProceedClicked(): Promise<void> {
    if (this.isUpdating.value) {
      return
    }

    this.isUpdating.value = true
    this.userDetail.value.dateOfBirth = this.dateOfBirth.value
    this.userDetail.value.passportExpiryDate = this.passportExpiryDate.value ?? ""
    this.user.value.detail = new UserDetail(this.userDetail.value)

    try {
      let repository = useUserStore()
      await this.user.value.update(repository)

      let toastTitle = this.language.isMalay() ? "Maklumat telah dikemaskini." : "The details are updated."
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.emitEvents("updated", this.user.value)

      this.hide()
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
    if (!this.isProfileImageEnlarged.value) {
      return
    }

    this.isProfileImageEnlarged.value = false
  }

  async onEnlargeIdentificationFileClicked(): Promise<void> {
    if (!this.hasIdentificationFront) {
      return
    }

    this.isIdentificationFileEnlarged.value = true
    if (this.isIdentificationFileUrlPdf) {
      await nextTick()
      await this.renderIdentificationFilePdf()
    }
  }

  onMinimizeIdentificationFileClicked(): void {
    if (!this.isIdentificationFileEnlarged.value) {
      return
    }

    this.isIdentificationFileEnlarged.value = false
    if (this.isIdentificationFileUrlPdf) {
      nextTick(() => this.renderIdentificationFilePdf())
    }
  }

  async onEnlargeAltIdentificationFileClicked(): Promise<void> {
    if (!this.hasIdentificationBack) {
      return
    }

    this.isAltIdentificationFileEnlarged.value = true
    if (this.isAltIdentificationFileUrlPdf) {
      await nextTick()
      await this.renderAltIdentificationFilePdf()
    }
  }

  onMinimizeAltIdentificationFileClicked(): void {
    if (!this.isAltIdentificationFileEnlarged.value) {
      return
    }

    this.isAltIdentificationFileEnlarged.value = false
    if (this.isAltIdentificationFileUrlPdf) {
      nextTick(() => this.renderAltIdentificationFilePdf())
    }
  }

  async updateEmailVerified(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.user.value.id) || this.isUpdatingEmailVerifiedAt.value) {
      return
    }

    this.isVerifiedEmail.value = !this.isVerifiedEmail.value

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

    this.isVerifiedPhone.value = !this.isVerifiedPhone.value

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

  // Render Identification files
  async renderExistingPdfs(): Promise<void> {
    if (this.hasIdentificationFront && this.isIdentificationFileUrlPdf) {
      await this.renderIdentificationFilePdf()
    }
    if (this.hasIdentificationBack && this.isAltIdentificationFileUrlPdf) {
      await this.renderAltIdentificationFilePdf()
    }
  }

  async renderIdentificationFilePdf(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.identificationFileUrl)) {
      return
    }

    await this.renderAllPages(this.identificationFileUrl, this.identificationFileCanvases, () =>
      this.loadIdentificationPdf()
    )
  }

  async renderAltIdentificationFilePdf(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.altIdentificationFileUrl)) {
      return
    }

    await this.renderAllPages(this.altIdentificationFileUrl, this.altIdentificationFileCanvases, () =>
      this.loadAltIdentificationPdf()
    )
  }

  async loadIdentificationPdf() {
    const loadingTask = pdfjsLib.getDocument(this.identificationFileUrl)
    const pdf = await loadingTask.promise
    this.identificationFileNumberOfPages.value = pdf.numPages
    return pdf
  }

  async loadAltIdentificationPdf() {
    const loadingTask = pdfjsLib.getDocument(this.altIdentificationFileUrl)
    const pdf = await loadingTask.promise
    this.altIdentificationFileNumberOfPages.value = pdf.numPages
    return pdf
  }

  async renderPdf(
    pdfUrl: string,
    pageCanvases: Record<number, HTMLCanvasElement | null>,
    loadPdf: Function
  ): Promise<void> {
    if (StringUtil.isNullOrEmpty(pdfUrl)) {
      return
    }

    await this.renderAllPages(pdfUrl, pageCanvases, loadPdf)
  }

  async renderPage(page: PDFPageProxy, canvas: HTMLCanvasElement): Promise<void> {
    const defaultViewport = page.getViewport({ scale: 2 })
    const viewportWidth = defaultViewport.width
    const viewportHeight = defaultViewport.height

    const viewport = page.getViewport({ scale: 2 })

    const context = canvas.getContext("2d")

    if (!context) {
      return
    }

    canvas.width = viewport.width
    canvas.height = viewport.height

    await page.render({ canvas: canvas, canvasContext: context, viewport }).promise
  }

  async renderAllPages(
    pdfUrl: string,
    pageCanvases: Record<number, HTMLCanvasElement | null>,
    loadPdf: Function
  ): Promise<void> {
    if (StringUtil.isNullOrEmpty(pdfUrl)) {
      return
    }

    const pdf = await loadPdf()
    await nextTick()

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const canvas = pageCanvases[pageNumber]
      if (!canvas) {
        continue
      }

      const page = await pdf.getPage(pageNumber)
      await this.renderPage(page, canvas)
    }
  }

  onGenderClicked(gender: string): void {
    this.userDetail.value.gender = gender
  }

  onUpdateAddressLine1(data: any): void {
    if (!this.userDetail.value.location) {
      this.userDetail.value.location = new Location()
    }
    this.userDetail.value.location.addressLine1 = data
  }

  onUpdateAddressLine2(data: any): void {
    if (!this.userDetail.value.location) {
      this.userDetail.value.location = new Location()
    }

    this.userDetail.value.location.addressLine2 = data
  }

  onUpdateAddressLine3(data: any): void {
    if (!this.userDetail.value.location) {
      this.userDetail.value.location = new Location()
    }

    this.userDetail.value.location.addressLine3 = data
  }

  onUpdateState(data: any): void {
    if (!this.userDetail.value.location) {
      this.userDetail.value.location = new Location()
    }

    this.userDetail.value.location.state = data
  }

  onUpdateCity(data: any): void {
    if (!this.userDetail.value.location) {
      this.userDetail.value.location = new Location()
    }

    this.userDetail.value.location.city = data
  }

  onUpdatePostcode(data: any): void {
    if (!this.userDetail.value.location) {
      this.userDetail.value.location = new Location()
    }

    this.userDetail.value.location.postcode = data
  }

  onUpdateCountry(data: any): void {
    if (!this.userDetail.value.location) {
      this.userDetail.value.location = new Location()
    }

    this.userDetail.value.location.country = data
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

  get passportExpiryLabel(): string {
    return this.language.isMalay() ? "Tarikh Luput Paspot" : "Passport Expiry Date"
  }

  get isIdentificationMyKad(): boolean {
    return this.userDetail.value.identificationType === "ic"
  }

  get hasIdentificationFront(): boolean {
    return !StringUtil.isNullOrEmpty(this.userDetail.value.verificationFile?.id ?? "")
  }

  get hasIdentificationBack(): boolean {
    return !StringUtil.isNullOrEmpty(this.userDetail.value.verificationFileAlt?.id ?? "")
  }

  get identificationDocFrontLabel(): string {
    if (this.isIdentificationMyKad) {
      return this.language.isMalay() ? "Muka Hadapan MyKad" : "Front of MyKad"
    }

    return this.language.isMalay() ? "Salinan Passport" : "Scanned Passport"
  }

  get identificationDocBackLabel(): string {
    if (!this.isIdentificationMyKad) {
      return ""
    }

    return this.language.isMalay() ? "Muka Belakang MyKad" : "Back of MyKad"
  }

  get identificationFileUrl(): string {
    return this.userDetail.value.verificationFile?.url ?? ""
  }

  get isIdentificationFileUrlPdf(): boolean {
    return StringUtil.contains(this.identificationFileUrl, "pdf")
  }

  get altIdentificationFileUrl(): string {
    return this.userDetail.value.verificationFileAlt?.url ?? ""
  }

  get isAltIdentificationFileUrlPdf(): boolean {
    return StringUtil.contains(this.altIdentificationFileUrl, "pdf")
  }

  get raceLabel(): string {
    return this.language.isMalay() ? "Bangsa" : "Race"
  }

  get raceOptions(): SelectOption[] {
    return [
      new SelectOption("malay", "malay", this.language.isMalay() ? "Melayu" : "Malay"),
      new SelectOption("chinese", "chinese", this.language.isMalay() ? "Cina" : "Chinese"),
      new SelectOption("indian", "indian", this.language.isMalay() ? "India" : "Indian"),
      new SelectOption("others", "others", this.language.isMalay() ? "Others" : "Others"),
    ]
  }

  get isShowOtherRace(): boolean {
    return this.userDetail.value.race === "others" || !StringUtil.isNullOrEmpty(this.userDetail.value.customRace)
  }

  get genderLabel(): string {
    return this.language.isMalay() ? "Jantina" : "Gender"
  }

  get maleLabel(): string {
    return this.language.isMalay() ? "Lelaki" : "Male"
  }

  get femaleLabel(): string {
    return this.language.isMalay() ? "Perempuan" : "Female"
  }

  get isMale(): boolean {
    return this.userDetail.value.gender === "male"
  }

  get isFemale(): boolean {
    return this.userDetail.value.gender === "female"
  }

  get dateOfBirthLabel(): string {
    return this.language.isMalay() ? "Tarikh Lahir" : "Date of Birth"
  }

  get addressLabel(): string {
    return this.language.isMalay() ? "Alamat Tempat Tinggal" : "Residential Address"
  }

  get userAddress(): Location {
    return this.userDetail.value.location ?? new Location()
  }

  get citizenshipLabel(): string {
    return this.language.isMalay() ? "Kewarganegaraan" : "Nationality"
  }
}
