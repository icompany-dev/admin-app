import { CompanyConstants } from "~/scripts/constants/Company"
import { CompanySecretaryLicenseType } from "~/scripts/constants/CompanySecretary"
import { DocumentTargets } from "~/scripts/constants/DocumentTargets"
import { SecretaryInformation } from "~/scripts/constants/SecretaryInformation"
import { StatusConstants } from "~/scripts/constants/Status"
import { AnnualReturnXBRLGenerator } from "~/scripts/library/AnnualReturnXBRLGenerator"
import { DocumentsAndForms } from "~/scripts/library/DocumentsAndForms"
import { Error } from "~/scripts/library/Error"
import { Filter } from "~/scripts/library/Filter"
import { Toast } from "~/scripts/library/Toast"
import { UploadedDocumentChecker } from "~/scripts/library/UploadedDocumentChecker"
import { AnnualReturnLodgementData, AnnualReturnShareholder } from "~/scripts/models/AnnualReturnLodgementData"
import { Company } from "~/scripts/models/Company"
import { CompanyAnnualReturnRequest } from "~/scripts/models/CompanyAnnualReturnRequest"
import { CompanyAssignedSecretary } from "~/scripts/models/CompanyAssignedSecretary"
import type { CompanyBranch } from "~/scripts/models/CompanyBranch"
import { Director } from "~/scripts/models/Director"
import { City, Country, State } from "~/scripts/models/Location"
import type { MsicCode } from "~/scripts/models/MsicCode"
import type { MsicCodeAssign } from "~/scripts/models/MsicCodeAssign"
import { Shareholder } from "~/scripts/models/Shareholder"
import { User } from "~/scripts/models/User"
import { UserDetail } from "~/scripts/models/UserDetail"
import { PropsSendReminder } from "~/scripts/props/PropsSendReminder"
import { PropsShareholderDetail } from "~/scripts/props/PropsShareholderDetail"
import { PropsUploadDocument } from "~/scripts/props/PropsUploadDocument"
import { PropsUserDetail } from "~/scripts/props/PropsUserDetail"
import type { ARShareCapital, AnnualReturnData } from "~/scripts/types/AnnualReturnXBRLGenerator"
import type { CompanyDocument } from "~/scripts/types/CompanyDocument"
import { Secretary } from "~/scripts/types/Secretary"
import { StringUtil } from "~/scripts/utils/String"

export class AnnualReturnController {
  companyId: Ref<string> = ref<string>("")
  company: Ref<Company> = ref<Company>(new Company())
  companyAnnualReturnRequest = ref<CompanyAnnualReturnRequest>(new CompanyAnnualReturnRequest())

  directors: Ref<Director[]> = ref<Director[]>([])
  shareholders: Ref<Shareholder[]> = ref<Shareholder[]>([])

  uploadedDocumentChecker = ref<UploadedDocumentChecker>(new UploadedDocumentChecker(""))
  documentsAndForms = ref<DocumentsAndForms>(new DocumentsAndForms(""))

  isLoading: Ref<boolean> = ref<boolean>(false)
  isGenerating: Ref<boolean> = ref<boolean>(false)
  isGeneratingBO: Ref<boolean> = ref<boolean>(false)

  viewDocumentRef: any | null = null
  isViewingDocument: Ref<boolean> = ref<boolean>(false)

  uploadDocumentRef: any | null = null
  isUploadingDocument: Ref<boolean> = ref<boolean>(false)

  sendReminderRef: any | null = null

  emitEvents: any | null = null

  language = useLanguage()

  companySecretaries: Ref<CompanyAssignedSecretary[]> = ref<CompanyAssignedSecretary[]>([])

  assignedSecretaries: Ref<CompanyAssignedSecretary[]> = ref<CompanyAssignedSecretary[]>([])

  annualReturnDataForYear: Ref<AnnualReturnLodgementData> = ref<AnnualReturnLodgementData>(
    new AnnualReturnLodgementData()
  )

  isMarkingAsSubmitted: Ref<boolean> = ref<boolean>(false)
  submissionDate: Ref<string> = ref<string>("")

  constructor(company: Company, emitEvents: any) {
    this.setCompany(company)
    this.emitEvents = emitEvents
  }

  async setCompany(company: Company): Promise<void> {
    this.company.value = new Company(company)

    this.companySecretaries.value = this.companyAssignedSecretaries

    if (this.company.value.id !== this.companyId.value) {
      this.companyId.value = this.company.value.id
      this.documentsAndForms.value.companyId = this.companyId.value
      this.uploadedDocumentChecker.value = new UploadedDocumentChecker(this.companyId.value)
    }
    await this.initializeData()
  }

  setViewDocumentRef(viewDocumentRef: any): void {
    this.viewDocumentRef = viewDocumentRef
  }

  setUploadDocumentRef(uploadDocumentRef: any): void {
    this.uploadDocumentRef = uploadDocumentRef
  }

  setSendReminderRef(sendReminderRef: any): void {
    this.sendReminderRef = sendReminderRef
  }

  async initializeData(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value) || this.isLoading.value) {
      return
    }

    try {
      this.isLoading.value = true

      await Promise.all([
        this.fetchDataForLodgeYear(),
        this.fetchAnnualReturn(),
        this.documentsAndForms.value.init(),
        this.uploadedDocumentChecker.value.fetchDocuments(),
      ])
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForFetch()
        error.handle()
      }
    } finally {
      this.isLoading.value = false
    }
  }

  async fetchAnnualReturn(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

    let repository = useCompanyAnnualReturnRequestStore()
    let filter = new Filter()
    filter.companyId = this.companyId.value
    filter.take = 5
    filter.sortOrder = "desc"
    filter.orderBy = "year"
    let response = await repository.fetchAll(filter)

    if (response.totalRecords <= 0) {
      console.log("empty?")
      this.setEmptyApplication()
      return
    }

    let requestsForYear = response.data
      .map((d: any) => {
        return new CompanyAnnualReturnRequest(d)
      })
      .filter((d: CompanyAnnualReturnRequest) => {
        return d.year === this.yearToLodge
      })

    if (requestsForYear.length <= 0) {
      this.setEmptyApplication()
      return
    }

    let paidForYear = requestsForYear.find((d: CompanyAnnualReturnRequest) => {
      return !StringUtil.isNullOrEmpty(d.paidAt)
    })

    if (!paidForYear) {
      this.companyAnnualReturnRequest.value = new CompanyAnnualReturnRequest(requestsForYear[0])
      return
    }

    this.companyAnnualReturnRequest.value = new CompanyAnnualReturnRequest(paidForYear)
  }

  async fetchDataForLodgeYear(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

    let dayjs = useDayjs()
    let repository = useCompanyAnnualReturnStore()
    let filter = new Filter()
    filter.companyId = this.companyId.value
    filter.startDate = this.annualReturnDate

    let response = await repository.fetchDataForLodgeYear(filter)

    this.annualReturnDataForYear.value = new AnnualReturnLodgementData(response)
    this.directors.value = this.annualReturnDataForYear.value.directors.map((d: Director) => {
      let director = new Director(d)
      director.birthdate = director.user?.detail?.birthdate ?? ""
      director.citizenship = director.user?.detail?.citizenship ?? ""
      director.race = director.user?.detail?.race ?? ""
      director.gender = director.user?.detail?.gender ?? ""
      return director
    })

    this.shareholders.value = this.annualReturnDataForYear.value.shareholders.map((s: AnnualReturnShareholder) => {
      let shareholder = new Shareholder(s.shareholder)
      shareholder.birthdate = shareholder.user?.detail?.birthdate ?? ""
      shareholder.citizenship = shareholder.user?.detail?.citizenship ?? ""
      shareholder.race = shareholder.user?.detail?.race ?? ""
      shareholder.gender = shareholder.user?.detail?.gender ?? ""
      return shareholder
    })

    this.assignedSecretaries.value = this.annualReturnDataForYear.value.secretaries
  }

  async fetchDirectors(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

    let repository = useDirectorStore()
    let response = await repository.fetchAllForCompany(this.companyId.value)

    this.directors.value = response.map((d: any) => {
      return new Director(d)
    })

    let promises: any[] = []

    this.directors.value.forEach((d: Director) => {
      promises.push(
        d.getRegisteredUser(useUserStore()).then((r) => {
          let dayjs = useDayjs()
          d.user = new User(r)
          d.birthdate = dayjs(d.user?.detail?.birthdate ?? "").format("YYYY-MM-DD")
          d.citizenship = d.user?.detail?.citizenship ?? ""
          d.race = d.user?.detail?.race ?? ""
          d.gender = d.user?.detail?.gender ?? ""
        })
      )
    })

    await Promise.all(promises)
  }

  async fetchShareholders(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

    let repository = useShareholderStore()
    let response = await repository.fetchAllForCompany(this.companyId.value)

    this.shareholders.value = response.map((d: any) => {
      return new Shareholder(d)
    })

    let promises = this.shareholders.value.map((d: Shareholder) => {
      return d.getRegisteredUser(useUserStore()).then((r) => {
        let dayjs = useDayjs()
        d.user = new User(r)
        d.birthdate = dayjs(d.user?.detail?.birthdate ?? "").format("YYYY-MM-DD")
        d.citizenship = d.user?.detail?.citizenship ?? ""
        d.race = d.user?.detail?.race ?? ""
        d.gender = d.user?.detail?.gender ?? ""
      })
    })

    await Promise.all(promises)
  }

  getUserDetailProps(human: Director | Shareholder): PropsUserDetail {
    let props = new PropsUserDetail(human.user ?? new User(), human.user?.detail ?? new UserDetail())

    props.isEditable = true

    return props
  }

  getShareholderProps(shareholder: Shareholder): PropsShareholderDetail {
    let props = new PropsShareholderDetail(shareholder)
    props.isEditable = true

    return props
  }

  setEmptyApplication(): void {
    this.companyAnnualReturnRequest.value = new CompanyAnnualReturnRequest()
    this.companyAnnualReturnRequest.value.companyId = this.companyId.value
    this.companyAnnualReturnRequest.value.year = this.yearToLodge
  }

  getDateOfAppointment(human: Director | Shareholder): string {
    let time = useLocalTime()
    return time.formatDateOnlyFull(human.dateAppointed ?? "")
  }

  onSection68Clicked(): void {
    if (!this.isSection68Uploaded || !this.viewDocumentRef) {
      return
    }

    this.viewDocumentRef.show()
    this.isViewingDocument.value = true
  }

  onHideSection68(): void {
    this.isViewingDocument.value = false
  }

  getBranchAddressLine1(companyBranch: CompanyBranch): string {
    return companyBranch.location?.addressLine1?.toUpperCase() ?? ""
  }

  getBranchAddressLine2(companyBranch: CompanyBranch): string {
    return companyBranch.location?.addressLine2?.toUpperCase() ?? ""
  }

  getBranchAddressLine3(companyBranch: CompanyBranch): string {
    return companyBranch.location?.addressLine3?.toUpperCase() ?? ""
  }

  getBranchAddressPostcode(companyBranch: CompanyBranch): string {
    return companyBranch.location?.postcode ?? ""
  }

  getBranchAddressCity(companyBranch: CompanyBranch): string {
    return companyBranch.location?.city?.name.toUpperCase() ?? ""
  }

  getBranchAddressState(companyBranch: CompanyBranch): string {
    return companyBranch.location?.state?.name.toUpperCase() ?? ""
  }

  getBranchAddressCountry(companyBranch: CompanyBranch): string {
    return companyBranch.location?.country?.name.toUpperCase() ?? ""
  }

  onInputDirectorBirthdate(date: string, index: number): void {
    let director = this.directors.value[index] ?? null
    if (!director) {
      return
    }
    console.log("date changed?", date)
    director.birthdate = date
  }

  onInputDirectorPassportExpiryDate(date: string, index: number): void {
    let director = this.directors.value[index] ?? null
    if (!director) {
      return
    }

    director.passportExpiryDate = date
  }

  onInputDirectorNationality(nationality: string, index: number): void {
    let director = this.directors.value[index] ?? null
    if (!director) {
      return
    }

    director.citizenship = nationality
  }

  onInputShareholderBirthdate(date: string, index: number): void {
    let shareholder = this.shareholders.value[index] ?? null
    if (!shareholder) {
      return
    }

    shareholder.birthdate = date
  }

  onInputShareholderPassportExpiryDate(date: string, index: number): void {
    let shareholder = this.shareholders.value[index] ?? null
    if (!shareholder) {
      return
    }

    shareholder.passportExpiryDate = date
  }

  onSelectedShareholdingCategory(category: string, index: number): void {
    let shareholder = this.shareholders.value[index] ?? null
    if (!shareholder) {
      return
    }

    shareholder.shareholdingCategory = category
  }

  onInputShareholderNationality(nationality: string, index: number): void {
    let shareholder = this.shareholders.value[index] ?? null
    if (!shareholder) {
      return
    }

    shareholder.citizenship = nationality
  }

  onUpdateShareholderAddressLine1(addressLine1: string, index: number): void {
    let shareholder = this.shareholders.value[index] ?? null
    if (!shareholder) {
      return
    }

    shareholder.location.addressLine1 = addressLine1
  }

  onUpdateShareholderAddressLine2(addressLine2: string, index: number): void {
    let shareholder = this.shareholders.value[index] ?? null
    if (!shareholder) {
      return
    }

    shareholder.location.addressLine2 = addressLine2
  }

  onUpdateShareholderAddressLine3(addressLine3: string, index: number): void {
    let shareholder = this.shareholders.value[index] ?? null
    if (!shareholder) {
      return
    }

    shareholder.location.addressLine3 = addressLine3
  }

  onUpdateShareholderAddressPostcode(addressPostcode: string, index: number): void {
    let shareholder = this.shareholders.value[index] ?? null
    if (!shareholder) {
      return
    }

    shareholder.location.postcode = addressPostcode
  }

  onUpdateShareholderAddressCity(city: City, index: number): void {
    let shareholder = this.shareholders.value[index] ?? null
    if (!shareholder) {
      return
    }

    shareholder.location.city = new City(city)
  }

  onUpdateShareholderAddressState(state: State, index: number): void {
    let shareholder = this.shareholders.value[index] ?? null
    if (!shareholder) {
      return
    }

    shareholder.location.state = new State(state)
  }

  onUpdateShareholderAddressCountry(country: Country, index: number): void {
    let shareholder = this.shareholders.value[index] ?? null
    if (!shareholder) {
      return
    }

    shareholder.location.country = new Country(country)
  }

  onSecretaryClicked(secretary: CompanyAssignedSecretary): void {
    if (this.isSecretarySelected(secretary)) {
      this.companySecretaries.value = this.companySecretaries.value.filter((s: CompanyAssignedSecretary) => {
        return s.identificationNumber !== secretary.identificationNumber
      })
    } else {
      this.companySecretaries.value.push(secretary)
    }
  }

  isSecretarySelected(secretary: CompanyAssignedSecretary): boolean {
    return this.companySecretaries.value.some((s: CompanyAssignedSecretary) => {
      return s.identificationNumber === secretary.identificationNumber
    })
  }

  onSendReminderClicked(): void {
    if (!this.sendReminderRef) {
      return
    }

    this.sendReminderRef.show()
  }

  onSecretaryUpdated(secretary: CompanyAssignedSecretary): void {
    let matchedIndex = this.assignedSecretaries.value.findIndex((cas: CompanyAssignedSecretary) => {
      return cas.identificationNumber === secretary.identificationNumber || cas.id === secretary.id
    })

    if (matchedIndex >= 0) {
      this.assignedSecretaries.value[matchedIndex] = new CompanyAssignedSecretary(secretary)
      return
    }

    this.assignedSecretaries.value.push(new CompanyAssignedSecretary(secretary))
  }

  async onGenerateXBRLClicked(): Promise<void> {
    if (this.isGenerating.value) {
      return
    }

    try {
      this.isGenerating.value = true

      let generator = new AnnualReturnXBRLGenerator()
      generator.setAnnualReturnData(this.annualReturnData)

      let xbrlPackage = generator.generateXBRLPackage()
      if (!xbrlPackage) {
        let error = new Error()
        error.type = Error.ERROR_TYPE_DATA
        error.title = this.language.isMalay() ? "Pakej XBRL adalah kosong" : "XBRL Package is Null"
        throw error
      }

      let { zipBlob, sizeBytes } = await generator.createZipBlobFromPackage(
        xbrlPackage.xbrlFilename,
        xbrlPackage.scmCsvFileName,
        xbrlPackage.pmCsvFileName,
        xbrlPackage.xbrlXml,
        xbrlPackage.pmCsv,
        xbrlPackage.scmCsv
      )
      const blobUrl = window.URL.createObjectURL(zipBlob)
      const link = document.createElement("a")
      link.href = blobUrl
      link.setAttribute("download", xbrlPackage.filename)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(blobUrl)
    } catch (e) {
      console.error(e)
      if (e instanceof Error) {
        e.handle()
      }
    } finally {
      this.isGenerating.value = false
    }
  }

  async onGenerateBOAnnexureTxtClicked(): Promise<void> {
    try {
      let dayjs = useDayjs()
      this.isGeneratingBO.value = true
      let detailsOfBO = this.shareholders.value.map((s: Shareholder, index: number) => {
        let type = s.isCorporateRepresentative() ? "Corporate" : "Individual"
        let details = s.user?.detail ?? new UserDetail()

        let isDirector = this.directors.value.some((d: Director) => {
          return d.email === s.email
        })

        let dayjs = useDayjs()
        let dateAppointed = dayjs(s.dateAppointed).format("DD/MM/YYYY")

        let citizenship = type === "Corporate" ? "" : details.citizenship.toUpperCase()
        let dateOfBirth = ""

        if (type === "Individual" && details.identificationType === "ic") {
          let currentYear = dayjs().year()
          let firstTwoNumber = currentYear.toString().substring(0, 2)
          let yearOfBirthString = `${firstTwoNumber}${details.identification.substring(0, 2)}`
          let yearOfBirth = parseInt(yearOfBirthString)
          if (yearOfBirth > currentYear) {
            yearOfBirth = yearOfBirth - 100
          }

          let birthMonth = details.identification.substring(2, 4)
          let birthDate = details.identification.substring(4, 2)
          dateOfBirth = `${birthDate}/${birthMonth}/${yearOfBirth}`
        }

        let identification = type === "Corporate" ? "" : details.identification
        let gender = type === "Corporate" ? "" : details.gender.toUpperCase()
        let race = type === "Corporate" ? "" : details.race.toUpperCase()

        return `${index + 1}    ${type}    ${s.fullName()}    ${s.location?.addressLine1.toUpperCase()}    ${s.location?.addressLine2?.toUpperCase() ?? ""}        ${s.location?.postcode} ${s.location?.city?.name.toUpperCase() ?? ""}    ${s.location?.country?.name.toUpperCase() ?? ""}     ${s.location?.state?.name.toUpperCase() ?? ""}                                   ${s.email}    ${citizenship}    ${dateOfBirth}    ${race}    ${gender}    ${identification}    ${isDirector ? "COMPANY DIRECTOR" : ""}    Direct - Criteria A    ${s.percentageShares}            ${dateAppointed}`
      })

      let txt = `Beneficial Owner Count [Axis]   *Type Of Bo *Full Name  Address Of  Usual Place Of  Residence  Address Line 1   Address Of  Usual Place Of  Residence Address Line 2    Address Of  Usual Place Of  Residence Address Line 3    Address Of  Usual Place Of  Residence Postcode  Address Of  Usual Place Of  Residence Town  Address Of  Usual Place Of  Residence Country   Address Of  Usual Place Of  Residence State Office Address Address Line 1   Office Address Address Line 2   Office Address Address Line 3   Office Address Postcode Office Address Town Office Address Country  Office Address State    Business/ Address If Any Address Line 1 Business/ Address If Any Address Line 2 Business/ Address If Any Address Line 3 Business/ Address If Any Postcode   Business/ Address If Any Town   Business/ Address If Any Country    Business/ Address If Any State  Email Address (If Any)  Nationality Date of Birth   Race    Gender  NRIC/Passport No    To State Position In The Company ,If Applicable Criteria(Ownership) Percentage of Shares/Voting Shares(%)   Criteria(Control)   Percentage of Voting Rights/Shares/Voting Shares (%)    *Date A Person Becomes Beneficial Owner
${detailsOfBO.join("\n")}
      `

      let filename = `${this.company.value.getFullName()} BO ANNEXURE.txt`
      const blob = new Blob([txt], { type: "text/plain;charset=utf-8" })
      const url = URL.createObjectURL(blob)

      const link = document.createElement("a")
      link.href = url
      link.download = filename
      link.style.display = "none"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      let toastTitle = this.language.isMalay() ? "Fail telah dijana." : "The Annexure is successfully generated."
      let toast = new Toast(toastTitle, "")
      toast.success()
    } catch (e) {
      let error = new Error()
      error.setForCUD()
      error.handle()
    } finally {
      this.isGeneratingBO.value = false
    }
  }

  uploadDocumentClicked(): void {
    if (!this.uploadDocumentRef) {
      return
    }

    this.uploadDocumentRef.show()
  }

  async onProceedUploadDocument(): Promise<void> {
    try {
      this.isUploadingDocument.value = true

      await this.uploadedDocumentChecker.value.fetchDocuments()

      let repository = useCompanyStore()

      if (!StringUtil.isNullOrEmpty(this.companyAnnualReturnRequest.value.id)) {
        await repository.postService(
          CompanyConstants.TARGET_LODGE_ANNUAL_RETURN,
          this.companyAnnualReturnRequest.value.id,
          true
        )
      }

      // Note: Disabled Notification so that cosec can trigger the notifications
      // await repository.notifyRegularise(this.companyId.value)

      let toastTitle = this.language.isMalay()
        ? "Dokumen telah dimuat naik. Penyata Tahunan telah dilengkapkan."
        : "The Document is uploaded. Annual Return is completed."
      // let toastMessage = this.language.isMalay()
      //   ? "Pengarah telah diberitahun melalui emel dan WhatsApp."
      //   : "The Directors is informed through email and WhatsApp."
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.emitEvents("goToDocuments")
    } catch (e) {
      //
    } finally {
      this.isUploadingDocument.value = false
    }
  }

  async markSubmitted(): Promise<void> {
    if (this.isMarkingAsSubmitted.value || StringUtil.isNullOrEmpty(this.companyAnnualReturnRequest.value.id)) {
      return
    }

    if (StringUtil.isNullOrEmpty(this.submissionDate.value)) {
      let error = new Error()
      error.type = Error.ERROR_TYPE_DATA
      error.title = this.language.isMalay() ? "Sila nyatakan Tarikh Serahan." : "Please specify the Lodgement Date."
      error.message = this.language.isMalay()
        ? "Tarikh ini akan digunakan untuk mengingatkan anda tentang Seksyen 68"
        : "We will use this date to remind you to upload Section 68."
      error.handle()
      return
    }

    this.isMarkingAsSubmitted.value = true
    try {
      let dayjs = useDayjs()

      let repository = useCompanyAnnualReturnRequestStore()
      let data = {
        submitted_at: dayjs(this.submissionDate.value).format("YYYY-MM-DD"),
      }

      await repository.update(this.companyAnnualReturnRequest.value.id, data)

      if (repository.error !== null) {
        throw repository.error
      }

      let toastTitle = this.language.isMalay()
        ? "Penyata Tahunan ini telah dikemaskini."
        : "The Annual Return is marked as submitted."
      let toastMessage = this.language.isMalay()
        ? "Sila muat naik Seksyen 68 dalam masa tiga hari."
        : "Please remember to upload Section 68 in three days."
      let toast = new Toast(toastTitle, toastMessage)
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
      this.isMarkingAsSubmitted.value = false
    }
  }

  get yearToLodge(): string {
    let dayjs = useDayjs()

    if (dayjs().format("YYYY") === dayjs(this.incorporationDate).format("YYYY")) {
      return dayjs().add(1, "year").format("YYYY")
    }

    return dayjs().format("YYYY")
  }

  get isPaid(): boolean {
    return (
      this.companyAnnualReturnRequest.value.status !== StatusConstants.DRAFT &&
      this.companyAnnualReturnRequest.value.status !== StatusConstants.PENDING
    )
  }

  get paymentDate(): string {
    if (this.hasSubmittedForYear) {
      return this.language.isMalay()
        ? `Telah Diserah Simpan untuk Tahun ${this.yearToLodge}`
        : `Lodged for Year ${this.yearToLodge}`
    }

    if (StringUtil.isNullOrEmpty(this.companyAnnualReturnRequest.value.paidAt)) {
      return this.language.isMalay() ? "Tiada Bayaran Diterima" : "No Payment Received"
    }

    let time = useLocalTime()

    return time.formatDateOnlyFull(this.companyAnnualReturnRequest.value.paidAt ?? "")
  }

  get incorporationDate(): string {
    return this.company.value.incorporatedAt ?? ""
  }

  get annualReturnDate(): string {
    let dayjs = useDayjs()

    return dayjs(this.incorporationDate).year(Number(this.yearToLodge)).format("YYYY-MM-DD")
  }

  get lodgementDeadline(): string {
    let dayjs = useDayjs()
    let oneMonthLater = dayjs(this.annualReturnDate).add(1, "month").format("YYYY-MM-DD")

    let time = useLocalTime()

    return time.formatDateOnlyFull(oneMonthLater)
  }

  get formattedAnnualReturn(): string {
    let time = useLocalTime()

    return time.formatDateOnlyFull(this.annualReturnDate)
  }

  get directorsForAnnualReturn(): Director[] {
    let dayjs = useDayjs()

    return this.directors.value
    // return this.directors.value.filter((d: Director) => {
    //   return dayjs(d.dateAppointed).isBefore(dayjs(this.annualReturnDate))
    // })
  }

  get shareholdersForAnnualReturn(): AnnualReturnShareholder[] {
    let dayjs = useDayjs()

    return this.annualReturnDataForYear.value.shareholders
    // return this.shareholders.value.filter((d: Shareholder) => {
    //   return dayjs(d.dateAppointed).isBefore(dayjs(this.annualReturnDate))
    // })
  }

  get loaderLabel(): string {
    return this.language.isMalay() ? "Sedang Memaut" : "Retrieving Details"
  }

  get loaderSublabel(): string {
    return this.language.isMalay() ? "untuk Penyata Tahunan" : "For Annual Return"
  }

  get paymentDateLabel(): string {
    return this.language.isMalay() ? "Bayaran diterima" : "Payment Received at"
  }

  get annualReturnLabel(): string {
    return this.language.isMalay() ? "Tarikh Penyata Tahunan" : "Annual Return Date"
  }

  get lodgementDeadlineLabel(): string {
    return this.language.isMalay() ? "Tarikh Akhir Serah Simpan" : "Lodgement Due Date"
  }

  get descriptionLabel(): string {
    return this.language.isMalay() ? "Perihal Perniagaan" : "Business Description"
  }

  get companyNameLabel(): string {
    return this.language.isMalay() ? "Nama Syarikat" : "Name of Sdn Bhd"
  }

  get registrationNumberLabel(): string {
    return this.language.isMalay() ? "No Pendaftaran SSM" : "SSM Registration No"
  }

  get businessAddressLabel(): string {
    return this.language.isMalay() ? "Alamat Perniagaan" : "Business Address"
  }

  get registeredAddressLabel(): string {
    return this.language.isMalay() ? "Alamat Berdaftar" : "Registered Address"
  }

  get branchesLabel(): string {
    return this.language.isMalay() ? "Cawangan" : "Branches"
  }

  get totalSharesLabel(): string {
    return this.language.isMalay() ? "Jumlah Saham" : "Total Shares"
  }

  get totalOrdinarySharesLabel(): string {
    return this.language.isMalay() ? "Biasa" : "Ordinary"
  }

  get totalPreferenceSharesLabel(): string {
    return this.language.isMalay() ? "Keutamaan" : "Preference"
  }

  get directorsLabel(): string {
    return this.language.isMalay() ? "Pengarah" : "Directors"
  }

  get shareholdersLabel(): string {
    return this.language.isMalay() ? "Pemegang Saham" : "Shareholders"
  }

  get dateAppointed(): string {
    return this.language.isMalay() ? "Tarikh Dilantik" : "Date Appointed"
  }

  get secretariesDetail(): string {
    return this.language.isMalay() ? "Setiausaha" : "Secretaries"
  }

  get generateXbrlLabel(): string {
    return this.language.isMalay() ? "Jana Pakej XBRL" : "Generate XBRL Package"
  }

  get completeAnnualReturnLabel(): string {
    return this.language.isMalay() ? "Telah Diserah Simpan" : "Annual Return Lodged"
  }

  get companyName(): string {
    let baseName = this.annualReturnDataForYear.value.name.toUpperCase().replace("SDN BHD", "")
    return `${baseName} SDN. BHD.`
  }

  get businessDescription(): string {
    return this.annualReturnDataForYear.value.description
  }

  get msicCodes(): MsicCode[] {
    return this.annualReturnDataForYear.value.msicCodes
  }

  get businessAddressLine1(): string {
    return this.annualReturnDataForYear.value.businessAddress?.addressLine1?.toUpperCase() ?? ""
  }

  get businessAddressLine2(): string {
    return this.annualReturnDataForYear.value.businessAddress?.addressLine2?.toUpperCase() ?? ""
  }

  get businessAddressLine3(): string {
    return this.annualReturnDataForYear.value.businessAddress?.addressLine3?.toUpperCase() ?? ""
  }

  get businessAddressPostcode(): string {
    return this.annualReturnDataForYear.value.businessAddress?.postcode ?? ""
  }

  get businessAddressCity(): string {
    return this.annualReturnDataForYear.value.businessAddress?.city?.name.toUpperCase() ?? ""
  }

  get businessAddressState(): string {
    return this.annualReturnDataForYear.value.businessAddress?.state?.name.toUpperCase() ?? ""
  }

  get businessAddressCountry(): string {
    return this.annualReturnDataForYear.value.businessAddress?.country?.name.toUpperCase() ?? ""
  }

  get registeredAddressLine1(): string {
    return this.annualReturnDataForYear.value.registeredAddress?.addressLine1?.toUpperCase() ?? ""
  }

  get registeredAddressLine2(): string {
    return this.annualReturnDataForYear.value.registeredAddress?.addressLine2?.toUpperCase() ?? ""
  }

  get registeredAddressLine3(): string {
    return this.annualReturnDataForYear.value.registeredAddress?.addressLine3?.toUpperCase() ?? ""
  }

  get registeredAddressPostcode(): string {
    return this.annualReturnDataForYear.value.registeredAddress?.postcode ?? ""
  }

  get registeredAddressCity(): string {
    return this.annualReturnDataForYear.value.registeredAddress?.city?.name.toUpperCase() ?? ""
  }

  get registeredAddressState(): string {
    return this.annualReturnDataForYear.value.registeredAddress?.state?.name.toUpperCase() ?? ""
  }

  get registeredAddressCountry(): string {
    return this.annualReturnDataForYear.value.registeredAddress?.country?.name.toUpperCase() ?? ""
  }

  get totalOrdinaryShares(): number {
    return this.annualReturnDataForYear.value.totalOrdinaryShares
    // return this.shareholders.value
    //   .map((s: Shareholder) => {
    //     return Number(s.ordinaryShares)
    //   })
    //   .reduce((a, b) => {
    //     return a + b
    //   }, 0)
  }

  get totalPreferenceShares(): number {
    return this.annualReturnDataForYear.value.totalPreferenceShares
    // return this.shareholders.value
    //   .map((s: Shareholder) => {
    //     return Number(s.preferenceShares)
    //   })
    //   .reduce((a, b) => {
    //     return a + b
    //   }, 0)
  }

  get annualReturnData(): AnnualReturnData {
    let dayjs = useDayjs()

    let shareCapital = {
      ordinarySharesCount: this.totalOrdinaryShares,
      ordinarySharesPaidAmount: this.totalOrdinaryShares,
      preferenceSharesCount: this.totalPreferenceShares,
      preferenceSharesPaidAmount: this.totalPreferenceShares,
      otherSharesCount: 0,
      otherSharesPaidAmount: 0,
      sharesPaidInCash: this.totalOrdinaryShares + this.totalPreferenceShares, //Need to corroborate with the allotment of shares for the year
      sharesPaidOtherwiseThanCash: 0, //Need to corroborate with the allotment of shares for the year
      sharesPartlyUnpaidAmount: 0, //Need to corroborate with the allotment of shares for the year
      sharesForfeitedCount: 0,
      treasurySharesCount: 0,
    }

    let isFirstAnnualReturn = dayjs(this.incorporationDate)
      .add(1, "year")
      .startOf("day")
      .isSame(dayjs(this.annualReturnDate).startOf("day"))

    let businessAddresses = [
      {
        addressLine1: this.businessAddressLine1,
        addressLine2: this.businessAddressLine2,
        addressLine3: this.businessAddressLine3,
        postcode: this.businessAddressPostcode,
        city: this.businessAddressCity,
        state: this.businessAddressState,
        country: StringUtil.isEqual(this.businessAddressCountry, "malaysia") ? "MYS" : this.businessAddressCountry,
      },
    ]

    this.annualReturnDataForYear.value.branches.forEach((cb: CompanyBranch) => {
      businessAddresses.push({
        addressLine1: this.getBranchAddressLine1(cb),
        addressLine2: this.getBranchAddressLine2(cb),
        addressLine3: this.getBranchAddressLine3(cb),
        postcode: this.getBranchAddressPostcode(cb),
        city: this.getBranchAddressCity(cb),
        state: this.getBranchAddressState(cb),
        country: this.getBranchAddressCountry(cb),
      })
    })

    return {
      companyName: this.companyName.replace("SDN BHD", "SDN. BHD."),
      companyNumber: this.company.value.registrationNumberNew,
      oldCompanyNumber: this.company.value.registrationNumberOld,
      originOfCompany: "Incorporated in Malaysia",
      statusOfCompany: "Private company",
      applicationOfSubmission: "Ordinary filing",
      isFirstAnnualReturn: isFirstAnnualReturn,
      publicCompanyMemberDisclosure: "Company with equal to or less than five hundred members",
      companyType: "Company limited by shares",
      registeredOfficeAddress: {
        addressLine1: this.registeredAddressLine1,
        addressLine2: this.registeredAddressLine2,
        addressLine3: this.registeredAddressLine3,
        postcode: this.registeredAddressPostcode,
        city: this.registeredAddressCity,
        state: this.registeredAddressState,
      },
      businessAddress: {
        addressLine1: this.businessAddressLine1,
        addressLine2: this.businessAddressLine2,
        addressLine3: this.businessAddressLine3,
        postcode: this.businessAddressPostcode,
        city: this.businessAddressCity,
        state: this.businessAddressState,
      },
      businessAddresses: businessAddresses,
      principalActivities: this.businessDescription,
      msicCode: "",
      msicCodes: this.msicCodes.map((m: MsicCode, index: number) => {
        return {
          id: m.code,
          code: m.code,
          description: m.descriptionEn,
          isPrimary: index === 0,
        }
      }),
      annualReturnDate: dayjs(this.annualReturnDate).format("YYYY-MM-DD"),
      periodStartDate: dayjs(this.annualReturnDate).subtract(1, "day").format("YYYY-MM-DD"),
      financialYearEndDate: "", //to do
      isExemptPrivateCompany: false,
      shareCapital: shareCapital,
      directors: this.directorsForAnnualReturn.map((d: Director) => {
        return {
          id: d.id,
          name: d.user?.name ?? d.name,
          idType: d.user?.detail?.identificationType === "ic" ? "MyKad" : "Passport",
          idNumber: d.user?.detail?.identification ?? "",
          // residentialAddress: d.user?.detail?.location?.getOnelineAddress() ?? "",
          residentialAddress: {
            addressLine1: d.user?.detail?.location?.addressLine1 ?? "",
            addressLine2: d.user?.detail?.location?.addressLine2 ?? "",
            addressLine3: d.user?.detail?.location?.addressLine3 ?? "",
            postcode: d.user?.detail?.location?.postcode ?? "",
            city:
              d.user?.detail?.location?.city !== null && d.user?.detail?.location?.city !== undefined
                ? d.user?.detail?.location?.city?.name !== "others"
                  ? d.user?.detail?.location?.city?.name
                  : (d.user?.detail?.location?.otherCity ?? "")
                : "",
            state:
              d.user?.detail?.location?.state !== null && d.user?.detail?.location?.state !== undefined
                ? d.user?.detail?.location?.state?.name !== "others"
                  ? d.user?.detail?.location?.state?.name
                  : (d.user?.detail?.location?.otherState ?? "")
                : "",
            country:
              d.user?.detail?.location?.country !== null && d.user?.detail?.location?.country !== undefined
                ? d.user?.detail?.location?.country?.name !== "others"
                  ? d.user?.detail?.location?.country?.name
                  : (d.user?.detail?.location?.otherCountry ?? "")
                : "",
          },
          nationality: d.user?.detail?.citizenship ?? "MALAYSIA",
          race: d.user?.detail?.race ?? "Others",
          gender: StringUtil.isEqual(d.user?.detail?.gender ?? "", "male") ? "Male" : "Female",
          email: d.user?.email ?? "",
          birthdate: dayjs(d.birthdate).format("YYYY-MM-DD"),
          designation: "Director",
          appointmentDate: dayjs(d.dateAppointed).format("YYYY-MM-DD"),
        }
      }),
      secretaries: this.companySecretaries.value.map((s: CompanyAssignedSecretary) => {
        let licenseKey = s.licenseType as keyof typeof CompanySecretaryLicenseType
        return {
          id: "",
          name: s.name,
          idType: s.identificationType,
          idNumber: s.identificationNumber,
          professionalType: CompanySecretaryLicenseType[licenseKey] ?? CompanySecretaryLicenseType.Others,
          licenseNumber: s.licenseNumber,
          practicingCertificateNumber: s.ssmPccNumber,
          residentialAddress: {
            addressLine1: s.addressLine1 ?? "",
            addressLine2: s.addressLine2 ?? "",
            addressLine3: s.addressLine3 ?? "",
            postcode: s.addressPostcode ?? "",
            city: s.addressCity ?? "",
            state: s.addressState ?? "",
            country: s.addressCountry ?? "",
          },
          registeredAddress: this.annualReturnDataForYear.value.registeredAddress?.getOnelineAddress() ?? "",
          appointmentDate: dayjs(s.dateOfAppointment).format("YYYY-MM-DD"),
          nationality: "MALAYSIAN", // need to update backend with this info
          race: s.race,
          gender: s.gender,
          birthdate: s.dateOfBirth,
        }
      }),
      auditor: {
        firmName: "",
        firmNumber: "",
        firmAddress: "",
        appointmentDate: "",
      },
      shareholders: this.shareholders.value.map((s: Shareholder) => {
        return {
          id: s.id,
          name: s.fullName(),
          idOrRegNumber: s.identification,
          address: s.getAddress().replaceAll("<br>", ", "),
          address1: s.location?.addressLine1 ?? "",
          address2: s.location?.addressLine2 ?? "",
          address3: s.location?.addressLine3 ?? "",
          postcode: s.location?.postcode ?? "",
          city: s.location?.city?.name ?? "",
          state: s.location?.state?.name ?? "",
          country: s.location?.country?.name ?? "",
          nationalityOrCountry: s.isCorporateRepresentative() ? "" : (s.user?.detail?.citizenship ?? ""),
          shareClass: s.ordinaryShares > 0 ? "Ordinary" : "Preference",
          numberOfShares: (Number(s.ordinaryShares) || 0) + (Number(s.preferenceShares) || 0),
          percentage: s.percentageShares,
          isCorporate: s.isCorporateRepresentative(),
          isMalaysian: s.user?.detail?.identificationType === "ic",
          race: (s.race ?? "").toUpperCase(),
          gender: s.gender === "male" ? "Male" : "Female",
          birthdate: dayjs(s.birthdate).format("DD/MM/YYYY"),
          passportExpiryDate: dayjs(s.passportExpiryDate).format("DD/MM/YYYY"),
          shareholdingCategory: s.shareholdingCategory,
        }
      }),
      indebtedness: {
        hasCharges: false,
        totalAmountSecured: 0,
      },
      shareholdingClassification: {
        malayAndNativesCount: this.malayAndNativesCount,
        nonMalayAndNonNativesCount: this.nonMalayAndNonNativesCount,
        nonCitizensCount: this.nonCitizensCount,
        corpMalayAndNativesCount: this.corpMalayAndNativesCount,
        corpNonMalayAndNonNativesCount: this.corpNonMalayAndNonNativesCount,
        corpNonCitizensCount: this.corpNonCitizensCount,
      },
      certifications: {
        unclaimedMoneysComplied: true,
        shareRegisterInspectionAndTransfers: false,
        noPublicInvitation: true,
        excessMembersAboveFiftyEmployees: false,
        publicCompanyMoreThan500MembersInspection: false,
        beneficialOwnerStatus: "Company has beneficial owner(s)",
        beneficialOwnerExemptionCategory: "Not Applicable",
        nomineeDirectorStatus: "None of the director(s) of the company is a nominee director",
      },
    }
  }

  get latestSection68(): CompanyDocument | null {
    let dayjs = useDayjs()
    let previousTwoAnnualReturn = dayjs(this.annualReturnDate).subtract(1, "year").format("YYYY-MM-DD")

    return this.uploadedDocumentChecker.value.latestDocument(
      DocumentTargets.TARGET_LODGE_ANNUAL_RETURN,
      previousTwoAnnualReturn
    )
  }

  get isSection68Uploaded(): boolean {
    return this.latestSection68 !== null
  }

  get section68Label(): string {
    return this.language.isMalay() ? "Seksyen 68 Terkini" : "Latest Section 68"
  }

  get section68(): string {
    if (!this.isSection68Uploaded) {
      return this.language.isMalay() ? "Tiada Seksyen 68" : "No Section 68 Found"
    }

    return this.latestSection68?.documentName ?? ""
  }

  get pdfUrl(): string {
    if (!this.isSection68Uploaded) {
      return ""
    }

    return this.latestSection68?.fileUrl ?? ""
  }

  get currentYearAnnualReturnDate(): string {
    let dayjs = useDayjs()

    let currentYear = dayjs().year()

    let annualReturnDate = dayjs(this.company.value.incorporatedAt).year(currentYear)
    return annualReturnDate.format("YYYY-MM-DD")
  }

  get hasSubmittedForYear(): boolean {
    return this.uploadedDocumentChecker.value.isDocumentUploaded(
      DocumentTargets.TARGET_LODGE_ANNUAL_RETURN,
      this.currentYearAnnualReturnDate
    )
  }

  get uploadDocumentProps(): PropsUploadDocument {
    let companyId = this.companyId.value
    let props = new PropsUploadDocument(companyId)

    props.canUploadPdf = true

    return props
  }

  get secretaries(): Secretary[] {
    let dayjs = useDayjs()
    let threshold = dayjs("2026-08-01")
    let isAfterThreshold = dayjs(this.company.value.createdAt).isAfter(threshold)

    if (isAfterThreshold) {
      return [SecretaryInformation.SECRETARY_NAME_LIST[0]]
    }

    return SecretaryInformation.SECRETARY_NAME_LIST
  }

  get sendReminderProps(): PropsSendReminder {
    let props = new PropsSendReminder("company", this.companyId.value, "email")

    props.directorEmails = this.directors.value.map((d: Director) => {
      return StringUtil.isNullOrEmpty(d.email) ? (d.user?.email ?? "") : d.email
    })

    props.shareholderEmails = this.shareholders.value.map((s: Shareholder) => {
      return StringUtil.isNullOrEmpty(s.email) ? (s.user?.email ?? "") : s.email
    })

    return props
  }

  private sumShareholderShares(predicate: (s: Shareholder) => boolean): number {
    return this.shareholders.value.filter(predicate).reduce((sum: number, s: Shareholder) => {
      return sum + (Number(s.ordinaryShares) || 0) + (Number(s.preferenceShares) || 0)
    }, 0)
  }

  get malayAndNativesCount(): number {
    return this.sumShareholderShares((s) => {
      const race = (s.user?.detail?.race ?? s.race ?? "").toLowerCase()
      return (
        s.type === "individual" &&
        s.user?.detail?.identificationType === "ic" &&
        race !== "chinese" &&
        race !== "indian"
      )
    })
  }

  get nonMalayAndNonNativesCount(): number {
    return this.sumShareholderShares((s) => {
      const race = (s.user?.detail?.race ?? s.race ?? "").toLowerCase()
      return (
        s.type === "individual" &&
        s.user?.detail?.identificationType === "ic" &&
        (race === "chinese" || race === "indian")
      )
    })
  }

  get nonCitizensCount(): number {
    return this.sumShareholderShares((s) => {
      return s.type === "individual" && s.user?.detail?.identificationType === "passport"
    })
  }

  get corpMalayAndNativesCount(): number {
    return this.sumShareholderShares((s) => {
      return (
        s.type === "representative" &&
        s.shareholdingCategory === "Bodies corporate controlled by citizens who are Malays and Natives"
      )
    })
  }

  get corpNonMalayAndNonNativesCount(): number {
    return this.sumShareholderShares((s) => {
      return (
        s.type === "representative" &&
        s.shareholdingCategory === "Bodies corporate controlled by citizens who are Non-Malays and Non-Natives"
      )
    })
  }

  get corpNonCitizensCount(): number {
    return this.sumShareholderShares((s) => {
      return s.type === "representative" && s.shareholdingCategory === "Bodies corporate controlled by Non-Citizens"
    })
  }

  get companyAssignedSecretaries(): CompanyAssignedSecretary[] {
    let secretaries = this.assignedSecretaries.value

    // if (this.assignedSecretaries.value.length > 0) {
    //   return this.assignedSecretaries.value
    // }

    return secretaries.concat(
      this.secretaries
        .filter((s: Secretary) => {
          return !this.assignedSecretaries.value.some((cas: CompanyAssignedSecretary) => {
            return cas.identificationNumber === s.nric
          })
        })
        .map((s: Secretary) => {
          let assignedSecretary = new CompanyAssignedSecretary()
          assignedSecretary.companyId = this.companyId.value
          assignedSecretary.name = s.name
          assignedSecretary.identificationType = "ic"
          assignedSecretary.identificationNumber = s.nric
          assignedSecretary.licenseType = s.professionalType
          assignedSecretary.licenseNumber = s.license
          assignedSecretary.ssmPccNumber = s.certificate
          assignedSecretary.firmName = s.firmName
          assignedSecretary.race = s.race
          assignedSecretary.gender = s.gender
          assignedSecretary.addressLine1 = s.address.addressLine1
          assignedSecretary.addressLine2 = s.address.addressLine2 ?? ""
          assignedSecretary.addressLine3 = s.address.addressLine3 ?? ""
          assignedSecretary.addressPostcode = s.address.postcode ?? ""
          assignedSecretary.addressCity = s.address.city?.name ?? ""
          assignedSecretary.addressState = s.address.state?.name ?? ""
          assignedSecretary.addressCountry = s.address.country?.name ?? ""
          assignedSecretary.dateOfBirth = s.birthdate
          assignedSecretary.dateOfAppointment = s.appointmentDate

          return assignedSecretary
        })
    )
  }
}
