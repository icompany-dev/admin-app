import { PaperOrientation, PaperSize } from "~/scripts/constants/Paper"
import { CompanyFinancialPeriod } from "~/scripts/models/CompanyFinancialPeriod"
import { CompanyFinancialStatement, FinancialStatementData } from "~/scripts/models/CompanyFinancialStatement"
import { CompanyFinancialStatementSetup } from "~/scripts/models/CompanyFinancialStatementSetup"
import type { PropsFinancialStatementSubmission } from "~/scripts/props/PropsFinancialStatementSubmission"
import { ActionTrayElement, ActionTrayLabel } from "~/scripts/types/action-trays/ActionTrayElement"
import { PdfPaperUtil } from "~/scripts/utils/PdfPaper"
import { StringUtil } from "~/scripts/utils/String"
import { File as UploadedFile } from "~/scripts/models/File"
import { Error } from "~/scripts/library/Error"
import { Ocr } from "~/scripts/library/Ocr"
import { GeminiAiJobStatusResponse } from "~/scripts/models/GeminiAiJobStatusResponse"
import { DocumentTypes } from "~/scripts/constants/DocumentTypes"
import { PropsResolutionDocument } from "~/scripts/props/PropsResolutionDocument"
import { Toast } from "~/scripts/library/Toast"
import { MyDataDocument } from "~/scripts/models/MyDataDocuments"
import { PropsManagementAccountDocument } from "~/scripts/props/PropsManagementAccountDocument"
import { PropsUploadDocument } from "~/scripts/props/PropsUploadDocument"
import { CompanyAuditExtensionOfTime } from "~/scripts/models/CompanyAuditExtensionOfTime"
import { StatusConstants } from "~/scripts/constants/Status"
import { PropsGenerateXBRLForFS } from "~/scripts/props/PropsGenerateXBRLForFS"
import { MsicCode } from "~/scripts/models/MsicCode"
import { Director } from "~/scripts/models/Director"

export class SubmissionController {
  companyFinancialPeriod: Ref<CompanyFinancialPeriod> = ref<CompanyFinancialPeriod>(new CompanyFinancialPeriod())
  companyFinancialStatement = ref<CompanyFinancialStatement>(new CompanyFinancialStatement())
  companyFinancialStatementSetup = ref<CompanyFinancialStatementSetup | null>(null)
  mydataDocument: Ref<MyDataDocument | null> = ref<MyDataDocument | null>(null)
  msicCodes: Ref<MsicCode[]> = ref<MsicCode[]>([])
  directors: Ref<Director[]> = ref<Director[]>([])

  isShowingDetails: Ref<boolean> = ref<boolean>(false)
  isGeneratingUFS: Ref<boolean> = ref<boolean>(false)
  isEditing: Ref<boolean> = ref<boolean>(false)

  isManagementAccountEnlarged: Ref<boolean> = ref<boolean>(false)
  isDownloadingManagementAccount: Ref<boolean> = ref<boolean>(false)

  isFinancialStatementEnlarged: Ref<boolean> = ref<boolean>(false)
  isDownloadingFs: Ref<boolean> = ref<boolean>(false)

  isUploadManagementAccount: Ref<boolean> = ref<boolean>(false)
  selectedFileToUpload: Ref<File | null> = ref<File | null>(null)

  isPrepareManagementAccount: Ref<boolean> = ref<boolean>(false)
  isGeneratingManagmentAccount: Ref<boolean> = ref<boolean>(false)
  isUploadingManagementAccount: Ref<boolean> = ref<boolean>(false)
  isDownloadingPreparedManagementAccount: Ref<boolean> = ref<boolean>(false)

  isUploadingXBRLFile: Ref<boolean> = ref<boolean>(false)
  isRemovingXBRLFile: Ref<boolean> = ref<boolean>(false)
  isDownloadingXBRLFile: Ref<boolean> = ref<boolean>(false)

  isUploadingFinancialStatement: Ref<boolean> = ref<boolean>(false)
  isUpdatingStatus: Ref<boolean> = ref<boolean>(false)

  ocr = ref<Ocr>(new Ocr())
  isOcrRunning: Ref<boolean> = ref<boolean>(false)
  isOcrCompleted: Ref<boolean> = ref<boolean>(false)
  jobStatusResponses: Ref<GeminiAiJobStatusResponse[]> = ref<GeminiAiJobStatusResponse[]>([])

  ongoingEot = ref<CompanyAuditExtensionOfTime>(new CompanyAuditExtensionOfTime())

  ufsRef: any | null = null
  managementAccountRef: any | null = null
  fileInputRef: any | null = null
  xbrlFileInputRef: any | null = null
  uploadDocumentRef: any | null = null
  generateXbrlForFsRef: any | null = null

  emitEvents: any | null = null

  isShowEmailOptions: Ref<boolean> = ref<boolean>(false)
  isShowStatusOptions: Ref<boolean> = ref<boolean>(false)
  isShowDocumentUploadOptions: Ref<boolean> = ref<boolean>(false)

  time = useLocalTime()
  language = useLanguage()

  constructor(props: PropsFinancialStatementSubmission, emitEvents: any) {
    this.emitEvents = emitEvents

    this.setDataFromProps(props)
  }

  setDataFromProps(props: PropsFinancialStatementSubmission): void {
    let originalId = this.companyFinancialPeriod.value.id
    this.companyFinancialPeriod.value = new CompanyFinancialPeriod(props.companyFinancialPeriod)
    this.companyFinancialStatement.value = new CompanyFinancialStatement(props.companyFinancialStatement)
    this.companyFinancialStatementSetup.value = props.companyFinancialStatementSetup
      ? new CompanyFinancialStatementSetup(props.companyFinancialStatementSetup)
      : null
    this.mydataDocument.value = props.mydataDocument
    this.msicCodes.value = props.msicCodes
    this.directors.value = props.directors

    if (originalId !== this.companyFinancialPeriod.value.id) {
      this.fetchOngoingEOT()
    }
  }

  setUfsRef(ufsRef: any): void {
    this.ufsRef = ufsRef
  }

  setFileInputRef(fileInputRef: any): void {
    this.fileInputRef = fileInputRef
  }

  setXbrlFileInputRef(xbrlFileInputRef: any): void {
    this.xbrlFileInputRef = xbrlFileInputRef
  }

  setManagementAccountRef(managementAccountRef: any): void {
    this.managementAccountRef = managementAccountRef
  }

  setUploadDocumentRef(uploadDocumentRef: any): void {
    this.uploadDocumentRef = uploadDocumentRef
  }

  setGenerateXbrlForFsRef(generateXbrlForFsRef: any): void {
    this.generateXbrlForFsRef = generateXbrlForFsRef
  }

  hideDetails(): void {
    this.isShowingDetails.value = false
  }

  async fetchOngoingEOT(): Promise<void> {
    this.ongoingEot.value = new CompanyAuditExtensionOfTime()
    if (StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.id)) {
      return
    }

    try {
      let repository = useCompanyAuditExtensionOfTimeStore()
      let response = await repository.fetchByFinancialPeriodId(this.companyFinancialPeriod.value.id)

      if (response) {
        this.ongoingEot.value = new CompanyAuditExtensionOfTime(response)
      }
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForFetch()
        error.handle()
      }
    }
  }

  async onSubmissionTypeChanged(value: boolean): Promise<void> {
    try {
      if (!StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.id)) {
        this.companyFinancialPeriod.value.isSubmittingAudited = value

        let repository = useCompanyFinancialPeriodStore()
        let data = {
          is_submitting_audited: value,
        }

        await repository.update(this.companyFinancialPeriod.value.id, data)
      }

      let toastTitle = this.language.isMalay()
        ? "Jenis serahan telah dikemaskini."
        : "The type of submission is updated."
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
    }
  }

  onFinancialPeriodClicked(): void {
    if (this.isGeneratingUFS.value) {
      return
    }

    if (!this.isShowingDetails.value) {
      setTimeout(() => {
        this.isShowingDetails.value = true
        this.emitEvents("show")
      }, 500)
    } else {
      this.isShowingDetails.value = false
      this.isManagementAccountEnlarged.value = false
      this.emitEvents("hide")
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

  async onDownloadFinancialStatement(): Promise<void> {
    if (this.isDownloadingFs.value) {
      return
    }

    try {
      this.isDownloadingFs.value = true

      if (StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.financialStatementId)) {
        if (this.ufsRef) {
          let pages = await this.ufsRef.getPdfElements()
          let filename = `Unaudited Financial Statement.pdf`

          await PdfPaperUtil.generatePdfFile(pages, 20, filename, PaperSize.A4, PaperOrientation.Portrait)
        }
      } else {
        let filename = this.companyFinancialPeriod.value.financialStatement?.name ?? "Financial Statement.pdf"
        if (!StringUtil.contains(filename, ".pdf")) {
          filename = `${filename}.pdf`
        }
        let url = this.companyFinancialPeriod.value.financialStatement?.url ?? ""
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

      let managementAccount = this.managementAccount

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

  async onGenerateUFSClicked(): Promise<void> {
    if (this.isGeneratingUFS.value || !this.hasUploadedManagementAccount) {
      return
    }

    try {
      this.isGeneratingUFS.value = true

      await this.runOcr()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        console.error(e)
      }
      this.isGeneratingUFS.value = false
    }
  }

  async runOcr(): Promise<void> {
    if (!this.hasUploadedManagementAccount) {
      return
    }

    let dayjs = useDayjs()
    let endDate = dayjs(this.companyFinancialPeriod.value.endDate).format("YYYY-MM-DD")
    let startDate = dayjs(this.companyFinancialPeriod.value.startDate).format("YYYY-MM-DD")

    let managementAccount = this.managementAccount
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

    let financialStatement = this.companyFinancialStatement.value

    financialStatement.isProfitable = jsonObject.is_profit_or_loss === "profit" ?? false
    financialStatement.exemptionType = jsonObject.type_of_exemption ?? []
    financialStatement.statementData = new FinancialStatementData(jsonObject)

    if (!StringUtil.isNullOrEmpty(financialStatement.id)) {
      await financialStatement.update(useCompanyFinancialStatementStore())
    }

    this.companyFinancialStatement.value = new CompanyFinancialStatement(financialStatement)

    this.isGeneratingUFS.value = false
  }

  onPrepareManagementAccountClicked(): void {
    this.isPrepareManagementAccount.value = true
  }

  onHidePrepareManagementAccountClicked(): void {
    this.isPrepareManagementAccount.value = false
  }

  async onGenerateManagementAccountClicked(): Promise<void> {
    if (!this.managementAccountRef || this.isGeneratingManagmentAccount.value) {
      return
    }

    this.isGeneratingManagmentAccount.value = true
    try {
      if (StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.id)) {
        await this.companyFinancialPeriod.value.create(useCompanyFinancialPeriodStore())
      }

      let pages = await this.managementAccountRef.getPdfPages()
      let filename = `Management Account FYE ${this.companyFinancialPeriod.value.endDate}.pdf`
      let blob = await PdfPaperUtil.getPdfBlob(pages, 20, filename, PaperSize.A4, PaperOrientation.Portrait)

      let file = new File([blob], filename, { type: "application/pdf" })
      let uploadedFile = new UploadedFile()
      uploadedFile.name = filename

      let promises = [uploadedFile.uploadFile(file, useFileStore())]

      if (StringUtil.isNullOrEmpty(this.companyFinancialStatement.value.id)) {
        this.companyFinancialStatement.value.companyId = this.companyId
        this.companyFinancialStatement.value.financialPeriodId = this.companyFinancialPeriod.value.id
        promises.push(this.companyFinancialStatement.value.create(useCompanyFinancialStatementStore()))
      }

      await Promise.all(promises)

      this.companyFinancialStatement.value.statementId = uploadedFile.id
      await this.companyFinancialStatement.value.update(useCompanyFinancialStatementStore())
      this.companyFinancialStatement.value.statementFile = new UploadedFile(uploadedFile)

      this.isPrepareManagementAccount.value = false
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
      this.isGeneratingManagmentAccount.value = false
    }
  }

  async onDownloadPreparedManagementAccountClicked(): Promise<void> {
    if (this.isDownloadingManagementAccount.value || !this.managementAccountRef) {
      return
    }

    this.isDownloadingManagementAccount.value = true
    try {
      await this.managementAccountRef.onDownloadClicked()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForDocumentDownload()
        error.handle()
      }
    } finally {
      this.isDownloadingManagementAccount.value = false
    }
  }

  onUploadManagementAccountClicked(): void {
    if (!this.fileInputRef) {
      return
    }

    this.fileInputRef.click()
  }

  async onUploadManagementAccount(event: Event): Promise<void> {
    const eventFileInput = event.target as HTMLInputElement
    if (!eventFileInput.files || eventFileInput.files.length <= 0) {
      this.isUploadManagementAccount.value = false
      return
    }

    this.isUploadManagementAccount.value = true

    try {
      let files = Array.from(eventFileInput.files)
      if (files.length <= 0) {
        this.isUploadManagementAccount.value = false
        return
      }

      let file = files[0]

      let uploadedFile = new UploadedFile()
      uploadedFile.name = file.name

      let promises = [uploadedFile.uploadFile(file, useFileStore())]

      if (StringUtil.isNullOrEmpty(this.companyFinancialStatement.value.id)) {
        this.companyFinancialStatement.value.companyId = this.companyId
        this.companyFinancialStatement.value.financialPeriodId = this.companyFinancialPeriod.value.id
        promises.push(this.companyFinancialStatement.value.create(useCompanyFinancialStatementStore()))
      }

      await Promise.all(promises)

      this.companyFinancialStatement.value.statementId = uploadedFile.id
      await this.companyFinancialStatement.value.update(useCompanyFinancialStatementStore())
      this.companyFinancialStatement.value.statementFile = new UploadedFile(uploadedFile)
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
      this.isUploadManagementAccount.value = false
    }
  }

  onUploadFinancialStatement(): void {
    this.hideAllOptions()

    if (!this.uploadDocumentRef || this.isUploadingFinancialStatement.value) {
      return
    }

    this.uploadDocumentRef.show()
    this.isUploadingFinancialStatement.value
  }

  async onUploadedFinancialStatement(uploadedFiles: UploadedFile[]): Promise<void> {
    try {
      if (uploadedFiles.length <= 0) {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForFailedUpload()
        throw error
      }
      this.companyFinancialPeriod.value.financialStatement = uploadedFiles[0]
      this.companyFinancialPeriod.value.financialStatementId = uploadedFiles[0].id
      if (!StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.id)) {
        await this.companyFinancialPeriod.value.update(useCompanyFinancialPeriodStore())
      } else {
        await this.companyFinancialPeriod.value.create(useCompanyFinancialPeriodStore())
      }

      let toastTitle = this.language.isMalay()
        ? "Penyata Kewangan telah dimuat naik."
        : "Financial Statement for the year is uploaded."
      let toastMessage = this.language.isMalay()
        ? "Dokumen ini boleh didapati di Dokumen Syarikat."
        : "The Document is also available in the Company Documents."
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForFailedUpload()
        error.handle()
      }
    } finally {
      this.isUploadingFinancialStatement.value = false
    }
  }

  onUploadXBRLFile(): void {
    this.hideAllOptions()

    if (!this.xbrlFileInputRef) {
      return
    }

    this.xbrlFileInputRef.click()
  }

  async onUploadedXBRLFile(event: Event): Promise<void> {
    this.hideAllOptions()
    const eventFileInput = event.target as HTMLInputElement
    if (!eventFileInput.files || eventFileInput.files.length <= 0) {
      this.isUploadingXBRLFile.value = false
      return
    }

    this.isUploadingXBRLFile.value = true

    try {
      let files = Array.from(eventFileInput.files)
      if (files.length <= 0) {
        this.isUploadingXBRLFile.value = false
        return
      }

      let file = files[0]

      let uploadedFile = new UploadedFile()
      uploadedFile.name = file.name

      let promises = [uploadedFile.uploadFile(file, useFileStore())]

      if (StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.id)) {
        promises.push(this.companyFinancialPeriod.value.create(useCompanyFinancialPeriodStore()))
      }

      await Promise.all(promises)

      this.companyFinancialPeriod.value.xbrlFinancialStatementId = uploadedFile.id
      await this.companyFinancialPeriod.value.update(useCompanyFinancialPeriodStore())
      this.companyFinancialPeriod.value.xbrlFinancialStatement = new UploadedFile(uploadedFile)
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
      this.isUploadingXBRLFile.value = false
    }
  }

  async onDownloadXBRLPackage(): Promise<void> {
    if (this.isDownloadingXBRLFile.value || StringUtil.isNullOrEmpty(this.xbrlPackageUrl)) {
      return
    }

    this.isDownloadingXBRLFile.value = true
    try {
      let response = await fetch(this.xbrlPackageUrl)
      if (!response.ok) {
        throw response.status
      }

      let blob = await response.blob()
      const blobUrl = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = blobUrl
      link.setAttribute("download", this.xbrlPackageName)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(blobUrl)
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForDocumentDownload()
        error.handle()
      }
    } finally {
      this.isDownloadingXBRLFile.value = false
    }
  }

  async onRemoveXBRLPackage(): Promise<void> {
    if (this.isRemovingXBRLFile.value || !this.hasUploadedXBRLPackage) {
      return
    }

    this.isRemovingXBRLFile.value = true

    try {
      this.companyFinancialPeriod.value.xbrlFinancialStatement = null
      this.companyFinancialPeriod.value.xbrlFinancialStatementId = null

      await this.companyFinancialPeriod.value.update(useCompanyFinancialPeriodStore())

      let toastTitle = this.language.isMalay() ? "Pakej XBRL telah dibuang." : "The XBRL package is removed."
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
      this.isRemovingXBRLFile.value = false
    }
  }

  async updateStatus(status: string): Promise<void> {
    this.hideAllOptions()
    if (this.isUpdatingStatus.value) {
      return
    }

    this.isUpdatingStatus.value = true
    try {
      if (status === "lodged") {
        this.companyFinancialPeriod.value.financialStatementStatus = status
      }
      if (StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.id)) {
        await this.companyFinancialPeriod.value.create(useCompanyFinancialPeriodStore())
      } else {
        await this.companyFinancialPeriod.value.update(useCompanyFinancialPeriodStore())
      }

      this.emitEvents("updated", this.companyFinancialPeriod.value)

      let toastTitle = this.language.isMalay()
        ? `Status telah dikemaskini.`
        : `The Status is updated to ${StringUtil.capitalize(status)}.`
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
      this.isUpdatingStatus.value = false
    }
  }

  onEmailOptionsClicked(): void {
    this.isShowEmailOptions.value = !this.isShowEmailOptions.value
    this.isShowStatusOptions.value = false
    this.isShowDocumentUploadOptions.value = false
  }

  onStatusOptionsClicked(): void {
    this.isShowEmailOptions.value = false
    this.isShowStatusOptions.value = !this.isShowStatusOptions.value
    this.isShowDocumentUploadOptions.value = false
  }

  onDocumentUploadOptionsClicked(): void {
    this.isShowEmailOptions.value = false
    this.isShowStatusOptions.value = false
    this.isShowDocumentUploadOptions.value = !this.isShowDocumentUploadOptions.value
  }

  onSendReminderClicked(): void {
    this.emitEvents("sendReminder")
    this.hideAllOptions()
  }

  onNotifyLodgedClicked(): void {
    this.emitEvents("notifyLodged")
    this.hideAllOptions()
  }

  onApplyEOTClicked(): void {
    this.emitEvents("applyEot")
    this.hideAllOptions()
  }

  onGenerateXBRLClicked(): void {
    if (!this.generateXbrlForFsRef) {
      return
    }

    this.generateXbrlForFsRef.show()
  }

  hideAllOptions(): void {
    this.isShowEmailOptions.value = false
    this.isShowStatusOptions.value = false
    this.isShowDocumentUploadOptions.value = false
  }

  handleMouseClick(event: MouseEvent | TouchEvent): void {
    if (!event || !event.target) {
      return
    }

    const path = event.composedPath()

    const clickedInsidePaper = path.some((el) => {
      return el instanceof HTMLElement && el.classList.contains("btn")
    })

    if (clickedInsidePaper) {
      return
    }

    this.hideAllOptions()
  }

  async onFsXBRLDataMapped(mappedData: any): Promise<void> {
    this.companyFinancialPeriod.value.xbrlAiResponse = mappedData
    if (StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.id)) {
      await this.companyFinancialPeriod.value.create(useCompanyFinancialPeriodStore())
    } else {
      await this.companyFinancialPeriod.value.update(useCompanyFinancialPeriodStore())
    }
  }

  get startDate(): string {
    return this.time.formatDateOnlyFull(this.companyFinancialPeriod.value.startDate)
  }

  get endDate(): string {
    return this.time.formatDateOnlyFull(this.companyFinancialPeriod.value.endDate)
  }

  get typeOfSubmission(): string {
    if (this.language.isMalay()) {
      return this.companyFinancialPeriod.value.isSubmittingAudited ? "Beraudit" : "Tidak Beraudit"
    }

    return this.companyFinancialPeriod.value.isSubmittingAudited ? "Audited" : "Unaudited"
  }

  get isLodgedWithSSM(): boolean {
    return (
      this.mydataDocument.value !== null ||
      (!StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.financialStatementStatus) &&
        this.companyFinancialPeriod.value.financialStatementStatus === "lodged")
    )
  }

  get statusOfSubmission(): string {
    if (this.mydataDocument.value !== null) {
      return `Lodged with SSM`
    }

    if (StringUtil.isNullOrEmpty(this.companyFinancialStatement.value.id)) {
      return !StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.financialStatementStatus)
        ? StringUtil.capitalize(this.companyFinancialPeriod.value.financialStatementStatus ?? "")
        : "Pending"
    }

    if (this.companyFinancialPeriod.value.financialStatementStatus === "pending") {
      return StringUtil.isNullOrEmpty(this.companyFinancialStatement.value.statementId)
        ? "Pending"
        : "Uploaded Financial Statement"
    }

    if (!StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.financialStatementStatus)) {
      if (this.companyFinancialPeriod.value.financialStatementStatus === "lodged") {
        return "Lodged with SSM"
      }

      return StringUtil.capitalize(this.companyFinancialPeriod.value.financialStatementStatus ?? "")
    }

    return "Pending"
  }

  get lodgementPaymentStatus(): string {
    if (StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.id)) {
      if (this.mydataDocument.value !== null) {
        return `Payment status is unclear`
      }
    }

    let setup = this.companyFinancialStatementSetup.value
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

    let financialStatement = this.companyFinancialStatement.value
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

  get isPaid(): boolean {
    let setup = this.companyFinancialStatementSetup.value
    if (setup) {
      return !StringUtil.isNullOrEmpty(setup.paidAt)
    }

    let financialStatement = this.companyFinancialStatement.value
    return !StringUtil.isNullOrEmpty(financialStatement.paidAt)
  }

  get hasUploadedDocuments(): boolean {
    return this.hasUploadedManagementAccount || this.isShowUploadedFinancialStatementUrl
  }

  get hasUploadedManagementAccount(): boolean {
    return !StringUtil.isNullOrEmpty(this.companyFinancialStatement.value.statementId)
  }

  get isShowUploadedFinancialStatementUrl(): boolean {
    return !StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.financialStatementId)
  }

  get companyId(): string {
    return this.companyFinancialPeriod.value.companyId
  }

  get managementAccountUrl(): string {
    return this.companyFinancialStatement.value.statementFile?.url ?? ""
  }

  get managementAccount(): UploadedFile {
    return this.companyFinancialStatement.value.statementFile ?? new UploadedFile()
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

  get isShowGenerateUFSButton(): boolean {
    return (
      StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.financialStatementId) &&
      !this.companyFinancialPeriod.value.isSubmittingAudited
    )
  }

  get isShowEditableUFS(): boolean {
    return (
      StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.financialStatementId) &&
      !this.companyFinancialPeriod.value.isSubmittingAudited
    )
  }

  get propsForFinancialStatement(): PropsResolutionDocument<CompanyFinancialStatement> {
    let props = new PropsResolutionDocument<CompanyFinancialStatement>(
      this.companyFinancialPeriod.value.companyId,
      this.companyFinancialStatement.value.id,
      this.companyFinancialStatement.value as CompanyFinancialStatement,
      false,
      "",
      false,
      false
    )

    props.financialYearEnd = this.companyFinancialPeriod.value.endDate

    return props
  }

  get financialStatementUrl(): string {
    if (!this.isShowUploadedFinancialStatementUrl) {
      return ""
    }

    return this.companyFinancialPeriod.value.financialStatement?.url ?? ""
  }

  get isShowFinancialStatementNotUploaded(): boolean {
    return (
      StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.financialStatementId) &&
      this.companyFinancialPeriod.value.isSubmittingAudited === true
    )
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

  get isPastFinancialPeriod(): boolean {
    let dayjs = useDayjs()
    let oneYearAgo = dayjs().subtract(1, "year").startOf("day")
    // let startDate = dayjs(this.companyFinancialPeriod.value.startDate).startOf("day")
    let endDate = dayjs(this.companyFinancialPeriod.value.endDate).startOf("day")

    return endDate.isBefore(oneYearAgo)
  }

  get isToBeLodged(): boolean {
    if (this.isPastFinancialPeriod) {
      return false
    }

    let dayjs = useDayjs()
    let today = dayjs().startOf("day")
    let endDate = dayjs(this.companyFinancialPeriod.value.endDate).startOf("day")

    return endDate.isBefore(today) && this.mydataDocument.value === null // not lodged
  }

  get isArchivedData(): boolean {
    return StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.id) && this.mydataDocument.value !== null
  }

  get circulationDeadline(): string {
    let dayjs = useDayjs()
    let lastDateToCirculate = dayjs(this.companyFinancialPeriod.value.endDate).add(6, "months").startOf("day")

    return this.time.formatDateOnlyFull(lastDateToCirculate.format("YYYY-MM-DD"))
  }

  get managementAccountDocumentProps(): PropsManagementAccountDocument {
    let dayjs = useDayjs()
    let props = new PropsManagementAccountDocument(
      this.companyId,
      dayjs(this.companyFinancialPeriod.value.startDate).format("YYYY-MM-DD"),
      dayjs(this.companyFinancialPeriod.value.endDate).format("YYYY-MM-DD"),
      null,
      true,
      true,
      true,
      false,
      false,
      false
    )

    props.isShowActionTray = false

    return props
  }

  get prepareManagementAccountTray(): ActionTrayElement[] {
    return [
      new ActionTrayElement("generate", this.onGenerateManagementAccountClicked.bind(this), {
        label: new ActionTrayLabel("Generate & Upload", "Jana & Muat Naik"),
        iconClass: this.isGeneratingManagmentAccount.value ? "fa-solid fa-spin fa-spinner" : "",
        isIconStart: this.isGeneratingManagmentAccount.value,
        isDisabled: this.isGeneratingManagmentAccount.value,
      }),
      new ActionTrayElement("download", this.onDownloadPreparedManagementAccountClicked.bind(this), {
        label: new ActionTrayLabel("Download", "Muat Turu"),
        iconClass: this.isDownloadingPreparedManagementAccount.value ? "fa-solid fa-spin fa-spinner" : "",
        isIconStart: this.isDownloadingPreparedManagementAccount.value,
        isDisabled: this.isDownloadingPreparedManagementAccount.value,
      }),
    ]
  }

  get uploadDocumentProps(): PropsUploadDocument {
    let props = new PropsUploadDocument(this.companyId)

    props.canUploadImage = false
    props.canUploadOnlyOne = true
    props.canUploadPdf = true

    return props
  }

  get hasPaidForEot(): boolean {
    return (
      !StringUtil.isNullOrEmpty(this.ongoingEot.value.id) &&
      this.ongoingEot.value.status !== StatusConstants.DRAFT &&
      this.ongoingEot.value.status !== StatusConstants.PENDING
    )
  }

  get hasEot(): boolean {
    return !StringUtil.isNullOrEmpty(this.ongoingEot.value.id)
  }

  get eotPaymentStatus(): string {
    if (!this.hasEot) {
      return ""
    }

    if (!this.hasPaidForEot) {
      return this.language.isMalay() ? "Menunggu Bayaran" : "Pending Payment"
    }

    let paymentDate = this.time.formatDateTimeFull(this.ongoingEot.value.paidAt ?? "", true)

    return this.language.isMalay() ? `Bayaran diterima pada ${paymentDate}` : `Payment Received at ${paymentDate}`
  }

  get eotType(): string {
    if (!this.hasEot) {
      return ""
    }

    if (this.ongoingEot.value.proposedExtensionOfTimePeriod > 0) {
      return "Circulation"
    }

    return "Lodgement"
  }

  get hasEotForCirculation(): boolean {
    return this.eotType === "Circulation"
  }

  get newCirculationDate(): string {
    if (!this.hasEot) {
      return ""
    }

    let dayjs = useDayjs()
    let newCirculationDate = dayjs(this.circulationDeadline).add(3, "months").format("YYYY-MM-DD")

    return this.time.formatDateOnlyFull(newCirculationDate)
  }

  get newLodgementDate(): string {
    if (!this.hasEot) {
      return ""
    }

    let dayjs = useDayjs()
    let newCirculationDate = this.hasEotForCirculation
      ? dayjs(this.circulationDeadline).add(3, "months").format("YYYY-MM-DD")
      : this.circulationDeadline

    let monthsToAdd = this.hasEotForCirculation ? 1 : 4 // 3 months from the supposed lodgement date

    let newLodgementDate = dayjs(newCirculationDate).add(monthsToAdd, "month").format("YYYY-MM-DD")

    return this.time.formatDateOnlyFull(newLodgementDate)
  }

  get canApplyForEOT(): boolean {
    return !this.isArchivedData && !this.isLodgedWithSSM && !this.hasEot
  }

  get isEmailOptionsLoading(): boolean {
    return false
  }

  get isStatusOptionsLoading(): boolean {
    return this.isUpdatingStatus.value
  }

  get isDocumentUploadOptionsLoading(): boolean {
    return this.isUploadingXBRLFile.value || this.isUploadingFinancialStatement.value
  }

  get hasUploadedXBRLPackage(): boolean {
    return !StringUtil.isNullOrEmpty(this.companyFinancialPeriod.value.xbrlFinancialStatementId)
  }

  get xbrlPackage(): UploadedFile {
    return this.companyFinancialPeriod.value.xbrlFinancialStatement ?? new UploadedFile()
  }

  get xbrlPackageName(): string {
    if (!this.hasUploadedXBRLPackage) {
      return "No XBRL Package uploaded"
    }

    return this.xbrlPackage.name
  }

  get xbrlPackageUrl(): string {
    return this.xbrlPackage.url
  }

  get generateXbrlForFsProps(): PropsGenerateXBRLForFS {
    return new PropsGenerateXBRLForFS(
      this.companyFinancialPeriod.value.financialStatement?.url ?? "",
      this.companyFinancialPeriod.value.financialStatement?.name ?? "",
      this.companyFinancialPeriod.value.xbrlAiResponse,
      this.msicCodes.value,
      this.directors.value
    )
  }
}
