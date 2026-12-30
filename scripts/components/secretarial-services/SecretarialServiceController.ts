import type { PropsSecretarialService } from "~/scripts/props/PropsSecretarialService"
import { PaymentOrder } from "~/scripts/models/PaymentOrder"
import { StringUtil } from "~/scripts/utils/String"
import { Error } from "~/scripts/library/Error"
import type { IModelApplication } from "~/scripts/models/IModelApplication"
import { PropsApplication } from "~/scripts/props/PropsApplication"
import { PdfPaperUtil } from "~/scripts/utils/PdfPaper"
import { DocumentTargets } from "~/scripts/constants/DocumentTargets"
import type { Company } from "~/scripts/models/Company"
import { File as UploadedFile } from "~/scripts/models/File"
import { Form } from "~/scripts/models/Form"
import type { GenerateDocumentDetails } from "~/scripts/types/GenerateDocumentDetails"
import { DocumentUtil } from "~/scripts/utils/Document"

export abstract class SecretarialServiceController<T, R> {
  companyId: Ref<string> = ref<string>("")
  applicationId: Ref<string> = ref<string>("")
  paymentOrderId: Ref<string> = ref<string>("")

  emitEvents: any | null = null

  language = useLanguage()

  abstract application: Ref<IModelApplication<T, R>>

  isLoading: Ref<boolean> = ref<boolean>(false)

  paymentOrder: Ref<PaymentOrder> = ref<PaymentOrder>(new PaymentOrder())

  target: string

  documentRef: any | null = null
  isDownloading: Ref<boolean> = ref<boolean>(false)
  isGenerating: Ref<boolean> = ref<boolean>(false)
  selectedDocumentTarget: Ref<string> = ref<string>(DocumentTargets.TARGET_RECEIPT)
  canCompleteService: Ref<boolean> = ref<boolean>(false)

  generatedDocument = ref<Form | null>(null)

  constructor(props: PropsSecretarialService, target: string, emitEvents: any) {
    this.emitEvents = emitEvents
    this.target = target

    this.setDataFromProps(props)
  }

  async setDataFromProps(props: PropsSecretarialService): Promise<void> {
    this.companyId.value = props.companyId
    this.applicationId.value = props.applicationId
    this.paymentOrderId.value = props.paymentOrderId

    await this.initializeService()
  }

  setDocumentRef(documentRef: any): void {
    this.documentRef = documentRef
  }

  async initializeService(): Promise<void> {
    if (this.isLoading.value) {
      return
    }

    try {
      this.isLoading.value = true

      await Promise.allSettled([this.fetchApplication(), this.fetchGeneratedDocument(), this.fetchPaymentOrder()])
    } catch (e) {
      if (e instanceof Error) {
        e.isMalay = this.language.isMalay()
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForFetch()
        error.handle()
      }
    } finally {
      this.isLoading.value = false
    }
  }

  abstract fetchApplication(): Promise<void>

  async fetchPaymentOrder(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.paymentOrderId.value)) {
      return
    }

    let repository = usePaymentOrderStore()
    let response = await repository.fetch(this.paymentOrderId.value)
    this.paymentOrder.value = new PaymentOrder(response)
  }

  async fetchGeneratedDocument(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.applicationId.value) || StringUtil.isNullOrEmpty(this.target)) {
      return
    }

    let repository = useFormStore()
    let response = await repository.fetchByApplication(this.target, this.applicationId.value)

    console.log(response, "generated document response")
    let data = Array.isArray(response) ? response[0] : response
    this.generatedDocument.value = data ? new Form(data) : null
  }

  onPaymentOrderIdUpdated(id: string): void {
    this.paymentOrderId.value = id
  }

  onCompanyUpdated(company: Company): void {
    this.companyId.value = company.id
    this.emitEvents("company", company)
  }

  async onDownloadClicked(): Promise<void> {
    if (this.isDownloading.value || !this.documentRef) {
      return
    }

    try {
      this.isDownloading.value = true

      await this.documentRef.onDownloadClicked()
    } catch (e) {
      console.error(e)
    } finally {
      this.isDownloading.value = false
    }
  }

  async onGenerateClicked(generateDocumentDetails: GenerateDocumentDetails): Promise<void> {
    if (this.isGenerating.value || !this.documentRef) {
      return
    }

    try {
      this.isGenerating.value = true

      let pdfBlob = await this.documentRef.onGenerateBlob()
      let pdfFile = new File([pdfBlob], generateDocumentDetails.filename, {
        type: "application/pdf",
      })

      let uploadedFile = new UploadedFile()
      uploadedFile.name = generateDocumentDetails.filename
      await uploadedFile.uploadFile(pdfFile, useFileStore())

      let repository = useFormStore()
      let response = await repository.fetchByApplication(this.target, this.applicationId.value)
      let existingForm = new Form(response)

      if (StringUtil.isNullOrEmpty(existingForm.id)) {
        let form = new Form()
        form.companyId = this.companyId.value
        form.type = "business_detail"
        form.fileId = uploadedFile.id
        form.documentDate = generateDocumentDetails.documentDate
        form.status = "active"
        form.noOfPages = generateDocumentDetails.noOfPages
        form.applicationTargetType = this.target
        form.applicationTargetId = this.applicationId.value
        await form.create(useFormStore())
      } else {
        existingForm.fileId = uploadedFile.id
        await existingForm.update(repository)
      }

      await DocumentUtil.download(uploadedFile.url, generateDocumentDetails.filename)
    } catch (e) {
      console.error(e)
    } finally {
      this.isGenerating.value = false
    }
  }

  onDocumentTargetSelected(target: string): void {
    this.selectedDocumentTarget.value = target
  }

  // Getters
  get applicationProps(): PropsApplication {
    let props = new PropsApplication("", this.applicationId.value)

    props.canCompleteService = this.canCompleteService.value
    props.isDownloadCompleted = !this.isDownloading.value
    props.isGenerating = this.isGenerating.value

    return props
  }

  get hasGeneratedDocument(): boolean {
    return !StringUtil.isNullOrEmpty(this.generatedDocument.value?.file?.url ?? "")
  }

  get generatedDocumentUrl(): string {
    return this.generatedDocument.value?.file?.url ?? ""
  }

  get generatedDocumentName(): string {
    return this.generatedDocument.value?.file?.name ?? ""
  }
}
