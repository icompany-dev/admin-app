import { CompanyConstants } from "~/scripts/constants/Company"
import { DocumentTypes } from "~/scripts/constants/DocumentTypes"
import { PaperOrientation, PaperSize } from "~/scripts/constants/Paper"
import { DocumentsAndForms } from "~/scripts/library/DocumentsAndForms"
import { Error } from "~/scripts/library/Error"
import { Filter } from "~/scripts/library/Filter"
import { Ocr } from "~/scripts/library/Ocr"
import { Company } from "~/scripts/models/Company"
import { CompanyFinancialPeriod } from "~/scripts/models/CompanyFinancialPeriod"
import { CompanyFinancialStatement, FinancialStatementData } from "~/scripts/models/CompanyFinancialStatement"
import { CompanyFinancialStatementAuthorisedPerson } from "~/scripts/models/CompanyFinancialStatementAuthorisedPerson"
import { CompanyFinancialStatementSetup } from "~/scripts/models/CompanyFinancialStatementSetup"
import { CompanySetting, CompanySettingTaxDetails } from "~/scripts/models/CompanySetting"
import { Director } from "~/scripts/models/Director"
import { File as UploadedFile } from "~/scripts/models/File"
import { GeminiAiJobStatusResponse } from "~/scripts/models/GeminiAiJobStatusResponse"
import { MsicCodeAssign } from "~/scripts/models/MsicCodeAssign"
import { MyDataDocument, MyDataDocuments } from "~/scripts/models/MyDataDocuments"
import { Shareholder } from "~/scripts/models/Shareholder"
import { User } from "~/scripts/models/User"
import { PropsApplyExtensionOfTime } from "~/scripts/props/PropsApplyExtensionOfTime"
import { PropsFinancialStatementSubmission } from "~/scripts/props/PropsFinancialStatementSubmission"
import type { PropsFinancialStatementSubmissions } from "~/scripts/props/PropsFinancialStatementSubmissions"
import { PropsResolutionDocument } from "~/scripts/props/PropsResolutionDocument"
import { PropsSendEmail } from "~/scripts/props/PropsSendEmail"
import { PropsSendPaymentNotice } from "~/scripts/props/PropsSendPaymentNotice"
import { PropsSendReminder } from "~/scripts/props/PropsSendReminder"
import { ActionTrayElement, ActionTrayLabel } from "~/scripts/types/action-trays/ActionTrayElement"
import { ObjectUtil } from "~/scripts/utils/Object"
import { PdfPaperUtil } from "~/scripts/utils/PdfPaper"
import { StringUtil } from "~/scripts/utils/String"

export class SubmissionsController {
  companyId: Ref<string | null> = ref<string | null>(null)
  company: Ref<Company> = ref<Company>(new Company())
  searchText: Ref<string | null> = ref<string | null>(null)
  startDate: Ref<string | null> = ref<string | null>(null)
  endDate: Ref<string | null> = ref<string | null>(null)
  isShowWithStatementOnly: Ref<boolean> = ref<boolean>(false)
  isShowPendingOnly: Ref<boolean> = ref<boolean>(false)

  directorEmails: Ref<string[]> = ref<string[]>([])
  shareholderEmails: Ref<string[]> = ref<string[]>([])

  emitEvents: any | null = null

  ufsRef: any | null = null
  applyEotRef: any | null = null

  language = useLanguage()
  dayjs = useDayjs()
  time = useLocalTime()

  currentPage: Ref<number> = ref<number>(1)

  isLoading: Ref<boolean> = ref<boolean>(false)

  isDownloadingManagementAccount: Ref<boolean> = ref<boolean>(false)
  isDownloadingFs: Ref<boolean> = ref<boolean>(false)

  companyFinancialPeriods: Ref<CompanyFinancialPeriod[]> = ref<CompanyFinancialPeriod[]>([])
  companyFinancialStatements = ref<CompanyFinancialStatement[]>([])
  companyFinancialStatementSetups = ref<CompanyFinancialStatementSetup[]>([])

  selectedFinancialPeriodId: Ref<string> = ref<string>("")

  isManagementAccountEnlarged: Ref<boolean> = ref<boolean>(false)
  isFinancialStatementEnlarged: Ref<boolean> = ref<boolean>(false)

  isGeneratingUFS: Ref<boolean> = ref<boolean>(false)
  ocr = ref<Ocr>(new Ocr())
  isOcrRunning: Ref<boolean> = ref<boolean>(false)
  isOcrCompleted: Ref<boolean> = ref<boolean>(false)
  jobStatusResponses: Ref<GeminiAiJobStatusResponse[]> = ref<GeminiAiJobStatusResponse[]>([])

  isAskingForPayment: Ref<boolean> = ref<boolean>(false)
  selectedFinancialPeriodForPayment: Ref<CompanyFinancialPeriod> = ref<CompanyFinancialPeriod>(
    new CompanyFinancialPeriod()
  )

  directors: Ref<Director[]> = ref<Director[]>([])
  shareholders: Ref<Shareholder[]> = ref<Shareholder[]>([])

  sendPaymentNoticeRef: any | null = null

  sendReminderRef: any | null = null
  sendEmailRef: any | null = null

  selectedFinancialPeriodForEmail: Ref<CompanyFinancialPeriod> = ref<CompanyFinancialPeriod>(
    new CompanyFinancialPeriod()
  )

  isEditingFinancialPeriod: Ref<boolean> = ref<boolean>(false)
  selectedFinancialPeriodToEdit: Ref<CompanyFinancialPeriod> = ref<CompanyFinancialPeriod>(new CompanyFinancialPeriod())
  isUpdatingFinancialPeriod: Ref<boolean> = ref<boolean>(false)

  documentsAndForms = ref<DocumentsAndForms>(new DocumentsAndForms(""))

  selectedFinancialPeriodForEot: Ref<CompanyFinancialPeriod> = ref<CompanyFinancialPeriod>(new CompanyFinancialPeriod())

  constructor(props: PropsFinancialStatementSubmissions, emitEvents: any) {
    this.emitEvents = emitEvents

    this.setDataFromProps(props)
  }

  async setDataFromProps(props: PropsFinancialStatementSubmissions): Promise<void> {
    this.companyId.value = props.companyId
    this.company.value = new Company(props.company)
    this.searchText.value = props.searchText
    this.startDate.value = props.startDate
    this.endDate.value = props.endDate
    this.isShowWithStatementOnly.value = props.isShowWithStatementOnly
    this.isShowPendingOnly.value = props.isShowPendingOnly
    this.directorEmails.value = props.directorEmails

    console.log("msic code", this.company.value.msicCodeAssigns)

    await this.init()
  }

  setUfsRef(ufsRef: any): void {
    this.ufsRef = ufsRef
  }

  setSendPaymentNoticeRef(sendPaymentNoticeRef: any): void {
    this.sendPaymentNoticeRef = sendPaymentNoticeRef
  }

  setSendReminderRef(sendReminderRef: any): void {
    this.sendReminderRef = sendReminderRef
  }

  setSendEmailRef(sendEmailRef: any): void {
    this.sendEmailRef = sendEmailRef
  }

  setApplyEotRef(applyEotRef: any): void {
    this.applyEotRef = applyEotRef
  }

  async init(): Promise<void> {
    try {
      this.isLoading.value = true

      let repository = useCompanyFinancialPeriodStore()

      let response = await repository.fetchAll(this.filter)
      this.companyFinancialPeriods.value = response.data.map((d: any) => {
        return new CompanyFinancialPeriod(d)
      })

      let promise = this.companyFinancialPeriods.value.map((fp: CompanyFinancialPeriod) => {
        let financialStatementRepository = useCompanyFinancialStatementStore()
        return financialStatementRepository.byFinancialPeriodId(fp.id).then((r) => {
          this.companyFinancialStatements.value.push(new CompanyFinancialStatement(r))
        })
      })

      promise.push(this.fetchDirectors())
      promise.push(this.fetchShareholders())

      promise.push(this.fetchAllFinancialStatementSetups())
      promise.push(this.fetchAllLodgedFinancialStatements())

      await Promise.all(promise)

      let incorpDate = this.dayjs(this.company.value.incorporatedAt).startOf("day")
      let eighteenMonthsLater = this.dayjs(this.company.value.incorporatedAt).add(18, "months").startOf("day")

      this.lodgedFinancialStatements.forEach((fs: MyDataDocument, index: number) => {
        let endDate = this.dayjs(fs.documentDate).startOf("day")
        let startDate = this.dayjs(fs.documentDate).subtract(1, "year").add(1, "day").startOf("day")

        if (index < this.lodgedFinancialStatements.length - 1) {
          let nextDocumentDate = this.lodgedFinancialStatements[index + 1].documentDate
          startDate = this.dayjs(nextDocumentDate).add(1, "day").startOf("day")
        } else {
          if (startDate.isBefore(eighteenMonthsLater) || startDate.isBefore(incorpDate)) {
            startDate = incorpDate
          }
        }

        let hasExisting = this.companyFinancialPeriods.value.find((fp: CompanyFinancialPeriod) => {
          return (
            this.dayjs(fp.startDate).startOf("day").isSame(startDate) &&
            this.dayjs(fp.endDate).startOf("day").isSame(endDate)
          )
        })

        if (!hasExisting) {
          let newFinancialPeriod = new CompanyFinancialPeriod()
          newFinancialPeriod.companyId = this.companyId.value ?? ""
          newFinancialPeriod.startDate = startDate.format("YYYY-MM-DD")
          newFinancialPeriod.endDate = endDate.format("YYYY-MM-DD")
          newFinancialPeriod.status = "past"

          this.companyFinancialPeriods.value.push(newFinancialPeriod)
        }
      })

      this.companyFinancialPeriods.value = ObjectUtil.sort<CompanyFinancialPeriod>(
        this.companyFinancialPeriods.value,
        "startDate",
        "desc"
      )
    } catch (e) {
      if (e instanceof Error) {
        e.isMalay = this.language.isMalay()
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForFetchAll()
        error.handle()
      }
    } finally {
      this.isLoading.value = false
    }
  }

  async fetchAllLodgedFinancialStatements(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value) || !this.companyId.value) {
      return
    }

    try {
      this.documentsAndForms.value.companyId = this.companyId.value
      await this.documentsAndForms.value.fetchMyDataDocuments()
    } catch (e) {
      if (e instanceof Error) {
        e.isMalay = this.language.isMalay()
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForFetchAll()
        error.handle()
      }
    } finally {
      //
    }
  }

  async fetchAllFinancialStatementSetups(): Promise<void> {
    try {
      let repository = useCompanyFinancialStatementSetupStore()
      let filter = new Filter()
      filter.companyId = this.companyId.value
      filter.takeAll = true
      filter.sortOrder = "asc"
      filter.orderBy = "created_at"

      let response = await repository.fetchAll(filter)
      this.companyFinancialStatementSetups.value = response.data.map((d: any) => {
        return new CompanyFinancialStatementSetup(d)
      })

      let promises = this.companyFinancialStatementSetups.value
        .filter((fs: any) => {
          return !StringUtil.isNullOrEmpty(fs.authorisedPersonId)
        })
        .map((fs: any) => {
          if (StringUtil.isNullOrEmpty(fs.authorisedPersonId)) {
            return Promise.resolve()
          }

          let authorisedPersonRepository = useCompanyFinancialStatementAuthorisedPersonStore()
          return authorisedPersonRepository.fetch(fs.authorisedPersonId ?? "").then((r) => {
            if (r) {
              fs.authorisedPerson = new CompanyFinancialStatementAuthorisedPerson(r)
            }
          })
        })

      if (promises.length > 0) {
        await Promise.all(promises)
      }
    } catch (e) {
      //
    } finally {
      //
    }
  }

  async fetchDirectors(): Promise<void> {
    if (!this.companyId.value || StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }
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
    if (!this.companyId.value || StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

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

  getSubmissionProps(financialPeriod: CompanyFinancialPeriod): PropsFinancialStatementSubmission {
    let msicCodes = this.company.value.msicCodeAssigns.flatMap((mca: MsicCodeAssign) => {
      return mca.msicCode
    })
    return new PropsFinancialStatementSubmission(
      financialPeriod,
      this.getFinancialStatement(financialPeriod),
      this.getFinancialStatementSetup(financialPeriod),
      this.getMydataDocument(financialPeriod),
      msicCodes,
      this.directors.value
    )
  }

  getStartDate(financialPeriod: CompanyFinancialPeriod): string {
    return this.time.formatDateOnlyFull(financialPeriod.startDate)
  }

  getEndDate(financialPeriod: CompanyFinancialPeriod): string {
    return this.time.formatDateOnlyFull(financialPeriod.endDate)
  }

  getTypeOfSubmission(financialPeriod: CompanyFinancialPeriod): string {
    if (this.language.isMalay()) {
      return financialPeriod.isSubmittingAudited ? "Beraudit" : "Tidak Beraudit"
    }

    return financialPeriod.isSubmittingAudited ? "Audited" : "Unaudited"
  }

  onEditFinancialPeriodClicked(financialPeriod: CompanyFinancialPeriod): void {
    this.selectedFinancialPeriodToEdit.value = new CompanyFinancialPeriod(financialPeriod)
  }

  getStatusOfSubmission(financialPeriod: CompanyFinancialPeriod): string {
    let financialStatement = this.getFinancialStatement(financialPeriod)
    if (StringUtil.isNullOrEmpty(financialStatement.id)) {
      return financialPeriod.financialStatementStatus ?? "Pending"
    }

    if (financialPeriod.financialStatementStatus === "pending") {
      return StringUtil.isNullOrEmpty(financialStatement.statementId) ? "Pending" : "Uploaded"
    }

    return financialPeriod.financialStatementStatus ?? "Pending"
  }

  getFinancialStatement(financialPeriod: CompanyFinancialPeriod): CompanyFinancialStatement {
    return new CompanyFinancialStatement(
      this.companyFinancialStatements.value.find((fs: any) => {
        return fs.financialPeriodId === financialPeriod.id
      }) ?? null
    )
  }

  getFinancialStatementSetup(financialPeriod: CompanyFinancialPeriod): CompanyFinancialStatementSetup | null {
    if (this.companyFinancialStatementSetups.value.length <= 0) {
      return null
    }

    let matched = this.companyFinancialStatementSetups.value.find((fs: any) => {
      if (StringUtil.isNullOrEmpty(fs.authorisedPersonId) || fs.authorisedPerson === null) {
        return false
      }

      return fs.authorisedPerson.financialPeriodId === financialPeriod.id
    })

    return matched ? new CompanyFinancialStatementSetup(matched) : null
  }

  getMydataDocument(financialPeriod: CompanyFinancialPeriod): MyDataDocument | null {
    let incorpDate = this.dayjs(this.company.value.incorporatedAt).startOf("day")
    let eighteenMonthsLater = this.dayjs(this.company.value.incorporatedAt).add(18, "months").startOf("day")

    return (
      this.lodgedFinancialStatements.find((mdd: MyDataDocument, index: number) => {
        let endDate = this.dayjs(mdd.documentDate).startOf("day")
        let startDate = this.dayjs(mdd.documentDate).subtract(1, "year").add(1, "day").startOf("day")

        if (index < this.lodgedFinancialStatements.length - 1) {
          let nextDocumentDate = this.lodgedFinancialStatements[index + 1].documentDate
          startDate = this.dayjs(nextDocumentDate).add(1, "day").startOf("day")
        } else {
          if (startDate.isBefore(eighteenMonthsLater) || startDate.isBefore(incorpDate)) {
            startDate = incorpDate
          }
        }

        return (
          this.dayjs(financialPeriod.startDate).startOf("day").isSame(startDate) &&
          this.dayjs(financialPeriod.endDate).startOf("day").isSame(endDate)
        )
      }) ?? null
    )
  }

  getLodgementPaymentStatus(financialPeriod: CompanyFinancialPeriod): string {
    let setup = this.getFinancialStatementSetup(financialPeriod)
    if (setup) {
      if (setup.status === "draft" || setup.status === "pending") {
        return this.language.isMalay() ? "Menunggu Bayaran" : "Awaiting Payment"
      }

      let status = setup.status ?? "Pending"
      if (!StringUtil.isNullOrEmpty(setup.paidAt)) {
        let time = useLocalTime()
        let paymentDate = time.formatDateTimeFull(setup.paidAt ?? "")

        return this.language.isMalay() ? `Dibayar pada ${paymentDate}` : `Paid on ${paymentDate}`
      }

      return this.language.isMalay() ? "Menunggu Bayaran" : "Awaiting Payment"
    }

    let financialStatement = this.getFinancialStatement(financialPeriod)
    if (StringUtil.isNullOrEmpty(financialStatement.id)) {
      return this.language.isMalay() ? "Menunggu Bayaran" : "Awaiting Payment"
    }

    if (!StringUtil.isNullOrEmpty(financialStatement.paidAt)) {
      let time = useLocalTime()
      let paymentDate = time.formatDateTimeFull(financialStatement.paidAt ?? "")

      return this.language.isMalay() ? `Dibayar pada ${paymentDate}` : `Paid on ${paymentDate}`
    }

    return this.language.isMalay() ? "Menunggu Bayaran" : "Awaiting Payment"
  }

  isPaid(financialPeriod: CompanyFinancialPeriod): boolean {
    let setup = this.getFinancialStatementSetup(financialPeriod)
    if (setup) {
      return !StringUtil.isNullOrEmpty(setup.paidAt)
    }

    let financialStatement = this.getFinancialStatement(financialPeriod)
    return !StringUtil.isNullOrEmpty(financialStatement.paidAt)
  }

  onFinancialPeriodClicked(financialPeriod: CompanyFinancialPeriod): void {
    if (this.isGeneratingUFS.value) {
      return
    }

    if (this.isShowingDetails(financialPeriod)) {
      this.selectedFinancialPeriodId.value = ""
    } else {
      this.selectedFinancialPeriodId.value = ""
      setTimeout(() => {
        this.selectedFinancialPeriodId.value = financialPeriod.id
      }, 700)
    }
  }

  async onGenerateUFSClicked(financialPeriod: CompanyFinancialPeriod): Promise<void> {
    if (this.isGeneratingUFS.value || !this.hasUploadedManagementAccount(financialPeriod)) {
      return
    }

    try {
      this.isGeneratingUFS.value = true

      await this.runOcr(financialPeriod)
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        console.error(e)
      }
      this.isGeneratingUFS.value = false
    }
  }

  onManagementAccountClicked(): void {
    this.isManagementAccountEnlarged.value = !this.isManagementAccountEnlarged.value
  }

  onMinimizeManagementAccount(): void {
    this.isManagementAccountEnlarged.value = false
  }

  onFinancialStatementClicked(): void {
    this.isFinancialStatementEnlarged.value = !this.isFinancialStatementEnlarged.value
  }

  onMinimizeFinancialStatement(): void {
    this.isFinancialStatementEnlarged.value = false
  }

  isShowingDetails(financialPeriod: CompanyFinancialPeriod): boolean {
    return this.selectedFinancialPeriodId.value === financialPeriod.id
  }

  hasUploadedDocuments(financialPeriod: CompanyFinancialPeriod): boolean {
    return (
      this.hasUploadedManagementAccount(financialPeriod) || this.getIsShowUploadedFinancialStatementUrl(financialPeriod)
    )
  }

  hasUploadedManagementAccount(financialPeriod: CompanyFinancialPeriod): boolean {
    let financialStatement = this.getFinancialStatement(financialPeriod)

    return !StringUtil.isNullOrEmpty(financialStatement.statementId)
  }

  getManagementAccountUrl(financialPeriod: CompanyFinancialPeriod): string {
    let financialStatement = this.getFinancialStatement(financialPeriod)

    return financialStatement.statementFile?.url ?? ""
  }

  getManagementAccount(financialPeriod: CompanyFinancialPeriod): UploadedFile {
    let financialStatement = this.getFinancialStatement(financialPeriod)

    return financialStatement.statementFile ?? new UploadedFile()
  }

  getIsGeneratingUFS(financialPeriod: CompanyFinancialPeriod): boolean {
    return this.isShowingDetails(financialPeriod) && this.isGeneratingUFS.value
  }

  getIsManagementAccountEnlarged(financialPeriod: CompanyFinancialPeriod): boolean {
    return this.isShowingDetails(financialPeriod) && this.isManagementAccountEnlarged.value
  }

  getIsFinancialStatementEnlarged(financialPeriod: CompanyFinancialPeriod): boolean {
    return this.isShowingDetails(financialPeriod) && this.isFinancialStatementEnlarged.value
  }

  getIsShowEditableUFS(financialPeriod: CompanyFinancialPeriod): boolean {
    return StringUtil.isNullOrEmpty(financialPeriod.financialStatementId) && !financialPeriod.isSubmittingAudited
  }

  getIsShowUploadedFinancialStatementUrl(financialPeriod: CompanyFinancialPeriod): boolean {
    return !StringUtil.isNullOrEmpty(financialPeriod.financialStatementId)
  }

  getFinancialStatementUrl(financialPeriod: CompanyFinancialPeriod): string {
    if (!this.getIsShowUploadedFinancialStatementUrl(financialPeriod)) {
      return ""
    }

    return financialPeriod.financialStatement?.url ?? ""
  }

  getIsShowFinancialStatementNotUploaded(financialPeriod: CompanyFinancialPeriod): boolean {
    return (
      StringUtil.isNullOrEmpty(financialPeriod.financialStatementId) && financialPeriod.isSubmittingAudited === true
    )
  }

  getIsShowGenerateUFSButton(financialPeriod: CompanyFinancialPeriod): boolean {
    return StringUtil.isNullOrEmpty(financialPeriod.financialStatementId) && !financialPeriod.isSubmittingAudited
  }

  async onPaymentOrderClicked(financialPeriod: CompanyFinancialPeriod): Promise<void> {
    this.isAskingForPayment.value = true
    this.selectedFinancialPeriodForPayment.value = new CompanyFinancialPeriod(financialPeriod)

    let financialStatement = this.getFinancialStatement(financialPeriod)
    if (StringUtil.isNullOrEmpty(financialStatement.id)) {
      financialStatement.companyId = this.companyId.value ?? ""
      financialStatement.financialPeriodId = financialPeriod.id
      await financialStatement.create(useCompanyFinancialStatementStore())
      this.companyFinancialStatements.value.push(financialStatement)
    }

    await nextTick()

    if (this.sendPaymentNoticeRef) {
      this.sendPaymentNoticeRef.show()
    }

    this.isAskingForPayment.value = false
  }

  isAskingForPaymentFor(financialPeriod: CompanyFinancialPeriod): boolean {
    return this.isAskingForPayment.value && this.selectedFinancialPeriodForPayment.value.id === financialPeriod.id
  }

  async runOcr(financialPeriod: CompanyFinancialPeriod): Promise<void> {
    if (!this.hasUploadedManagementAccount(financialPeriod)) {
      return
    }

    let dayjs = useDayjs()
    let endDate = dayjs(financialPeriod.endDate).format("YYYY-MM-DD")
    let startDate = dayjs(financialPeriod.startDate).format("YYYY-MM-DD")

    let managementAccount = this.getManagementAccount(financialPeriod)
    let fileUrl = managementAccount.url
    const response = await fetch(fileUrl)
    const blob = await response.blob()
    const file = new File([blob], managementAccount.name, {
      type: managementAccount.mimeType || blob.type || "application/octet-stream",
      lastModified: Date.now(),
    })
    this.ocr.value.documentCategory = DocumentTypes.CATEGORY_UNAUDITED
    this.ocr.value.financialYearEnd = endDate
    this.ocr.value.totalShares = 100 // we will allow them to change in the document itself
    this.isOcrRunning.value = true
    this.isOcrCompleted.value = false
    await this.ocr.value.processFile(file)
    await this.ocr.value.run()

    this.checkOcrStatus()
  }

  async checkOcrStatus(): Promise<void> {
    if (this.ocr.value.isProcessing) {
      setTimeout(() => {
        this.checkOcrStatus()
      }, 500)
      return
    }

    await this.postOcrCompleted()
    this.isOcrRunning.value = false
  }

  async postOcrCompleted(): Promise<void> {
    this.isOcrCompleted.value = true

    this.jobStatusResponses.value = this.ocr.value.geminiAi.jobStatuses.map((js: GeminiAiJobStatusResponse) => {
      return new GeminiAiJobStatusResponse(js)
    })

    if (this.jobStatusResponses.value.length <= 0) {
      return
    }

    let firstResponse = this.jobStatusResponses.value[0]
    const data = firstResponse.result
    const regex = /```([\s\S]*?)```/
    const matchedData = data.match(regex)

    if (!matchedData || !matchedData[0]) {
      return
    }

    let info = matchedData[1].trim()
    info = info.replace("json", "")

    let jsonObject = JSON.parse(info)

    let financialStatement = this.getFinancialStatement(this.selectedFinancialPeriod)

    financialStatement.isProfitable = jsonObject.is_profit_or_loss === "profit" ?? false
    financialStatement.exemptionType = jsonObject.type_of_exemption ?? []
    financialStatement.statementData = new FinancialStatementData(jsonObject)

    if (!StringUtil.isNullOrEmpty(financialStatement.id)) {
      await financialStatement.update(useCompanyFinancialStatementStore())
    }

    this.companyFinancialStatements.value.forEach((fs: any) => {
      if (fs.id === financialStatement.id) {
        fs = new CompanyFinancialStatement(financialStatement) // refresh data
      }
    })

    this.isGeneratingUFS.value = false
  }

  getExemptionTypeDetails(exemptionType: string): string {
    if (StringUtil.isEqual(exemptionType, "dormant")) {
      return "was dormant"
    }

    if (StringUtil.isEqual(exemptionType, "zero-revenue")) {
      return "generated no revenue."
    }

    return "generated revenue less than the threshold amount."
  }

  getIsShowUFS(financialPeriod: CompanyFinancialPeriod): boolean {
    if (!this.hasUploadedManagementAccount(financialPeriod)) {
      return false
    }

    let financialStatement = this.getFinancialStatement(financialPeriod)

    return financialStatement.statementData.notesToTheFinancialStatements.length > 0
  }

  getPropsForFinancialStatement(
    financialPeriod: CompanyFinancialPeriod
  ): PropsResolutionDocument<CompanyFinancialStatement> {
    let financialStatement = this.getFinancialStatement(financialPeriod)

    let props = new PropsResolutionDocument<CompanyFinancialStatement>(
      financialPeriod.companyId,
      financialStatement.id,
      financialStatement,
      false,
      "",
      false,
      false
    )

    props.financialYearEnd = financialPeriod.endDate

    return props
  }

  async onDownloadFinancialStatement(): Promise<void> {
    if (this.isDownloadingFs.value) {
      return
    }

    try {
      this.isDownloadingFs.value = true

      if (StringUtil.isNullOrEmpty(this.selectedFinancialPeriod.financialStatementId)) {
        if (this.ufsRef) {
          let pages = await this.ufsRef.getPdfElements()
          let filename = `Unaudited Financial Statement.pdf`

          await PdfPaperUtil.generatePdfFile(pages, 20, filename, PaperSize.A4, PaperOrientation.Portrait)
        }
      } else {
        let filename = this.selectedFinancialPeriod.financialStatement?.name ?? "Financial Statement.pdf"
        if (!StringUtil.contains(filename, ".pdf")) {
          filename = `${filename}.pdf`
        }
        let url = this.selectedFinancialPeriod.financialStatement?.url ?? ""
        let response = await fetch(url)
        if (response.ok) {
          let blob = await response.blob()
          const blobUrl = window.URL.createObjectURL(blob)
          const link = document.createElement("a")
          link.href = blobUrl
          link.setAttribute("download", filename)
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
          window.URL.revokeObjectURL(blobUrl)
        }
      }
    } catch (e) {
      console.error(e)
    } finally {
      this.isDownloadingFs.value = false
    }
  }

  async onDownloadManagementAccount(): Promise<void> {
    if (this.isDownloadingManagementAccount.value) {
      return
    }

    try {
      this.isDownloadingManagementAccount.value = true

      let managementAccount = this.getManagementAccount(this.selectedFinancialPeriod)

      let filename = managementAccount?.name ?? "Management Account.pdf"
      if (!StringUtil.contains(filename, ".pdf")) {
        filename = `${filename}.pdf`
      }
      let url = managementAccount?.url ?? ""
      let response = await fetch(url)
      if (response.ok) {
        let blob = await response.blob()
        const blobUrl = window.URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = blobUrl
        link.setAttribute("download", filename)
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(blobUrl)
      }
    } catch (e) {
      console.error(e)
    } finally {
      this.isDownloadingManagementAccount.value = false
    }
  }

  // Send reminders
  onSendReminderClicked(): void {
    if (!this.sendReminderRef) {
      return
    }

    this.sendReminderRef.show()
  }

  onSendEmailClicked(financialPeriod: CompanyFinancialPeriod): void {
    this.selectedFinancialPeriodForEmail.value = new CompanyFinancialPeriod(financialPeriod)

    if (!this.sendEmailRef) {
      return
    }

    this.sendEmailRef.show()
  }

  onApplyEotClicked(financialPeriod: CompanyFinancialPeriod): void {
    this.selectedFinancialPeriodForEot.value = new CompanyFinancialPeriod(financialPeriod)

    if (!this.applyEotRef) {
      return
    }

    this.applyEotRef.show()
  }

  onCompanyFinancialPeriodUpdated(
    companyFinancialPeriod: CompanyFinancialPeriod,
    updatedFinancialPeriod: CompanyFinancialPeriod
  ): void {
    const index = this.companyFinancialPeriods.value.findIndex((fp: CompanyFinancialPeriod) => {
      // Match by ID first if it exists, otherwise fall back to date range (for unsaved "past" periods)
      if (fp.id && companyFinancialPeriod.id) {
        return fp.id === companyFinancialPeriod.id
      }

      return fp.startDate === companyFinancialPeriod.startDate && fp.endDate === companyFinancialPeriod.endDate
    })

    if (index !== -1) {
      // Replace with a new instance at the found index to guarantee Vue reactivity
      this.companyFinancialPeriods.value[index] = new CompanyFinancialPeriod(updatedFinancialPeriod)
    }
  }

  get selectedFinancialPeriod(): CompanyFinancialPeriod {
    return new CompanyFinancialPeriod(
      this.companyFinancialPeriods.value.find((fp: CompanyFinancialPeriod) => {
        return fp.id === this.selectedFinancialPeriodId.value
      })
    )
  }

  get filter(): Filter {
    let filter = new Filter()
    filter.orderBy = "end_date"
    filter.sortOrder = "asc"
    filter.take = 10
    filter.page = this.currentPage.value
    filter.companyId = this.companyId.value
    filter.searchText = this.searchText.value
    filter.startDate = this.startDate.value ? this.time.formatDateOnlySystem(this.startDate.value) : null
    filter.endDate = this.endDate.value ? this.time.formatDateOnlySystem(this.endDate.value) : null

    // if (this.isShowWithStatementOnly) {
    //   filter.statuses = ["uploaded", "lodged", "generated"]
    // }

    // if (this.isShowPendingOnly) {
    //   filter.statuses = ["pending"]
    // }

    return filter
  }

  get loaderLabel(): string {
    return this.language.isMalay() ? "Sedang Memaut" : "Retrieving the"
  }

  get loaderSublabel(): string {
    return this.language.isMalay() ? "Serahan" : "Submissions"
  }

  get actionTrayElementForManagementAccount(): ActionTrayElement[] {
    return [
      new ActionTrayElement("download", this.onDownloadManagementAccount.bind(this), {
        label: new ActionTrayLabel("Download", "Muat Turun"),
        isDisabled: this.isDownloadingManagementAccount.value,
        iconClass: this.isDownloadingManagementAccount.value ? "fa-solid fa-spin fa-spinner" : "",
        isIconStart: this.isDownloadingManagementAccount.value,
      }),
    ]
  }

  get actionTrayElementForFS(): ActionTrayElement[] {
    return [
      new ActionTrayElement("download", this.onDownloadFinancialStatement.bind(this), {
        label: new ActionTrayLabel("Download", "Muat Turun"),
        isDisabled: this.isDownloadingFs.value,
        iconClass: this.isDownloadingFs.value ? "fa-solid fa-spin fa-spinner" : "",
        isIconStart: this.isDownloadingFs.value,
      }),
    ]
  }

  get noRecordFinancialStatementLabel(): string {
    return this.language.isMalay()
      ? "Sdn Bhd ini masih belum memuat naik penyata kewangan."
      : "This Sdn Bhd has not uploaded any financial statement."
  }

  get noRecordFinancialStatementSublabel(): string {
    return this.language.isMalay()
      ? "Ia akan dipaparkan di sini jika ada."
      : "It will be displayed here when it is available."
  }

  get noRecordLabel(): string {
    return this.language.isMalay()
      ? "Tiada Rekod Tarikh Akhir Tahun Kewangan bagi Sdn Bhd ini."
      : "This Sdn Bhd has no record of Financial Year End."
  }

  get noRecordSublabel(): string {
    return this.language.isMalay() ? "Sila kemaskini maklumat ini." : "Please confirm set or update the FYE."
  }

  get noRecordPendingDocumentsLabel(): string {
    return this.language.isMalay()
      ? "Sdn Bhd ini belum memuat naik akaun pengurusan dan/atau penyata kewangan."
      : "This Sdn Bhd has not uploaded the management account and/or financial statements."
  }

  get noRecordPendingDocumentsSublabel(): string {
    return this.language.isMalay()
      ? "Ia akan dipaparkan di sini jika ada."
      : "It will be displayed here when it is available."
  }

  get sendPaymentNoticeProps(): PropsSendPaymentNotice {
    let financialStatementSetup = this.getFinancialStatementSetup(this.selectedFinancialPeriodForPayment.value)
    if (financialStatementSetup !== null) {
      let props = new PropsSendPaymentNotice(
        "Company",
        this.companyId.value ?? "",
        this.company.value.getFullName(),
        "company_financial_statement_setup",
        financialStatementSetup.id,
        this.company.value.billingInfo(),
        this.company.value.deliveryInfo()
      )

      if (StringUtil.isNullOrEmpty(this.company.value.billingInfo().addressLine1)) {
        props.billingInfo.addressLine1 = "-"
        props.billingInfo.addressPostcode = "-"
        props.billingInfo.addressState = "-"
        props.billingInfo.addressCountry = "-"
      }

      if (StringUtil.isNullOrEmpty(this.company.value.deliveryInfo().addressLine1)) {
        props.deliveryInfo.addressLine1 = "-"
        props.deliveryInfo.addressPostcode = "-"
        props.deliveryInfo.addressState = "-"
        props.deliveryInfo.addressCountry = "-"
      }

      props.emailRecipients = this.directorEmails.value

      props.servicePricingFilter = "financial statement"

      return props
    }

    let financialStatement = this.getFinancialStatement(this.selectedFinancialPeriodForPayment.value)
    let props = new PropsSendPaymentNotice(
      "Company",
      this.companyId.value ?? "",
      this.company.value.getFullName(),
      "company_financial_statement",
      financialStatement.id,
      this.company.value.billingInfo(),
      this.company.value.deliveryInfo()
    )

    if (StringUtil.isNullOrEmpty(this.company.value.billingInfo().addressLine1)) {
      props.billingInfo.addressLine1 = "-"
      props.billingInfo.addressPostcode = "-"
      props.billingInfo.addressState = "-"
      props.billingInfo.addressCountry = "-"
    }

    if (StringUtil.isNullOrEmpty(this.company.value.deliveryInfo().addressLine1)) {
      props.deliveryInfo.addressLine1 = "-"
      props.deliveryInfo.addressPostcode = "-"
      props.deliveryInfo.addressState = "-"
      props.deliveryInfo.addressCountry = "-"
    }

    props.servicePricingFilter = "financial statement"
    props.emailRecipients = this.directorEmails.value

    return props
  }

  get sendReminderProps(): PropsSendReminder {
    let props = new PropsSendReminder("company", this.companyId.value ?? "", "email")

    props.directorEmails = this.directors.value.map((d: Director) => {
      return StringUtil.isNullOrEmpty(d.email) ? (d.user?.email ?? "") : d.email
    })

    props.shareholderEmails = this.shareholders.value.map((s: Shareholder) => {
      return StringUtil.isNullOrEmpty(s.email) ? (s.user?.email ?? "") : s.email
    })

    return props
  }

  get sendEmailProps(): PropsSendEmail {
    let directorEmails = this.directors.value.map((d: Director) => {
      return StringUtil.isNullOrEmpty(d.email) ? (d.user?.email ?? "") : d.email
    })

    let recipients = directorEmails
    let subject = `[NOTICE] - Financial Statement is Lodged for ${this.company.value.getFullName()}`
    let contentParts = [
      `<p>Dear Director${this.directors.value.length > 1 ? "s" : ""},</p>`,
      `<p>The Financial Statements of <b>${this.company.value.getFullName()}</b> for the Financial Year Ended ${this.time.formatDateOnlyFull(this.selectedFinancialPeriodForEmail.value.endDate)} is lodged with the Companies Commission of Malaysia (SSM).</p>`,
      `<p><b>Access to Financial Statements</b></p><p>Both the Financial Statements and the corresponding XBRL lodged format in SSM’s MBRS are now available for viewing and downloading under <a href="https://cosec.icompany.my/sdnbhd/${this.companyId.value}/documents"><b>Company Documents</b><a> in iCompany Systems.</p>`,
      `<p>You may also purchase the latest <b>SSM Corporate Profile</b> through iCompany Systems, should you require an updated corporate record.</p>`,
      `<p>No further action is required from you in respect of this FYE lodgement of Financial Statements.</p>`,
      `<p style="font-size:11px;"><b>Important Reminder:</b></p>`,
      `<p style="font-size:11px;"><b>1. Tax Compliance</b></p><p style="font-size:11px;">Please be reminded that the lodgement of Financial Statements with SSM does not constitute the submission of your Company’s Income Tax Return to HASiL (LHDN).<br>The Directors remain responsible for ensuring that the Company’s tax obligations are duly complied with.</p>`,
      `<p style="font-size:11px;">Should you wish to appoint a Tax Agent, please liaise directly with your preferred Tax Agent to confirm the terms of engagement.</p><p style="font-size:11px;">Upon confirmation, you may proceed with the Appointment of Tax Agent application in iCompany Systems to formalise the appointment by way of a Directors’ Resolution.</p>`,
    ]

    if (this.taxInformation && !StringUtil.isNullOrEmpty(this.taxInformation.incomeTaxNo)) {
      contentParts.push(
        `<p style="font-size:11px;"><b>2. Tax Identification Number (TIN)</b><br>For your convenience, your Company’s TIN is as follows:<br><b>TIN Number:</b> ${this.incomeTaxNumber}</p>`
      )
      contentParts.push(
        `<p style="font-size:11px;">You may also retrieve this information at any time in <b>TIN Number</b>.</p>`
      )
    }

    let content = contentParts.join("<p></p>")

    let props = new PropsSendEmail(recipients, subject, content)

    props.directorEmails = directorEmails

    props.shareholderEmails = this.shareholders.value.map((s: Shareholder) => {
      return StringUtil.isNullOrEmpty(s.email) ? (s.user?.email ?? "") : s.email
    })

    return props
  }

  get companySetting(): CompanySetting {
    if (!this.company.value.companySetting) {
      return new CompanySetting()
    }

    return this.company.value.companySetting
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

  get lodgedFinancialStatements(): MyDataDocument[] {
    let documents = this.documentsAndForms.value.myDataDocuments.documents.filter((mdd: MyDataDocument) => {
      return (
        StringUtil.contains(mdd.formDescription, "financial statement") ||
        StringUtil.contains(mdd.formType, "557") ||
        StringUtil.contains(mdd.formDescription, "annual report") ||
        StringUtil.contains(mdd.formType, "fs-mpers")
      )
    })

    return documents.sort((a: MyDataDocument, b: MyDataDocument) => {
      const valueA = this.dayjs(a.documentDate)
      const valueB = this.dayjs(b.documentDate)

      if (valueA.isBefore(valueB)) {
        return 1
      }

      if (valueB.isBefore(valueA)) {
        return -1
      }

      return 0
    })
  }

  get currentOngoingFinancialPeriods(): CompanyFinancialPeriod[] {
    let oneYearAgo = this.dayjs().subtract(1, "year").startOf("day")

    return this.companyFinancialPeriods.value.filter((fp: CompanyFinancialPeriod) => {
      return (
        (this.dayjs(fp.endDate).startOf("day").isAfter(oneYearAgo) ||
          this.dayjs(fp.endDate).startOf("day").isSame(oneYearAgo)) &&
        fp.status !== "lodged"
      )
    })
  }

  get pastFinancialPeriods(): CompanyFinancialPeriod[] {
    let oneYearAgo = this.dayjs().subtract(1, "year").startOf("day")

    return this.companyFinancialPeriods.value.filter((fp: CompanyFinancialPeriod) => {
      return this.dayjs(fp.endDate).startOf("day").isBefore(oneYearAgo) || fp.status === "lodged"
    })
  }

  get hasPastFinancialPeriods(): boolean {
    return this.pastFinancialPeriods.length > 0
  }

  get applyExtensionOfTimeProps(): PropsApplyExtensionOfTime {
    return new PropsApplyExtensionOfTime(
      this.selectedFinancialPeriodForEot.value.id,
      this.selectedFinancialPeriodForEot.value.startDate,
      this.selectedFinancialPeriodForEot.value.endDate,
      this.company.value
    )
  }
}
