import { Company } from "~/scripts/models/Company"
import { BaseDrawerController } from "./BaseDrawerController"
import type { PropsApplyExtensionOfTime } from "~/scripts/props/PropsApplyExtensionOfTime"
import { SelectOption } from "~/scripts/types/SelectOption"
import { CompanyAuditExtensionOfTime } from "~/scripts/models/CompanyAuditExtensionOfTime"
import { Error } from "~/scripts/library/Error"
import { ExtensionOfTimeXBRLGenerator } from "~/scripts/library/ExtensionOfTimeXBRLGenerator"
import { PropsSendPaymentNotice } from "~/scripts/props/PropsSendPaymentNotice"
import { CompanyConstants } from "~/scripts/constants/Company"
import { ServicePricing } from "~/scripts/models/ServicePricing"
import { StringUtil } from "~/scripts/utils/String"

export class ApplyExtensionOfTimeController extends BaseDrawerController {
  companyAuditExtensionOfTime = ref<CompanyAuditExtensionOfTime>(new CompanyAuditExtensionOfTime())

  financialPeriodId: Ref<string> = ref<string>("")
  fyeStartDate: Ref<string> = ref<string>("")
  fyeEndDate: Ref<string> = ref<string>("")
  company: Ref<Company> = ref<Company>(new Company())

  isCreatePaymentOrder: Ref<boolean> = ref<boolean>(false)
  isSubmitting: Ref<boolean> = ref<boolean>(false)

  selectedReason: Ref<string> = ref<string>("")

  dayjs = useDayjs()
  time = useLocalTime()

  sendPaymentNoticeRef: any | null = null

  servicePricingId: string = "5593f217-9d53-4d0e-8264-364b7cdd30f6"
  servicePricing: Ref<ServicePricing> = ref<ServicePricing>(new ServicePricing())

  constructor(props: PropsApplyExtensionOfTime, emitEvents: any) {
    super(emitEvents)

    this.setDataFromProps(props)
    this.fetchServicePricing()
  }

  setSendPaymentNoticeRef(sendPaymentNoticeRef: any): void {
    this.sendPaymentNoticeRef = sendPaymentNoticeRef
  }

  setDataFromProps(data: PropsApplyExtensionOfTime): void {
    this.financialPeriodId.value = data.financialPeriodId
    this.fyeStartDate.value = data.fyeStartDate
    this.fyeEndDate.value = data.fyeEndDate
    this.company.value = data.company
  }

  resetValues(): void {
    this.financialPeriodId.value = ""
    this.fyeStartDate.value = ""
    this.fyeEndDate.value = ""
    this.company.value = new Company()
  }

  formatDate(date: string): string {
    return this.time.formatDateOnlyFull(date)
  }

  async fetchServicePricing(): Promise<void> {
    try {
      let repository = useServicePricingStore()
      let response = await repository.fetch(this.servicePricingId)

      this.servicePricing.value = new ServicePricing(response)
    } catch (e) {
      //
    }
  }

  async onProceedClicked(): Promise<void> {
    if (this.isSubmitting.value) {
      return
    }

    this.isSubmitting.value = true
    try {
      let eotXbrlGenerator = new ExtensionOfTimeXBRLGenerator()
      eotXbrlGenerator.startDate = this.eotStartDate
      eotXbrlGenerator.endDate = this.eotEndDate
      eotXbrlGenerator.companyName = this.companyName
      eotXbrlGenerator.registrationNumberNew = this.company.value.registrationNumberNew
      eotXbrlGenerator.registrationNumberOld = this.company.value.registrationNumberOld
      eotXbrlGenerator.applicationDate = this.applicationDate
      eotXbrlGenerator.fyeStartDate = this.dayjs(this.fyeStartDate.value).format("YYYY-MM-DD")
      eotXbrlGenerator.fyeEndDate = this.dayjs(this.fyeEndDate.value).format("YYYY-MM-DD")
      eotXbrlGenerator.circulationDate = this.circulationDate
      eotXbrlGenerator.lastDateToLodge = this.lastDateToLodge
      eotXbrlGenerator.proposedDateForExtension = this.proposedDateForExtension
      eotXbrlGenerator.reasons = this.selectedReason.value

      this.companyAuditExtensionOfTime.value = new CompanyAuditExtensionOfTime(this.application)
      await this.companyAuditExtensionOfTime.value.create(useCompanyAuditExtensionOfTimeStore())

      let blob = await eotXbrlGenerator.generateXBRLPackageBlob()
      const zipFilename = `EA5B_${this.company.value.registrationNumberNew}_${this.dayjs(this.applicationDate).format("YYYYMMDD")}.zip`
      const blobUrl = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = blobUrl
      link.setAttribute("download", zipFilename)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(blobUrl)

      this.emitEvents("documentDownloaded")

      if (this.isCreatePaymentOrder.value) {
        if (this.sendPaymentNoticeRef) {
          this.sendPaymentNoticeRef.show()
        }
      }

      this.hide()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.type = Error.ERROR_TYPE_DATA
        error.title = this.language.isMalay()
          ? "Kami menghadapi masalah untuk menjana pakej XBRL bagi permohonan ini."
          : "We encountered an error to generate the XBRL package for this Application."
        error.message = this.language.isMalay()
          ? "Sila muat semula halaman ini dan cuba sebentar lagi."
          : "Please refresh the page and try again later."
        error.handle()
      }
    } finally {
      this.isSubmitting.value = false
    }
  }

  get drawerTitle(): string {
    return this.language.isMalay() ? "Mohon Lanjutan Masa" : "Apply Extension of Time"
  }

  get reasonOptions(): SelectOption[] {
    return [
      new SelectOption(
        "First time preparation of Financial Statement since incorporation",
        "First time preparation of Financial Statement since incorporation",
        "First time preparation of Financial Statement since incorporation"
      ),
      new SelectOption(
        "Financial Statement not finalised",
        "Financial Statement not finalised",
        "Financial Statement not finalised"
      ),
      new SelectOption("Delay in audit process", "Delay in audit process", "Delay in audit process"),
      new SelectOption("Company restructuring", "Company restructuring", "Company restructuring"),
      new SelectOption("Natural disaster", "Natural disaster", "Natural disaster"),
      new SelectOption("Court case", "Court case", "Court case"),
      new SelectOption("Theft", "Theft", "Theft"),
      new SelectOption(
        "Investigation by other Authority",
        "Investigation by other Authority",
        "Investigation by other Authority"
      ),
      new SelectOption(
        "Change of accounting standards",
        "Change of accounting standards",
        "Change of accounting standards"
      ),
      new SelectOption(
        "Change of accounting software",
        "Change of accounting software",
        "Change of accounting software"
      ),
      new SelectOption("Change financial year end", "Change financial year end", "Change financial year end"),
      new SelectOption("High staff turnover", "High staff turnover", "High staff turnover"),
      new SelectOption("System failure", "System failure", "System failure"),
      new SelectOption("Others", "Others", "Others"),
    ]
  }

  get eotStartDate(): string {
    return this.dayjs().subtract(1, "day").startOf("day").format("YYYY-MM-DD")
  }

  get eotEndDate(): string {
    return this.dayjs().startOf("day").format("YYYY-MM-DD")
  }

  get applicationDate(): string {
    return this.dayjs().startOf("day").format("YYYY-MM-DD")
  }

  get companyName(): string {
    let companyName = this.company.value.getFullName()
    companyName = companyName.replace("SDN BHD", "SDN. BHD.")
    return companyName
  }

  get circulationDate(): string {
    return this.dayjs(this.fyeEndDate.value).add(6, "months").format("YYYY-MM-DD")
  }

  get lastDateToLodge(): string {
    return this.dayjs(this.circulationDate).add(1, "month").format("YYYY-MM-DD")
  }

  get proposedDateForExtension(): string {
    return this.dayjs(this.lastDateToLodge).add(3, "months").format("YYYY-MM-DD")
  }

  override get proceedLabel(): string {
    return this.language.isMalay() ? "Jana XBRL" : "Generate XBRL"
  }

  get application(): CompanyAuditExtensionOfTime {
    let application = new CompanyAuditExtensionOfTime()
    application.companyId = this.company.value.id
    application.financialYearEndDate = this.dayjs(this.fyeEndDate.value).format("YYYY-MM-DD")
    application.circulationDueDate = this.circulationDate
    application.proposedLodgmentPeriod = 3
    application.proposedLodgmentDueDate = this.proposedDateForExtension
    application.financialPeriodId = this.financialPeriodId.value
    application.reasons = this.selectedReason.value

    return application
  }

  get sendPaymentNoticeProps(): PropsSendPaymentNotice {
    let props = new PropsSendPaymentNotice(
      "company",
      this.company.value.id,
      this.companyName,
      CompanyConstants.TARGET_AUDIT_EXTENSION_OF_TIME,
      this.companyAuditExtensionOfTime.value.id,
      this.company.value.billingInfo(),
      this.company.value.deliveryInfo()
    )

    props.selectedServicePricings = [this.servicePricing.value]

    return props
  }

  get canProceed(): boolean {
    return !StringUtil.isNullOrEmpty(this.selectedReason.value)
  }
}
