import { Error } from "~/scripts/library/Error"
import { Compliance } from "~/scripts/library/Compliance"
import { Company } from "~/scripts/models/Company"
import { StringUtil } from "~/scripts/utils/String"
import { Director } from "~/scripts/models/Director"
import { Shareholder } from "~/scripts/models/Shareholder"
import { CompanyBank } from "~/scripts/models/CompanyBank"
import { ObjectUtil } from "~/scripts/utils/Object"
import type { ChartData, ChartOptions } from "chart.js"
import { Filter } from "~/scripts/library/Filter"
import { CompanyBranch } from "~/scripts/models/CompanyBranch"
import { CompanyAuditor } from "~/scripts/models/CompanyAuditor"
import { PropsAddCompanyAuditor } from "~/scripts/props/PropsAddCompanyAuditor"
import { UserDetail } from "~/scripts/models/UserDetail"
import { Toast } from "~/scripts/library/Toast"
import { PaymentOrderItem } from "~/scripts/models/PaymentOrderItem"
import { PaymentOrder } from "~/scripts/models/PaymentOrder"
import type { PaymentOrderItemOptional } from "~/scripts/models/PaymentOrderItemOptional"
import { PurchasedItemTracker } from "~/scripts/models/PurchasedItemTracker"
import { CompanySetting, CompanySettingTaxDetails } from "~/scripts/models/CompanySetting"
import { PropsUserDetail } from "~/scripts/props/PropsUserDetail"
import { User } from "~/scripts/models/User"
import { City, Country, Location, PostcodeMapping, State } from "~/scripts/models/Location"
import { CompanyFinancialPeriod } from "~/scripts/models/CompanyFinancialPeriod"
import { MsicCodeAssign } from "~/scripts/models/MsicCodeAssign"
import { PropsTags } from "~/scripts/props/PropsTags"
import { AnnualReturnRecord } from "~/scripts/types/AnnualReturnRecord"
import { PropsShareholderDetail } from "~/scripts/props/PropsShareholderDetail"
import { PropsSendReminder } from "~/scripts/props/PropsSendReminder"
import { PropsAddNewShareholder } from "~/scripts/props/PropsAddNewShareholder"
import { PropsResignAsDirector } from "~/scripts/props/PropsResignAsDirector"
import { PropsFinancialYearSetup } from "~/scripts/props/PropsFinancialYearEndSetup"
import _ from "lodash"

export class OverviewController {
  companyId: Ref<string> = ref<string>("")
  company: Ref<Company> = ref<Company>(new Company())

  directors: Ref<Director[]> = ref<Director[]>([])
  shareholders: Ref<Shareholder[]> = ref<Shareholder[]>([])
  auditors = ref<CompanyAuditor[]>([])

  companyBanks: Ref<CompanyBank[]> = ref<CompanyBank[]>([])

  isLoading: Ref<boolean> = ref<boolean>(false)
  isShowShareDistribution: Ref<boolean> = ref<boolean>(false)
  isGeneratingBO: Ref<boolean> = ref<boolean>(false)

  compliance = ref<Compliance>(new Compliance(""))

  emitEvents: any | null = null

  addCompanyAuditorRef: any | null = null
  businessAddressRef: any | null = null
  registeredAddressRef: any | null = null
  confirmToDeleteRef: any | null = null

  companyAuditor = ref<CompanyAuditor>(new CompanyAuditor())

  paymentOrders: Ref<PaymentOrder[]> = ref<PaymentOrder[]>([])
  paymentOrderItems: Ref<PaymentOrderItem[]> = ref<PaymentOrderItem[]>([])

  purchasedItemTrackers: Ref<PurchasedItemTracker[]> = ref<PurchasedItemTracker[]>([])

  isOrderingChop: Ref<boolean> = ref<boolean>(false)

  isEditTaxNumber: Ref<boolean> = ref<boolean>(false)
  isUpdatingTaxNumber: Ref<boolean> = ref<boolean>(false)
  newIncomeTaxNumber: Ref<string> = ref<string>("")
  newEmployerTaxNumber: Ref<string> = ref<string>("")

  isEditingAddress: Ref<boolean> = ref<boolean>(false)
  isUpdatingAddress: Ref<boolean> = ref<boolean>(false)
  addressLocation: Ref<Location> = ref<Location>(new Location())

  isEditingRegisteredAddress: Ref<boolean> = ref<boolean>(false)
  isUpdatingRegisteredAddress: Ref<boolean> = ref<boolean>(false)
  registeredAddressLocation: Ref<Location> = ref<Location>(new Location())

  isEditingDescription: Ref<boolean> = ref<boolean>(false)
  isUpdatingDescription: Ref<boolean> = ref<boolean>(false)
  newBusinessDescription: Ref<string> = ref<string>("")

  isAssignNewMsicCode: Ref<boolean> = ref<boolean>(false)
  isUpdatingMsicCode: Ref<boolean> = ref<boolean>(false)
  newMsicCodeAssign: Ref<MsicCodeAssign> = ref<MsicCodeAssign>(new MsicCodeAssign())

  isAddingNewBranch: Ref<boolean> = ref<boolean>(false)
  isAddingNewBank: Ref<boolean> = ref<boolean>(false)

  isPastEditFYE: Ref<boolean> = ref<boolean>(false)
  isEditFYE: Ref<boolean> = ref<boolean>(false)
  isPastEditingFYE: Ref<boolean> = ref<boolean>(false)
  isEditingFYE: Ref<boolean> = ref<boolean>(false)
  companyFinancialPeriods = ref<CompanyFinancialPeriod[]>([])
  fyeStartDate: Ref<string> = ref<string>("")
  fyeEndDate: Ref<string> = ref<string>("")
  auditMonth: Ref<string> = ref<string>("")
  auditYear: Ref<string> = ref<string>("")

  companyAuditorToRemove = ref<CompanyAuditor>(new CompanyAuditor())

  hasCommonSeal: Ref<boolean> = ref<boolean>(false)

  sendReminderRef: any | null = null
  addNewShareholderRef: any | null = null
  resignAsDirectorRef: any | null = null

  selectedDirectorForResignation: Ref<Director | null> = ref<Director | null>(null)

  annualReturnStatusData: Ref<any[]> = ref<any[]>([])

  language = useLanguage()
  time = useLocalTime()
  dayjs = useDayjs()

  constructor(companyId: string, emitEvents: any) {
    this.setCompanyId(companyId)
    this.emitEvents = emitEvents
  }

  async setCompanyId(companyId: string): Promise<void> {
    this.companyId.value = companyId

    await this.init()
  }

  setAddCompanyAuditorRef(addCompanyAuditorRef: any): void {
    this.addCompanyAuditorRef = addCompanyAuditorRef
  }

  setBusinessAddressRef(businessAddressRef: any): void {
    this.businessAddressRef = businessAddressRef
  }

  setRegisteredAddressRef(registeredAddressRef: any): void {
    this.registeredAddressRef = registeredAddressRef
  }

  setConfirmToDeleteRef(confirmToDeleteRef: any): void {
    this.confirmToDeleteRef = confirmToDeleteRef
  }

  setSendReminderRef(sendReminderRef: any): void {
    this.sendReminderRef = sendReminderRef
  }

  setAddNewShareholderRef(addNewShareholderRef: any): void {
    this.addNewShareholderRef = addNewShareholderRef
  }

  setResignAsDirectorRef(resignAsDirectorRef: any): void {
    this.resignAsDirectorRef = resignAsDirectorRef
  }

  async init(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      let error = new Error()
      error.setForFetch()
      error.handle()
      return
    }

    if (this.isLoading.value) {
      return
    }

    try {
      this.isLoading.value = true

      this.compliance.value.companyId = this.companyId.value

      await Promise.allSettled([
        this.fetchCompany(),
        this.compliance.value.init(),
        this.fetchDirectors(),
        this.fetchShareholders(),
        this.fetchCompanyBanks(),
        this.fetchCompanyAuditors(),
        this.fetchPurchasedItemTrackers(),
        this.fetchFinancialPeriods(),
        this.fetchAnnualReturnStatus(),
      ])

      this.addressLocation.value = new Location(this.company.value.businessAddressLocation)
      this.registeredAddressLocation.value = new Location(this.company.value.registeredAddressLocation)

      this.hasCommonSeal.value = this.companySetting.hasCommonSeal

      this.fetchPaymentOrderItems()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForFetch()
        error.handle()
      }
    } finally {
      this.isLoading.value
    }
  }

  async fetchCompany(): Promise<void> {
    let repository = useCompanyStore()
    let response = await repository.fetch(this.companyId.value)
    if (repository.error !== null) {
      throw repository.error
    }

    this.company.value = new Company(response)
  }

  async fetchDirectors(): Promise<void> {
    let repository = useDirectorStore()
    let response = await repository.fetchAllForCompany(this.companyId.value)
    if (repository.error !== null) {
      throw repository.error
    }

    this.directors.value = response.map((d: any) => {
      return new Director(d)
    })

    let promises = this.directors.value.map((d: Director) => {
      return d.getRegisteredUser(useUserStore()).then((r) => {
        d.user = new User(r)
      })
    })

    await Promise.all(promises)
  }

  async fetchShareholders(): Promise<void> {
    let repository = useShareholderStore()
    let response = await repository.fetchAllForCompany(this.companyId.value)
    if (repository.error !== null) {
      throw repository.error
    }

    this.shareholders.value = response.map((d: any) => {
      return new Shareholder(d)
    })

    let promises = this.shareholders.value.map((s: Shareholder) => {
      return s.setRegisteredUser(useUserStore())
    })

    await Promise.all(promises)
  }

  async fetchCompanyBanks(): Promise<void> {
    let filter = new Filter()
    filter.companyId = this.companyId.value
    let repository = useCompanyBankStore()
    let response = await repository.fetchAll(filter)

    if (repository.error !== null) {
      throw repository.error
    }

    this.companyBanks.value = response.data.map((d: any) => {
      return new CompanyBank(d)
    })
  }

  async fetchCompanyAuditors(): Promise<void> {
    let repository = useCompanyAuditorStore()
    let filter = new Filter()
    filter.takeAll = true
    filter.companyId = this.companyId.value
    let response = await repository.fetchAll(filter)

    this.auditors.value = response.data.map((d: any) => {
      return new CompanyAuditor(d)
    })
  }

  async fetchAnnualReturnStatus(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

    let repository = useCompanyStore()
    let response = await repository.fetchAnnualReturnStatus(this.companyId.value)

    this.annualReturnStatusData.value = _.cloneDeep(response)
  }

  async fetchPaymentOrderItems(): Promise<void> {
    let repository = usePaymentOrderStore()
    let filter = new Filter()
    filter.companyId = this.companyId.value
    filter.searchText = this.company.value.name.toLowerCase()
    filter.takeAll = true
    filter.statuses = ["paid"]

    let dayjs = useDayjs()
    filter.startDate = dayjs().startOf("year").format("YYYY-MM-DD")
    filter.endDate = dayjs().startOf("year").format("YYYY-MM-DD")

    let response = await repository.fetchAll(filter)
    this.paymentOrders.value = response.data.map((d: any) => {
      return new PaymentOrder(d)
    })

    this.paymentOrderItems.value = this.paymentOrders.value.flatMap((po: PaymentOrder) => {
      return po.items.map((poi: PaymentOrderItem) => {
        return new PaymentOrderItem(poi)
      })
    })
  }

  async fetchPurchasedItemTrackers(): Promise<void> {
    let repository = usePurchasedItemTrackerStore()
    let response = await repository.ongoingForCompany(this.companyId.value)
  }

  async fetchFinancialPeriods(): Promise<void> {
    let repository = useCompanyFinancialPeriodStore()
    let filter = new Filter()
    filter.companyId = this.companyId.value
    filter.sortOrder = "desc"
    filter.orderBy = "end_date"
    filter.take = 3
    let response = await repository.fetchAll(filter)

    this.companyFinancialPeriods.value = response.data.map((r: any) => {
      return new CompanyFinancialPeriod(r)
    })
  }

  onShowSharePercentageClicked(): void {
    this.isShowShareDistribution.value = !this.isShowShareDistribution.value
  }

  onAddCompanyAuditorClicked(): void {
    this.companyAuditor.value = new CompanyAuditor()

    if (this.addCompanyAuditorRef) {
      this.addCompanyAuditorRef.show()
    }
  }

  onEditCompanyAuditor(companyAuditor: any): void {
    this.companyAuditor.value = new CompanyAuditor(companyAuditor)

    if (this.addCompanyAuditorRef) {
      this.addCompanyAuditorRef.show()
    }
  }

  onRemoveCompanyAuditor(companyAuditor: any): void {
    this.companyAuditorToRemove.value = new CompanyAuditor(companyAuditor)

    if (this.confirmToDeleteRef) {
      this.confirmToDeleteRef.show()
    }
  }

  async onProceedRemoveCompanyAuditor(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyAuditorToRemove.value.id)) {
      return
    }

    try {
      this.auditors.value = this.auditors.value.filter((ca: any) => {
        return ca.id !== this.companyAuditorToRemove.value.id
      })

      await this.companyAuditorToRemove.value.remove(useCompanyAuditorStore())

      let toastTitle = this.language.isMalay()
        ? "Juruaudit telah dikeluarkan dari Sdn Bhd ini."
        : "The Auditor is removed from this Sdn Bhd."
      let toastMessage = this.language.isMalay()
        ? "Sila ke Peranan & Akses bagi menarik balik akses yang telah diberi."
        : "Please go to Roles & Accesses to revoke any access granted."
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    }
  }

  async onGenerateBOAnnexureTxtClicked(): Promise<void> {
    try {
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
          let currentYear = this.dayjs().year()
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

  async onOrderChopClicked(): Promise<void> {
    if (this.isOrderingChop.value || !this.latestPaymentOrderItemForChop) {
      return
    }

    this.isOrderingChop.value = true

    try {
      let dayjs = useDayjs()
      let repository = usePurchasedItemTrackerStore()

      if (!StringUtil.isNullOrEmpty(this.latestPaymentOrderItemForChop.id)) {
        let purchasedItemTracker = new PurchasedItemTracker()
        purchasedItemTracker.targetType = "company"
        purchasedItemTracker.targetId = this.companyId.value
        purchasedItemTracker.paymentOrderItemId = this.latestPaymentOrderItemForChop.id
        purchasedItemTracker.itemName = "Rounded Company Chop (R24 Colop)"
        purchasedItemTracker.paidAt = this.latestPaymentOrderItemForChop.paidAt ?? dayjs().format("YYYY-MM-DD")
        purchasedItemTracker.status = "paid"

        await purchasedItemTracker.create(repository)
        await repository.orderChop(purchasedItemTracker.id, this.companyId.value)
      } else {
        await repository.orderChopUntracked(this.companyId.value)
      }

      let toastTitle = this.language.isMalay()
        ? "Kami telah hantar pesanan untuk chop"
        : "We have placed an order for the chop"
      let toastMessage = this.language.isMalay()
        ? "Sila semak inbox anda untuk kepastian"
        : "Please check your inbox for confirmation"
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.type = Error.ERROR_TYPE_API
        error.title = this.language.isMalay()
          ? "Ada masalah untuk hantar pesanan chop."
          : "There are problems to place the order for chop."
        error.message = this.language.isMalay()
          ? "Ada masalah untuk hantar pesanan chop."
          : "Please check your inbox to see if ."
      }
    } finally {
      this.isOrderingChop.value = false
    }
  }

  onEditTaxClicked(): void {
    this.isEditTaxNumber.value = true
    this.newIncomeTaxNumber.value = this.company.value.companySetting?.tax?.incomeTaxNo ?? ""
    this.newEmployerTaxNumber.value = this.company.value.companySetting?.tax?.employerTaxNo ?? ""
  }

  onCancelEditTaxClicked(): void {
    this.isEditTaxNumber.value = false
  }

  async onSaveTaxNumberClicked(): Promise<void> {
    if (this.isUpdatingTaxNumber.value) {
      return
    }

    this.isUpdatingTaxNumber.value = true

    try {
      if (this.company.value.companySetting !== null) {
        this.company.value.companySetting.tax = new CompanySettingTaxDetails()
        this.company.value.companySetting.tax.incomeTaxNo = this.newIncomeTaxNumber.value
        this.company.value.companySetting.tax.employerTaxNo = this.newEmployerTaxNumber.value

        await this.company.value.companySetting.update(useCompanySettingStore())

        let toastTitle = this.language.isMalay()
          ? "Anda telah berjaya kemaskini maklumat cukai syarikat."
          : "You have successfully updated the tax information."
        let toast = new Toast(toastTitle, "")
        toast.success()

        this.isEditTaxNumber.value = false
      } else {
        let error = new Error()
        error.setForCUD()
        throw error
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
      this.isUpdatingTaxNumber.value = false
    }
  }

  getPropsUserDetail(human: Director | Shareholder): PropsUserDetail {
    return new PropsUserDetail(human.user ?? new User(), human.user?.detail ?? new UserDetail())
  }

  getPropsShareholderDetails(human: Shareholder): PropsShareholderDetail {
    let props = new PropsShareholderDetail(human)
    props.isEditable = false

    return props
  }

  //Update business address
  onEditBusinessAddressClicked(): void {
    this.isEditingAddress.value = true
  }

  onCancelEditBusinessAddressClicked(): void {
    this.isEditingAddress.value = false
  }

  async onSaveBusinessAddressClicked(): Promise<void> {
    try {
      this.isUpdatingAddress.value = true
      this.company.value.businessAddressLocation = new Location(this.addressLocation.value)
      await this.company.value.onUpdateBusinessAddress(useCompanyStore())

      let toastTitle = this.language.isMalay()
        ? "Alamat Perniagaan telah dikemaskini."
        : "The Business Address is Updated."
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.isEditingAddress.value = false
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUpdatingAddress.value = false
    }
  }

  onUpdateAddressLine1(data: any): void {
    this.addressLocation.value.addressLine1 = data
  }

  onUpdateAddressLine2(data: any): void {
    this.addressLocation.value.addressLine2 = data
  }

  onUpdateAddressLine3(data: any): void {
    this.addressLocation.value.addressLine3 = data
  }

  onUpdateState(data: any): void {
    this.addressLocation.value.state = data
  }

  onUpdateCity(data: any): void {
    this.addressLocation.value.city = data
  }

  onUpdatePostcode(data: any): void {
    this.addressLocation.value.postcode = data
  }

  onUpdateCountry(data: any): void {
    this.addressLocation.value.country = data
  }

  //Update business address
  onEditRegisteredAddressClicked(): void {
    this.isEditingRegisteredAddress.value = true
  }

  onCancelEditRegisteredAddressClicked(): void {
    this.isEditingRegisteredAddress.value = false
  }

  async onSaveRegisteredAddressClicked(): Promise<void> {
    try {
      this.isUpdatingRegisteredAddress.value = true
      if (this.registeredAddressRef) {
        let registeredAddress = new Location(this.registeredAddressRef.getAddress())
        this.company.value.registeredAddressLocation = new Location(registeredAddress)
      }
      await this.company.value.onUpdateRegisteredAddress(useCompanyStore())

      let toastTitle = this.language.isMalay()
        ? "Alamat Perniagaan telah dikemaskini."
        : "The Registered Address is Updated."
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.isEditingRegisteredAddress.value = false
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUpdatingRegisteredAddress.value = false
    }
  }

  onUpdateRegisteredAddressLine1(data: any): void {
    this.registeredAddressLocation.value.addressLine1 = data
  }

  onUpdateRegisteredAddressLine2(data: any): void {
    this.registeredAddressLocation.value.addressLine2 = data
  }

  onUpdateRegisteredAddressLine3(data: any): void {
    this.registeredAddressLocation.value.addressLine3 = data
  }

  onUpdateRegisteredState(data: any): void {
    this.registeredAddressLocation.value.state = data
  }

  onUpdateRegisteredCity(data: any): void {
    this.registeredAddressLocation.value.city = data
  }

  onUpdateRegisteredPostcode(data: any): void {
    this.registeredAddressLocation.value.postcode = data
  }

  onUpdateRegisteredCountry(data: any): void {
    this.registeredAddressLocation.value.country = data
  }

  // Update description
  onEditBusinessDescriptionClicked(): void {
    this.newBusinessDescription.value = this.businessDescription
    this.isEditingDescription.value = true
    this.isUpdatingDescription.value = false
  }

  onCancelEditBusinessDescriptionClicked(): void {
    this.newBusinessDescription.value = ""
    this.isEditingDescription.value = false
    this.isUpdatingDescription.value = false
  }

  async onSaveBusinessDescriptionClicked(): Promise<void> {
    try {
      this.isUpdatingDescription.value = true
      this.company.value.businessDescription = this.newBusinessDescription.value
      await this.company.value.onUpdateDescription(useCompanyStore())

      let toastTitle = this.language.isMalay()
        ? "Perihal Perniagaan telah dikemaskini."
        : "The Business Description is Updated."
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.isEditingDescription.value = false
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUpdatingDescription.value = false
    }
  }

  //Update MSIC Codes
  async onRemoveMsicCode(msicCodeAssign: MsicCodeAssign): Promise<void> {
    try {
      let idToDelete = msicCodeAssign.id
      this.company.value.msicCodeAssigns = this.company.value.msicCodeAssigns.filter(
        (msicCodeAssign: MsicCodeAssign) => {
          return msicCodeAssign.id !== idToDelete
        }
      )

      let repository = useMsicCodeAssignStore()
      await repository.remove(idToDelete)

      let toastTitle = this.language.isMalay() ? "Kod MSIC telah dipadamkan." : "The MSIC Code is removed"
      let toast = new Toast(toastTitle, "")
      toast.success()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    }
  }

  onAddMsicCodeClicked(): void {
    this.newMsicCodeAssign.value = new MsicCodeAssign()
    this.isAssignNewMsicCode.value = true
  }

  onCancelAddMsicCodeClicked(): void {
    this.isAssignNewMsicCode.value = false
  }

  onSelectedNewMsicCode(newMsicCodeAssign: MsicCodeAssign): void {
    this.newMsicCodeAssign.value = new MsicCodeAssign(newMsicCodeAssign)
  }

  async assignMsicCode(): Promise<void> {
    if (this.isUpdatingMsicCode.value) {
      return
    }

    this.isUpdatingMsicCode.value = true
    try {
      await this.newMsicCodeAssign.value.create(useMsicCodeAssignStore())

      this.company.value.msicCodeAssigns.push(new MsicCodeAssign(this.newMsicCodeAssign.value))

      let toastTitle = this.language.isMalay() ? "Kod MSIC telah ditambah." : "The MSIC Code is added"
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.isAssignNewMsicCode.value = false
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUpdatingMsicCode.value = false
    }
  }

  // Edit FYE
  onEditPastFyeClicked(): void {
    this.isEditFYE.value = false
    this.isEditingFYE.value = false

    let past = this.orderedFinancialPeriods.find((cp: CompanyFinancialPeriod) => {
      return cp.status === "past"
    })

    this.fyeStartDate.value = past ? this.dayjs(past.startDate).format("YYYY-MM-MM") : ""
    this.fyeEndDate.value = past ? this.dayjs(past.endDate).format("YYYY-MM-MM") : ""

    this.isPastEditFYE.value = true
  }

  onEditFyeClicked(): void {
    let current = this.orderedFinancialPeriods.find((cp: CompanyFinancialPeriod) => {
      return cp.status === "active"
    })
    this.fyeStartDate.value = current ? this.dayjs(current.startDate).format("YYYY-MM-MM") : ""
    this.fyeEndDate.value = current ? this.dayjs(current.endDate).format("YYYY-MM-MM") : ""

    this.isEditFYE.value = true
    this.isPastEditFYE.value = false
  }

  onCancelEditFyeClicked(): void {
    this.isEditFYE.value = false
    this.isPastEditFYE.value = false
  }

  async onSaveFYEDatesClicked(): Promise<void> {
    if (this.isEditingFYE.value) {
      return
    }

    this.isEditingFYE.value = true
    try {
      let repository = useCompanyFinancialPeriodStore()
      let promises = []
      if (this.isEditFYE.value) {
        let current = this.orderedFinancialPeriods.find((cp: CompanyFinancialPeriod) => {
          return cp.status === "active"
        })

        if (current) {
          promises.push(repository.remove(current.id))
        }

        let newCompanyFinancialPeriod = new CompanyFinancialPeriod()
        newCompanyFinancialPeriod.companyId = this.companyId.value
        newCompanyFinancialPeriod.startDate = this.fyeStartDate.value
        newCompanyFinancialPeriod.endDate = this.fyeEndDate.value
        newCompanyFinancialPeriod.status = "active"
        promises.push(newCompanyFinancialPeriod.create(repository))
      } else if (this.isPastEditFYE.value) {
        let past = this.orderedFinancialPeriods.find((cp: CompanyFinancialPeriod) => {
          return cp.status === "past"
        })

        if (past) {
          past.startDate = this.fyeStartDate.value
          past.endDate = this.fyeEndDate.value
          promises.push(past.update(useCompanyFinancialPeriodStore()))
        } else {
          let newCompanyFinancialPeriod = new CompanyFinancialPeriod()
          newCompanyFinancialPeriod.companyId = this.companyId.value
          newCompanyFinancialPeriod.startDate = this.fyeStartDate.value
          newCompanyFinancialPeriod.endDate = this.fyeEndDate.value
          newCompanyFinancialPeriod.status = "past"
          promises.push(newCompanyFinancialPeriod.create(repository))
        }
      }

      await Promise.allSettled(promises)

      await this.fetchFinancialPeriods()

      let toastTitle = this.language.isMalay()
        ? "Anda telah kemaskini FYE bagi Sdn Bhd ini."
        : "You have updated the Financial Year End Date for this Sdn Bhd."
      let toast = new Toast(toastTitle, "")
      toast.success()
    } catch (e) {
    } finally {
      this.isEditingFYE.value = false
      this.isEditFYE.value = false
      this.isPastEditFYE.value = false
    }
  }

  // branches
  onBranchUpdated(companyBranch: CompanyBranch): void {
    // let existing = this.company.value.branches.find((cb: CompanyBranch) => {
    //   return cb.id === companyBranch.id
    // })
    // if (existing) {
    //   existing = new CompanyBranch(companyBranch)
    //   return
    // }
    // let newBranch = this.company.value.branches.find((cb: CompanyBranch) => {
    //   return StringUtil.isNullOrEmpty(cb.id)
    // })
    // newBranch = new CompanyBranch(companyBranch)
  }

  onAddBranch(): void {
    // this.company.value.branches.push(new CompanyBranch())
    this.isAddingNewBranch.value = true
  }

  onCancelAddBranch(): void {
    this.isAddingNewBranch.value = false
  }

  onNewBranchAdded(branch: CompanyBranch): void {
    this.company.value.branches.push(branch)
    this.isAddingNewBranch.value = false
  }

  onBranchRemoved(branchId: string): void {
    this.company.value.branches = this.company.value.branches.filter((cb: CompanyBranch) => {
      return cb.id !== branchId
    })
  }

  // banks
  onBankUpdated(companyBank: CompanyBank): void {
    // let matchedCompanyBank = this.companyBanks.value.find((cb: CompanyBank) => {
    //   return cb.id === companyBank.id
    // })
    // if (matchedCompanyBank) {
    //   matchedCompanyBank.clone(companyBank)
    // } else {
    //   this.companyBanks.value.push(companyBank)
    // }
  }

  onAddBank(): void {
    this.isAddingNewBank.value = true
  }

  onCancelAddBank(): void {
    this.isAddingNewBank.value = false
  }

  onNewBankAdded(companyBank: CompanyBank): void {
    this.companyBanks.value.push(companyBank)
    this.isAddingNewBank.value = false
  }

  onRemoved(companyBankId: string): void {
    this.companyBanks.value = this.companyBanks.value.filter((cb: CompanyBank) => {
      return cb.id !== companyBankId
    })
  }

  onUpdated(companyBank: CompanyBank): void {
    let matchedIndex = this.companyBanks.value.findIndex((cb: CompanyBank) => {
      return cb.id === companyBank.id
    })

    if (matchedIndex < 0) {
      return
    }

    this.companyBanks.value[matchedIndex] = new CompanyBank(companyBank)
  }

  // update has common seal
  async onHasCommonSealChanged(): Promise<void> {
    try {
      let repository = useCompanySettingStore()
      let data = {
        has_common_seal: this.hasCommonSeal.value,
      }

      await repository.update(this.companySetting.id, data)

      let toastTitle = this.language.isMalay()
        ? "Anda telah kemas kini status common seal syarikat ini."
        : `You have updated the status of this Sdn Bhd Common Seal.`
      let toast = new Toast(toastTitle, "")
      toast.success()
    } catch (e) {
      //
    }
  }

  // Send reminders
  onSendReminderClicked(): void {
    if (!this.sendReminderRef) {
      return
    }

    this.sendReminderRef.show()
  }

  // add shareholders
  onAddNewShareholderClicked(): void {
    if (!this.addNewShareholderRef) {
      return
    }

    this.addNewShareholderRef.show()
  }

  onNewShareholderAdded(newShareholder: Shareholder): void {
    this.shareholders.value.push(newShareholder)
  }

  // resign as director
  onResignAsDirectorClicked(director: Director): void {
    this.selectedDirectorForResignation.value = new Director(director)

    if (this.resignAsDirectorRef) {
      this.resignAsDirectorRef.show()
    }
  }

  onCancelResignAsDirector(): void {
    this.selectedDirectorForResignation.value = null
  }

  onProceedResignAsDirector(): void {
    if (!this.selectedDirectorForResignation.value) {
      return
    }

    this.directors.value = this.directors.value.filter((d: Director) => {
      return d.id !== this.selectedDirectorForResignation.value?.id
    })

    this.selectedDirectorForResignation.value = null
  }

  onSendEmailPostResignationOfDirector(): void {
    this.emitEvents("sendEmail")
  }

  // getters
  get noneText(): string {
    return this.language.isMalay() ? "TIADA" : "NONE"
  }

  get businessDetailsLabel(): string {
    return this.language.isMalay() ? "Butiran Perniagaan" : "Business Details"
  }

  get incorporatedAtLabel(): string {
    return this.language.isMalay() ? "Tarikh Diperbadankan" : "Incorporation Date"
  }

  get incorporatedAtDate(): string {
    return this.time.formatDateOnlyFull(this.company.value.incorporatedAt ?? "")
  }

  get hasAnnualReturnDue(): boolean {
    return this.compliance.value.annualReturnYearsToLodge.length > 0
  }

  get annualReturnDues(): string {
    let yearsDue = this.compliance.value.annualReturnYearsToLodge
      .filter((year: number) => {
        return year !== null && year !== undefined
      })
      .sort((a: number, b: number) => {
        return a - b
      })
      .map((year: number) => {
        return year.toString()
      })

    let joinedYears = StringUtil.oxfordJoin("&", yearsDue)

    return this.language.isMalay() ? `Penyata Tahun Tertunggak: ${joinedYears}` : `Annual Returns Due: ${joinedYears}`
  }

  get businessAddressLabel(): string {
    return this.language.isMalay() ? "Alamat Perniagaan" : "Business Address"
  }

  get businessAddress(): string {
    return this.company.value.businessAddressLocation?.getMultilineAddress() ?? "No Business Address"
  }

  get registeredAddressLabel(): string {
    return this.language.isMalay() ? "Alamat Berdaftar" : "Registered Address"
  }

  get registeredAddress(): string {
    return this.company.value.registeredAddressLocation?.getMultilineAddress() ?? "No Registered Address"
  }

  get businessBranchesLabel(): string {
    return this.language.isMalay() ? "Cawangan Perniagaan" : "Business Branch"
  }

  get companyBranches(): CompanyBranch[] {
    return this.company.value.branches
  }

  get branchAddresses(): string[] {
    return this.company.value.branches
      .filter((cb: CompanyBranch) => {
        return cb.location !== null
      })
      .map((cb: CompanyBranch) => {
        return cb.location?.getMultilineAddress() ?? ""
      })
  }

  get bankDetailLabel(): string {
    return this.language.isMalay() ? "Akaun Bank" : "Bank Accounts"
  }

  get bankDetails(): CompanyBank[] {
    return this.companyBanks.value
  }

  get accountNumberLabel(): string {
    return this.language.isMalay() ? "No. Akaun" : "Account Number"
  }

  get directorsLabel(): string {
    return this.language.isMalay() ? "Lembaga Pengarah" : "Board of Directors"
  }

  get directorsDetails(): Director[] {
    return ObjectUtil.sort<Director>(this.directors.value, "dateAppointed", "asc")
  }

  get shareholdersLabel(): string {
    return this.language.isMalay() ? "Pemegang Saham" : "Board of Members"
  }

  get shareholdersDetails(): Shareholder[] {
    return ObjectUtil.sort<Shareholder>(this.shareholders.value, "dateAppointed", "asc")
  }

  get nameLabel(): string {
    return this.language.isMalay() ? "Nama" : "Name"
  }

  get emailLabel(): string {
    return this.language.isMalay() ? "Alamat Emel" : "Email Address"
  }

  get phoneLabel(): string {
    return this.language.isMalay() ? "No. Telefon" : "Contact Number"
  }

  get totalSharesLabel(): string {
    return this.language.isMalay() ? "Jumlah Saham" : "Total Shares"
  }

  get ordinarySharesLabel(): string {
    return this.language.isMalay() ? "Ordinary" : "Ordinary"
  }

  get preferenceSharesLabel(): string {
    return this.language.isMalay() ? "Preference" : "Preference"
  }

  get shareDistributionChartOptions(): ChartOptions<"pie"> {
    return {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            usePointStyle: true,
            padding: 20,
          },
        },
      },
    }
  }

  get shareDistributionChartData(): ChartData<"pie"> {
    return {
      labels: this.shareholdersDetails.map((s: Shareholder) => {
        return s.name
      }),
      datasets: [
        {
          backgroundColor: ["#491f4680", "#f6905580", "#0d6efd80", "#00683780"],
          hoverOffset: 6,
          data: this.shareholdersDetails.map((s: Shareholder) => {
            return s.ordinaryShares + s.preferenceShares
          }),
        },
      ],
    }
  }

  get showDistributionLabel(): string {
    if (this.isShowShareDistribution.value) {
      return this.language.isMalay() ? "Tunjuk Butiran" : "Show Details"
    }

    return this.language.isMalay() ? "Tunjuk Percentage" : "Show Percentage"
  }

  get auditorLabel(): string {
    return this.language.isMalay() ? "Juruaudit" : "Auditor"
  }

  get addAuditorLabel(): string {
    return this.language.isMalay() ? "Tambah Juruaudit" : "Add Auditor"
  }

  get addCompanyAuditorProps(): PropsAddCompanyAuditor {
    return new PropsAddCompanyAuditor(this.companyId.value, this.companyAuditor.value as CompanyAuditor)
  }

  get paymentOrderItemsForChop(): PaymentOrderItem[] {
    return this.paymentOrderItems.value.filter((poi: PaymentOrderItem) => {
      if (StringUtil.contains(poi.serviceName, "company chop")) {
        return true
      }

      let inOptionals = poi.optionals.some((poio: PaymentOrderItemOptional) => {
        return StringUtil.contains(poio.serviceName, "company chop")
      })

      return inOptionals
    })
  }

  get hasOrderedCompanyChop(): boolean {
    return this.paymentOrderItemsForChop.length > 0
  }

  get latestPaymentOrderItemForChop(): PaymentOrderItem {
    if (!this.hasOrderedCompanyChop) {
      return new PaymentOrderItem()
    }

    let orderedChops = ObjectUtil.sort<PaymentOrderItem>(this.paymentOrderItemsForChop, "paidAt", "desc")

    return orderedChops[0]
  }

  get companySetting(): CompanySetting {
    if (!this.company.value.companySetting) {
      return new CompanySetting()
    }

    return this.company.value.companySetting
  }

  get incomeTaxLabel(): string {
    return this.language.isMalay() ? "Cukai Pendapatan" : "Income Tax"
  }

  get employerTaxLabel(): string {
    return this.language.isMalay() ? "No Cukai Majikan" : "Employer Tax Number"
  }

  get taxInformation(): CompanySettingTaxDetails | null {
    return this.companySetting.tax
  }

  get incomeTaxNumber(): string {
    if (!this.taxInformation || StringUtil.isNullOrEmpty(this.taxInformation.incomeTaxNo)) {
      return "-"
    }

    return `C ${this.taxInformation.incomeTaxNo}`
  }

  get employerTaxNumber(): string {
    if (!this.taxInformation || StringUtil.isNullOrEmpty(this.taxInformation.employerTaxNo)) {
      return "-"
    }

    return `E ${this.taxInformation.employerTaxNo}`
  }

  get financialYearEndLabel(): string {
    return this.language.isMalay() ? "Tarikh Akhir Tahun Kewangan" : "Financial Year End"
  }

  // This will always be financial year end
  get firstFYE(): string {
    let eighteenMonthsLater = this.dayjs(this.company.value.incorporatedAt ?? "")
      .add(17, "months")
      .endOf("month")

    return `${this.time.formatDateOnlyShort(this.incorporatedAtDate)} - ${this.time.formatDateOnlyShort(eighteenMonthsLater.format("YYYY-MM-DD"))}`
  }

  get isShowProposedFYE(): boolean {
    if (this.companyFinancialPeriods.value.length <= 0) {
      return false
    }

    return StringUtil.isEqual(this.firstFYE, this.previousFYE)
  }

  get previousFYE(): string {
    // get first
    let ascendingOrdered = ObjectUtil.sort<CompanyFinancialPeriod>(this.companyFinancialPeriods.value, "endDate", "asc")

    let past =
      ascendingOrdered.find((cp: CompanyFinancialPeriod) => {
        return cp.status === "past"
      }) ?? null

    let eighteenMonthsLater = this.dayjs(this.company.value.incorporatedAt ?? "")
      .add(17, "months")
      .endOf("month")

    if (!past) {
      return `${this.time.formatDateOnlyShort(this.incorporatedAtDate)} - ${this.time.formatDateOnlyShort(eighteenMonthsLater.format("YYYY-MM-DD"))}`
    }

    let isMoreThanEighteenMonths = this.dayjs(this.company.value.incorporatedAt ?? "")
      .add(18, "months")
      .isBefore(this.dayjs(past.endDate))
    if (isMoreThanEighteenMonths) {
      let endDate = this.dayjs(past.endDate).year(eighteenMonthsLater.year())
      let isStillMoreThanEighteenMonths = eighteenMonthsLater.isBefore(endDate)
      if (isStillMoreThanEighteenMonths) {
        endDate = endDate.subtract(1, "year")
      }
      return `${this.time.formatDateOnlyShort(this.incorporatedAtDate)}  - ${this.time.formatDateOnlyShort(endDate.format("YYYY-MM-DD"))}`
    }

    return `${this.time.formatDateOnlyShort(this.incorporatedAtDate)}  - ${this.time.formatDateOnlyShort(past.endDate)}`
  }

  get currentFYE(): string {
    let current =
      this.orderedFinancialPeriods.find((cp: CompanyFinancialPeriod) => {
        return cp.status === "active"
      }) ?? null

    if (!current) {
      return this.language.isMalay() ? "FYE tidak ditetapkan" : "FYE is not set"
    }

    return `${this.time.formatDateOnlyShort(current.startDate)} - ${this.time.formatDateOnlyShort(current.endDate)}`
  }

  get isShowCurrentFYE(): boolean {
    return this.currentFYE !== this.previousFYE
  }

  get orderedFinancialPeriods(): CompanyFinancialPeriod[] {
    if (this.companyFinancialPeriods.value.length <= 0) {
      return []
    }

    return ObjectUtil.sort<CompanyFinancialPeriod>(this.companyFinancialPeriods.value, "endDate", "desc")
  }

  get canAddNewBranch(): boolean {
    return this.company.value.branches.every((cb: CompanyBranch) => {
      return !StringUtil.isNullOrEmpty(cb.id)
    })
  }

  get canAddNewBank(): boolean {
    return (
      this.companyBanks.value.every((cb: CompanyBank) => {
        return !StringUtil.isNullOrEmpty(cb.id)
      }) && !this.isAddingNewBank.value
    )
  }

  get businessDescriptionLabel(): string {
    return this.language.isMalay() ? "Keterangan Perniagaan" : "Business Description"
  }

  get businessDescription(): string {
    return this.company.value.businessDescription?.toUpperCase() ?? ""
  }

  get msicCodesLabel(): string {
    return this.language.isMalay() ? "Kod MSIC" : "MSIC Codes"
  }

  get msicCodeAssigns(): MsicCodeAssign[] {
    return this.company.value.msicCodeAssigns ?? []
  }

  get tagsLabel(): string {
    return this.language.isMalay() ? "Tag" : "Tags"
  }

  get tagsProps(): PropsTags {
    return new PropsTags("company", this.company.value.id, this.company.value.tags ?? [])
  }

  get annualReturnLabel(): string {
    return this.language.isMalay() ? "Penyata Tahunan" : "Annual Return"
  }

  get annualReturns(): AnnualReturnRecord[] {
    if (!this.company.value.incorporatedAt) {
      return []
    }

    let currentYear = this.dayjs().year()
    let incorporatedAt = this.dayjs(this.company.value.incorporatedAt)
    let firstAnnualReturn = this.dayjs(incorporatedAt).add(1, "year").year()
    let endYear = Math.max(currentYear, firstAnnualReturn)

    let annualReturns: AnnualReturnRecord[] =
      this.annualReturnStatusData.value?.map((d: any) => {
        let annualReturnDate = this.dayjs(d.annual_return_date ?? "").startOf("day")
        let lodgementDueDate = this.dayjs(d.annual_return_date ?? "")
          .startOf("day")
          .add(30, "days")
        let daysTillLodgment = this.dayjs().diff(lodgementDueDate, "days")
        let annualReturnYear = d.year ?? this.dayjs().year()
        let record = new AnnualReturnRecord()
        record.year = annualReturnYear
        record.date = this.time.formatDateOnlyShort(annualReturnDate.format("YYYY-MM-DD"))
        record.lodgementDueDate = this.time.formatDateOnlyShort(lodgementDueDate.format("YYYY-MM-DD"))
        record.daysTillLodgment = daysTillLodgment
        record.isIncoming = annualReturnYear === currentYear && Math.abs(daysTillLodgment) <= 28

        record.isOverdue = !d.has_lodged && daysTillLodgment <= 0
        record.isPaid = d.has_paid
        record.isLodged = d.has_lodged
        record.noOfDaysOverDue = d.has_lodged ? 0 : daysTillLodgment

        return record
      }) ?? []

    return annualReturns
  }

  get pastAnnualReturnLabel(): string {
    return this.language.isMalay() ? `${this.annualReturnLabel} Yang Lepas` : `Past ${this.annualReturnLabel}`
  }

  get currentAnnualReturnLabel(): string {
    let currentYear = this.dayjs().year()

    return this.language.isMalay()
      ? `${this.annualReturnLabel} Untuk ${currentYear}`
      : `${this.annualReturnLabel} For ${currentYear}`
  }

  get futureAnnualReturnLabel(): string {
    return this.language.isMalay() ? `${this.annualReturnLabel} Akan Datang` : `Future ${this.annualReturnLabel}`
  }

  get annualReturnGroups(): { label: string; records: AnnualReturnRecord[] }[] {
    let currentYear = this.dayjs().year()
    let annualReturns = this.annualReturns

    return [
      {
        label: this.pastAnnualReturnLabel,
        records: annualReturns.filter((record: AnnualReturnRecord) => {
          return record.year < currentYear
        }),
      },
      {
        label: this.currentAnnualReturnLabel,
        records: annualReturns.filter((record: AnnualReturnRecord) => {
          return record.year === currentYear
        }),
      },
      {
        label: this.futureAnnualReturnLabel,
        records: annualReturns.filter((record: AnnualReturnRecord) => {
          return record.year > currentYear
        }),
      },
    ]
  }

  getAnnualReturnStatus(record: AnnualReturnRecord): string {
    console.log(record)
    if (record.isOverdue) {
      return "overdue"
    }

    if (!record.isLodged && record.isPaid) {
      return "pending"
    }

    if (record.isLodged) {
      return "lodged"
    }

    return ""
  }

  get removeAuditorName(): string {
    return this.language.isMalay() ? "Juruaudit" : "Auditor"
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

  get addNewShareholderLabel(): string {
    return this.language.isMalay() ? "+ Tambah Pemegang Saham" : "+ Add Shareholder"
  }

  get addNewShareholderProps(): PropsAddNewShareholder {
    let directorEmails = this.directors.value.map((d: Director) => {
      return StringUtil.isNullOrEmpty(d.email) ? (d.user?.email ?? "") : d.email
    })

    let shareholderEmails = this.shareholders.value.map((s: Shareholder) => {
      return StringUtil.isNullOrEmpty(s.email) ? (s.user?.email ?? "") : s.email
    })

    let props = new PropsAddNewShareholder(
      this.companyId.value,
      this.company.value.getFullName(),
      directorEmails,
      shareholderEmails
    )

    return props
  }

  get resignAsDirectorProps(): PropsResignAsDirector {
    return new PropsResignAsDirector(this.companyId.value, this.selectedDirectorForResignation.value ?? new Director())
  }

  get resignLabel(): string {
    return this.language.isMalay() ? "Letak Jawatan" : "Resigned"
  }

  get financialYearEndSetupProps(): PropsFinancialYearSetup {
    return new PropsFinancialYearSetup(this.companyId.value, this.company.value, this.companyFinancialPeriods.value)
  }
}
