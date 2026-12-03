import type { PropsSecretarialService } from "~/scripts/props/PropsSecretarialService"
import { SecretarialServiceController } from "./SecretarialServiceController"
import { CompanyDocumentRequest } from "~/scripts/models/CompanyDocumentRequest"
import { StringUtil } from "~/scripts/utils/String"
import { Error } from "~/scripts/library/Error"
import { CompanyConstants } from "~/scripts/constants/Company"
import { DocumentTargets } from "~/scripts/constants/DocumentTargets"
import { CompanyCustomResolution } from "~/scripts/models/CompanyCustomResolution"
import type { CompanyDocumentRequestItem } from "~/scripts/models/CompanyDocumentRequestItem"

export class DocumentRequestController extends SecretarialServiceController<
  CompanyDocumentRequest,
  ReturnType<typeof useCompanyDocumentRequestStore>
> {
  application = ref<CompanyDocumentRequest>(new CompanyDocumentRequest())

  pdfUrl: Ref<string> = ref<string>("")

  zoomLevel: Ref<number> = ref<number>(0)

  companyCustomResolution = ref<CompanyCustomResolution>(new CompanyCustomResolution())

  constructor(props: PropsSecretarialService, emitEvents: any) {
    super(props, CompanyConstants.TARGET_DOCUMENT_REQUEST, emitEvents)
  }

  async fetchApplication(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.applicationId.value)) {
      return
    }

    let repository = useCompanyDocumentRequestStore()
    let response = await repository.fetch(this.applicationId.value)

    this.application.value = new CompanyDocumentRequest(response)

    await this.fetchFullContentForCustom()
  }

  async onConvertToForms(): Promise<void> {
    if (!this.documentRef) {
      return
    }

    await this.documentRef.onMoveToForms()
  }

  onShowPdf(url: string): void {
    this.zoomLevel.value = 0
    this.selectedDocumentTarget.value === "pdf"
    this.pdfUrl.value = url
  }

  onZoomPdf(zoomLevel: number): void {
    this.zoomLevel.value = zoomLevel
  }

  onMinimizePdf(): void {
    this.zoomLevel.value = 0
  }

  async fetchFullContentForCustom(): Promise<void> {
    if (!this.isRequestingCustom) {
      return
    }

    let fileId = this.application.value.items[0].iCompanyFileId

    try {
      let repository = useCompanyCustomResolutionStore()
      let response = await repository.fetchByFileId(fileId ?? "")

      if (Array.isArray(response)) {
        this.companyCustomResolution.value = new CompanyCustomResolution(response[0])
      } else {
        this.companyCustomResolution.value = new CompanyCustomResolution(response)
      }
    } catch (e) {
      console.error(e)
    }
  }

  get showPdfViewer(): boolean {
    let isPdf =
      !StringUtil.isNullOrEmpty(this.pdfUrl.value) &&
      this.selectedDocumentTarget.value !== DocumentTargets.TARGET_RECEIPT

    // if (!isPdf) {
    //   return false
    // }

    // if (this.isRequestingCustom) {
    //   return false
    // }

    return isPdf
  }

  get isShowReceipt(): boolean {
    return (
      this.selectedDocumentTarget.value === DocumentTargets.TARGET_RECEIPT &&
      StringUtil.isNullOrEmpty(this.pdfUrl.value)
    )
  }

  get isShowCustomResolution(): boolean {
    let isPdf =
      !StringUtil.isNullOrEmpty(this.pdfUrl.value) &&
      this.selectedDocumentTarget.value !== DocumentTargets.TARGET_RECEIPT

    return isPdf && this.isRequestingCustom
  }

  get isRequestingCustom(): boolean {
    return (
      this.application.value.items.every((cdri: CompanyDocumentRequestItem) => {
        return (
          StringUtil.contains(cdri.documentName, "custom resolution") && !StringUtil.isNullOrEmpty(cdri.iCompanyFileId)
        )
      }) && this.application.value.items.length === 1
    )
  }

  get customResolutionContent(): string {
    return this.companyCustomResolution.value.metaData?.content ?? ""
  }
}
