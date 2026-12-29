import { Error } from "~/scripts/library/Error"
import { Filter } from "~/scripts/library/Filter"
import { Toast } from "~/scripts/library/Toast"
import { Company } from "~/scripts/models/Company"
import { CompanyFinancialPeriod } from "~/scripts/models/CompanyFinancialPeriod"
import type { PropsFinancialYearSetup } from "~/scripts/props/PropsFinancialYearEndSetup"
import { ObjectUtil } from "~/scripts/utils/Object"
import { StringUtil } from "~/scripts/utils/String"

export class FinancialYearEndSetupController {
  companyId: Ref<string> = ref<string>("")
  company: Ref<Company> = ref<Company>(new Company())

  financialPeriods: Ref<CompanyFinancialPeriod[]> = ref<CompanyFinancialPeriod[]>([])

  isLoading: Ref<boolean> = ref<boolean>(false)
  emitEvents: any | null = null

  language = useLanguage()
  time = useLocalTime()
  dayjs = useDayjs()

  isEditProposedFye: Ref<boolean> = ref<boolean>(false)
  isEditingProposedFye: Ref<boolean> = ref<boolean>(false)
  proposedStartDate: Ref<string> = ref<string>("")
  proposedEndDate: Ref<string> = ref<string>("")
  editProposedFinancialPeriod: Ref<CompanyFinancialPeriod> = ref<CompanyFinancialPeriod>(new CompanyFinancialPeriod())

  isEditCurrentFye: Ref<boolean> = ref<boolean>(false)
  isEditingCurrentFye: Ref<boolean> = ref<boolean>(false)
  currentStartDate: Ref<string> = ref<string>("")
  currentEndDate: Ref<string> = ref<string>("")
  editCurrentFinancialPeriod: Ref<CompanyFinancialPeriod> = ref<CompanyFinancialPeriod>(new CompanyFinancialPeriod())

  constructor(props: PropsFinancialYearSetup, emitEvents: any) {
    this.emitEvents = emitEvents

    this.setDataFromProps(props)
  }

  setDataFromProps(props: PropsFinancialYearSetup): void {
    this.companyId.value = props.companyId
    this.company.value = props.company
    this.financialPeriods.value = props.financialPeriods
  }

  //Edit Proposed
  onEditProposedFYE(): void {
    this.isEditProposedFye.value = true
    this.editProposedFinancialPeriod.value = new CompanyFinancialPeriod(this.proposedFirstFinancialPeriod)
    this.proposedStartDate.value = this.dayjs(this.incorporatedAtDate).format("YYYY-MM-DD")
    this.proposedEndDate.value = this.dayjs(this.editProposedFinancialPeriod.value.endDate).format("YYYY-MM-DD")
  }

  onCancelEditProposedFYE(): void {
    this.isEditProposedFye.value = false
    this.editProposedFinancialPeriod.value = new CompanyFinancialPeriod()
  }

  async onSaveProposedFYE(): Promise<void> {
    if (this.isEditingProposedFye.value) {
      return
    }

    try {
      this.editProposedFinancialPeriod.value.startDate = this.proposedStartDate.value
      this.editProposedFinancialPeriod.value.endDate = this.proposedEndDate.value

      if (StringUtil.isNullOrEmpty(this.editProposedFinancialPeriod.value.id)) {
        this.editProposedFinancialPeriod.value.companyId = this.companyId.value
        this.editProposedFinancialPeriod.value.status = "active"
        await this.editProposedFinancialPeriod.value.create(useCompanyFinancialPeriodStore())

        this.financialPeriods.value.push(new CompanyFinancialPeriod(this.editProposedFinancialPeriod.value))
      } else {
        await this.editProposedFinancialPeriod.value.update(useCompanyFinancialPeriodStore())

        let matchedIndex = this.financialPeriods.value.findIndex((fp: CompanyFinancialPeriod) => {
          return fp.id === this.editProposedFinancialPeriod.value.id
        })

        if (matchedIndex >= 0) {
          this.financialPeriods.value[matchedIndex] = new CompanyFinancialPeriod(this.editProposedFinancialPeriod.value)
        }
      }

      let toastTitle = this.language.isMalay() ? "Cadangan FYE telah dikemaskini." : "The Proposed FYE is updated."
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.isEditProposedFye.value = false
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
      this.isEditingProposedFye.value = false
    }
  }

  // Edit current
  onEditCurrentFYE(): void {
    this.isEditCurrentFye.value = true
    this.editCurrentFinancialPeriod.value = new CompanyFinancialPeriod(this.currentFinancialPeriod)
    this.currentStartDate.value = this.dayjs(this.editCurrentFinancialPeriod.value.startDate).format("YYYY-MM-DD")
    this.currentEndDate.value = this.dayjs(this.editCurrentFinancialPeriod.value.endDate).format("YYYY-MM-DD")
  }

  onCancelEditCurrentFYE(): void {
    this.isEditCurrentFye.value = false
    this.editCurrentFinancialPeriod.value = new CompanyFinancialPeriod()
  }

  async onSaveCurrentFYE(): Promise<void> {
    if (this.isEditingCurrentFye.value) {
      return
    }

    try {
      this.editCurrentFinancialPeriod.value.startDate = this.currentStartDate.value
      this.editCurrentFinancialPeriod.value.endDate = this.currentEndDate.value

      if (StringUtil.isNullOrEmpty(this.editCurrentFinancialPeriod.value.id)) {
        this.editCurrentFinancialPeriod.value.companyId = this.companyId.value
        this.editCurrentFinancialPeriod.value.status = "active"
        await this.editCurrentFinancialPeriod.value.create(useCompanyFinancialPeriodStore())

        this.financialPeriods.value.push(new CompanyFinancialPeriod(this.editCurrentFinancialPeriod.value))
      } else {
        await this.editCurrentFinancialPeriod.value.update(useCompanyFinancialPeriodStore())

        let matchedIndex = this.financialPeriods.value.findIndex((fp: CompanyFinancialPeriod) => {
          return fp.id === this.editCurrentFinancialPeriod.value.id
        })

        if (matchedIndex >= 0) {
          this.financialPeriods.value[matchedIndex] = new CompanyFinancialPeriod(this.editCurrentFinancialPeriod.value)
        }
      }

      let toastTitle = this.language.isMalay() ? "Cadangan FYE telah dikemaskini." : "The Current FYE is updated."
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.isEditCurrentFye.value = false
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
      this.isEditingCurrentFye.value = false
    }
  }

  get incorporatedAtDate(): string {
    return this.time.formatDateOnlyFull(this.company.value.incorporatedAt ?? "")
  }

  get firstFYE(): string {
    let eighteenMonthsLater = this.dayjs(this.company.value.incorporatedAt ?? "")
      .add(17, "months")
      .endOf("month")

    return `${this.time.formatDateOnlyShort(this.incorporatedAtDate)} - ${this.time.formatDateOnlyShort(eighteenMonthsLater.format("YYYY-MM-DD"))}`
  }

  get hasProposedFYE(): boolean {
    if (this.financialPeriods.value.length <= 0) {
      return false
    }

    return StringUtil.isEqual(this.firstFYE, this.previousFYE)
  }

  get previousFYE(): string {
    // get first
    let ascendingOrdered = ObjectUtil.sort<CompanyFinancialPeriod>(this.financialPeriods.value, "endDate", "asc")

    let past = ascendingOrdered[0] ?? null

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
      return `${this.time.formatDateOnlyShort(this.incorporatedAtDate)} - ${this.time.formatDateOnlyShort(endDate.format("YYYY-MM-DD"))}`
    }

    return `${this.time.formatDateOnlyShort(this.incorporatedAtDate)} - ${this.time.formatDateOnlyShort(past.endDate)}`
  }

  get proposedFYEDisplay(): string {
    if (StringUtil.isEqual(this.firstFYE, this.previousFYE)) {
      return this.language.isMalay() ? "Tiada Cadangan FYE" : "No Proposed FYE"
    }

    return this.previousFYE
  }

  get proposedFirstFinancialPeriod(): CompanyFinancialPeriod {
    if (this.financialPeriods.value.length <= 0) {
      return new CompanyFinancialPeriod()
    }

    let ascendingOrdered = ObjectUtil.sort<CompanyFinancialPeriod>(this.financialPeriods.value, "endDate", "asc")

    let past = ascendingOrdered[0] ?? null

    if (!past) {
      return new CompanyFinancialPeriod()
    }

    let isMoreThanEighteenMonths = this.dayjs(this.company.value.incorporatedAt ?? "")
      .add(18, "months")
      .isBefore(this.dayjs(past.endDate))

    if (isMoreThanEighteenMonths) {
      return new CompanyFinancialPeriod()
    }

    return new CompanyFinancialPeriod(past)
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

  get currentFYEDisplay(): string {
    if (StringUtil.isEqual(this.firstFYE, this.currentFYE)) {
      return this.language.isMalay() ? "Tiada FYE lain di dalam rekod" : "No other FYE recorded"
    }

    return this.currentFYE
  }

  get currentFinancialPeriod(): CompanyFinancialPeriod {
    if (StringUtil.isEqual(this.firstFYE, this.currentFYE)) {
      return new CompanyFinancialPeriod()
    }

    let current =
      this.orderedFinancialPeriods.find((cp: CompanyFinancialPeriod) => {
        return cp.status === "active"
      }) ?? null

    return new CompanyFinancialPeriod(current)
  }

  get orderedFinancialPeriods(): CompanyFinancialPeriod[] {
    if (this.financialPeriods.value.length <= 0) {
      return []
    }

    return ObjectUtil.sort<CompanyFinancialPeriod>(this.financialPeriods.value, "endDate", "desc")
  }

  get firstFyeLabel(): string {
    return this.language.isMalay() ? "FYE Pertama" : "First FYE"
  }

  get proposedFirstFyeLabel(): string {
    return this.language.isMalay() ? "Cadangan FYE Pertama" : "Proposed First FYE"
  }

  get currentFyeLabel(): string {
    return this.language.isMalay() ? "FYE Semasa" : "Current FYE"
  }

  get circulationDateLabel(): string {
    return this.language.isMalay() ? "Tarikh Akhir bagi Penyiaran" : "Last Permissible Circulation Date"
  }

  get circulationDateForFirstFYE(): string {
    let eighteenMonthsLater = this.dayjs(this.company.value.incorporatedAt ?? "")
      .add(17, "months")
      .endOf("month")

    let circulationDate = this.dayjs(eighteenMonthsLater).add(6, "months").format("YYYY-MM-DD")

    return this.time.formatDateOnlyShort(circulationDate)
  }

  get circulationDateForProposedFYE(): string {
    let financialPeriod = this.proposedFirstFinancialPeriod
    if (StringUtil.isNullOrEmpty(financialPeriod.endDate ?? "")) {
      return this.language.isMalay() ? "FYE tidak ditetapkan" : "FYE not set"
    }

    let circulationDate = this.dayjs(financialPeriod.endDate).add(6, "months").format("YYYY-MM-DD")

    return this.time.formatDateOnlyShort(circulationDate)
  }

  get circulationDateForCurrentFYE(): string {
    let financialPeriod = this.currentFinancialPeriod
    if (StringUtil.isNullOrEmpty(financialPeriod.endDate ?? "")) {
      return this.language.isMalay() ? "FYE tidak ditetapkan" : "FYE not set"
    }

    let circulationDate = this.dayjs(financialPeriod.endDate).add(6, "months").format("YYYY-MM-DD")

    return this.time.formatDateOnlyShort(circulationDate)
  }
}
