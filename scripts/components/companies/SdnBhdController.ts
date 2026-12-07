import { Compliance } from "~/scripts/library/Compliance"
import { DocumentsAndForms } from "~/scripts/library/DocumentsAndForms"
import { Company } from "~/scripts/models/Company"
import { MsicCodeAssign } from "~/scripts/models/MsicCodeAssign"
import type { MyDataDocument } from "~/scripts/models/MyDataDocuments"
import { PropsLatestNote } from "~/scripts/props/PropsLatestNote"
import { PropsTags } from "~/scripts/props/PropsTags"
import { AnnualReturnRecord } from "~/scripts/types/AnnualReturnRecord"
import { StringUtil } from "~/scripts/utils/String"

export class SdnBhdController {
  company = ref<Company>(new Company())
  compliance = ref<Compliance>(new Compliance(""))
  documentsAndForms = ref<DocumentsAndForms>(new DocumentsAndForms(""))

  emitEvents: any | null = null

  isShowAll: Ref<boolean> = ref<boolean>(false)
  isFetchingCompliance: Ref<boolean> = ref<boolean>(true)

  language = useLanguage()

  constructor(company: Company, emitEvents: any) {
    this.setCompany(company)

    this.emitEvents = emitEvents
  }

  setCompany(company: Company): void {
    this.company.value = new Company(company)
    this.fetchCompliance()
  }

  onCompanyClicked(): void {
    this.emitEvents("selected")
    this.isShowAll.value = true
  }

  async fetchCompliance(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.company.value.id)) {
      this.isFetchingCompliance.value = false
      return
    }

    this.compliance.value.companyId = this.company.value.id //new Compliance(this.company.value.id)
    this.documentsAndForms.value = new DocumentsAndForms(this.company.value.id)
    try {
      await Promise.all([
        this.compliance.value.setupAnnualReturn(),
        this.compliance.value.fetchCurrentFinancialPeriod(),
        this.documentsAndForms.value.fetchMyDataDocuments(),
      ])
    } catch (e) {
      //
    } finally {
      this.isFetchingCompliance.value = false
    }
  }

  get hasCompanyLogo(): boolean {
    return this.company.value.companyLogo !== null && !StringUtil.isNullOrEmpty(this.company.value.companyLogo.url)
  }

  get companyLogo(): string {
    if (!this.company.value.companyLogo || StringUtil.isNullOrEmpty(this.company.value.companyLogo.url)) {
      return "/img/logo/default-logo.png"
    }

    return this.company.value.companyLogo.url
  }

  get hasFormerName(): boolean {
    return !StringUtil.isNullOrEmpty(this.company.value.formerName)
  }

  get currentYearAnnualReturn(): string {
    let dayjs = useDayjs()
    let time = useLocalTime()

    let currentYear = dayjs().year()
    let annualReturn = dayjs(this.incorporationDate).year(currentYear).format("YYYY-MM-DD")

    if (currentYear === dayjs(this.incorporationDate).year()) {
      annualReturn = dayjs(annualReturn).add(1, "year").format("YYYY-MM-DD")
    }

    return time.formatDateOnlyFull(annualReturn)
  }

  get hasPaidForAnnualReturn(): boolean {
    let dayjs = useDayjs()
    let currentYear = dayjs().year()

    return !this.compliance.value.annualReturnYearsToLodge.some((y: number) => {
      return y === currentYear
    })
  }

  get hasLodgedAnnualReturnWithSSM(): boolean {
    let dayjs = useDayjs()
    let annualReturnYear = dayjs(this.currentYearAnnualReturn).year()

    return this.myDataAnnualReturnDocuments.some((mdd: MyDataDocument) => {
      let documentDateYear = dayjs(mdd.documentDate).year()

      return annualReturnYear === documentDateYear
    })
  }

  get annualReturnIcon(): string {
    if (this.isFetchingCompliance.value || this.isAnnualReturnInFuture) {
      return ""
    }

    if (this.hasLodgedAnnualReturnWithSSM) {
      return "fa-circle-check"
    }

    if (this.hasPaidForAnnualReturn) {
      return "fa-circle-malaysian-ringgit"
    }

    return "fa-bell"
  }

  get annualReturnStatus(): string {
    if (this.isAnnualReturnInFuture) {
      return ""
    }

    if (this.isAnnualReturnOverdue) {
      return "overdue"
    }

    return this.hasPaidForAnnualReturn ? "paid" : "pending"
  }

  get isAnnualReturnInFuture(): boolean {
    let dayjs = useDayjs()
    let oneMonthFromToday = dayjs().add(1, "month")

    return dayjs(this.currentYearAnnualReturn).isAfter(oneMonthFromToday)
  }

  get isAnnualReturnOverdue(): boolean {
    let dayjs = useDayjs()
    let oneMonthAgoFromToday = dayjs().subtract(1, "month")

    return dayjs(this.currentYearAnnualReturn).isBefore(dayjs()) && !this.hasPaidForAnnualReturn
  }

  get annualReturnLabel(): string {
    return this.language.isMalay() ? "Penyata Tahunan" : "Annual Return"
  }

  get annualReturns(): AnnualReturnRecord[] {
    let dayjs = useDayjs()
    let time = useLocalTime()

    let currentYear = dayjs().year()

    let incorporatedAt = dayjs(this.company.value.incorporatedAt)

    let firstAnnualReturn = dayjs(incorporatedAt).add(1, "year").year()
    let endYear = Math.max(currentYear, firstAnnualReturn)

    let annualReturns: AnnualReturnRecord[] = []
    for (let annualReturnYear = firstAnnualReturn; annualReturnYear <= endYear; annualReturnYear++) {
      let annualReturnDate = dayjs(incorporatedAt).year(annualReturnYear)
      let lodgementDueDate = dayjs(incorporatedAt).year(annualReturnYear).add(30, "days")
      let daysTillLodgment = dayjs().diff(lodgementDueDate, "days")

      let record = new AnnualReturnRecord()
      record.year = annualReturnYear
      record.date = time.formatDateOnlyShort(annualReturnDate.format("YYYY-MM-DD"))
      record.lodgementDueDate = time.formatDateOnlyShort(lodgementDueDate.format("YYYY-MM-DD"))
      record.daysTillLodgment = daysTillLodgment

      record.isIncoming = annualReturnYear === currentYear && Math.abs(daysTillLodgment) <= 28

      let isOutstanding = this.compliance.value.annualReturnYearsToLodge.includes(annualReturnYear)
      if (isOutstanding) {
        if (daysTillLodgment > 0) {
          record.isOverdue = true
          record.isPaid = false
          record.isLodged = false
          record.noOfDaysOverDue = daysTillLodgment
        } else {
          record.isOverdue = false
          record.isPaid = false
          record.isLodged = false
        }
      } else {
        // check has actually lodged or not
        let isLodged = this.myDataAnnualReturnDocuments.some((mdd: MyDataDocument) => {
          return dayjs(mdd.documentDate).year() === annualReturnYear
        })
        record.isOverdue = false
        record.isPaid = annualReturnYear <= currentYear
        record.isLodged = isLodged //daysTillLodgment >= 0
        record.noOfDaysOverDue = 0
      }

      annualReturns.push(record)
    }

    return annualReturns
  }

  get myDataAnnualReturnDocuments(): MyDataDocument[] {
    return this.documentsAndForms.value.myDataDocuments.documents.filter((mdd: MyDataDocument) => {
      return (
        mdd.formType.includes("559") || mdd.formType.includes("AR") || mdd.formDescription.includes("annual return")
      )
    })
  }

  get currentFinancialYearEnd(): string {
    if (this.isFetchingCompliance.value) {
      return ""
    }

    if (this.company.value.id === "c39c047d-a6ae-4293-868a-2fabb69ba581") {
      console.log("fye", this.compliance.value.currentFYEEndDate)
      console.log("c", this.compliance.value.currentFinancialPeriod)
    }

    let dayjs = useDayjs()
    let time = useLocalTime()

    let fye = this.compliance.value.currentFYEEndDate
    if (!fye || StringUtil.isNullOrEmpty(fye)) {
      if (this.isWithinFirstFinancialYear) {
        let eighteenMonthsLater = dayjs(this.incorporationDate).add(17, "months").endOf("month").format("YYYY-MM-DD")
        return time.formatDateOnlyFull(eighteenMonthsLater)
      }

      return this.language.isMalay() ? "FYE tidak ditetapkan" : "FYE is not set"
    }

    return time.formatDateOnlyFull(fye)
  }

  get isWithinFirstFinancialYear(): boolean {
    let dayjs = useDayjs()
    let eighteenMonthsLater = dayjs(this.incorporationDate).add(18, "months")

    return eighteenMonthsLater.isAfter(dayjs())
  }

  get taxFilingDate(): string {
    if (this.isFetchingCompliance.value) {
      return ""
    }

    if (this.currentFinancialYearEnd === "FYE is not set" || this.currentFinancialYearEnd === "FYE tidak ditetapkan") {
      return this.currentFinancialYearEnd
    }

    let dayjs = useDayjs()
    let time = useLocalTime()
    let eightMonthsAfterFye = dayjs(this.currentFinancialYearEnd).add(8, "months").format("YYYY-MM-DD")

    return time.formatDateOnlyFull(eightMonthsAfterFye)
  }

  get tagsProps(): PropsTags {
    return new PropsTags("company", this.company.value.id, this.company.value.tags)
  }

  get incorporationDateLabel(): string {
    return this.language.isMalay() ? "Tarikh Diperbadankan" : "Date of Incorporation"
  }

  get incorporationDate(): string {
    if (!this.company.value) {
      return ""
    }

    let time = useLocalTime()

    return time.formatDateOnlyFull(this.company.value.incorporatedAt ?? "")
  }

  get link(): string {
    return `${window.location.origin}/sdnbhds/${this.company.value.id}`
  }

  get tooltip(): string {
    return this.language.isMalay() ? "Buka di Tab Baharu" : "Open in New Tab"
  }

  get subscriptionExpiryDate(): string {
    if (this.subscriptionStatus === "active") {
      return `Due ${this.company.value.subscriptionExpiryDate()}`
    }

    return `${StringUtil.capitalize(this.subscriptionStatus)} on ${this.company.value.subscriptionExpiryDate()}`
  }

  get subscriptionStatus(): string {
    return this.company.value.subscriptionStatus()
  }

  get registrationNumberLabel(): string {
    return this.language.isMalay() ? "No Pendaftaran" : "Registration No"
  }

  get subscriptionLabel(): string {
    return this.language.isMalay() ? "Status Langganan" : "Subscription Status"
  }

  get complianceLabel(): string {
    return this.language.isMalay() ? "Pematuhan" : "Compliance"
  }

  get annualReturnComplianceLabel(): string {
    return this.language.isMalay() ? "Penyata Tahunan" : "Annual Return"
  }

  get fyeLabel(): string {
    return this.language.isMalay() ? "Tarikh Akhir Tahun Kewangan" : "Financial Year End"
  }

  get taxFilingLabel(): string {
    return this.language.isMalay() ? "Serah Simpan Cukai" : "Tax Filing"
  }

  get latestNotesProps(): PropsLatestNote {
    let props = new PropsLatestNote("company", this.company.value.id)

    return props
  }
}
