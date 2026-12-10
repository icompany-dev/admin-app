import type { PropsSecretarialService } from "~/scripts/props/PropsSecretarialService"
import { SecretarialServiceController } from "./SecretarialServiceController"
import { CompanyStrikingOffResolution } from "~/scripts/models/CompanyStrikingOffResolution"
import { StringUtil } from "~/scripts/utils/String"
import { Error } from "~/scripts/library/Error"
import { CompanyConstants } from "~/scripts/constants/Company"
import { DocumentTargets } from "~/scripts/constants/DocumentTargets"

export class StrikingOffController extends SecretarialServiceController<
  CompanyStrikingOffResolution,
  ReturnType<typeof useCompanyStrikingOffResolutionStore>
> {
  application = ref<CompanyStrikingOffResolution>(new CompanyStrikingOffResolution())

  pdfUrl: Ref<string> = ref<string>("")

  zoomLevel: Ref<number> = ref<number>(0)

  constructor(props: PropsSecretarialService, emitEvents: any) {
    super(props, CompanyConstants.TARGET_STRIKING_OFF_RESOLUTION, emitEvents)
  }

  async fetchApplication(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.applicationId.value)) {
      return
    }

    let repository = useCompanyStrikingOffResolutionStore()
    let response = await repository.fetch(this.applicationId.value)

    this.application.value = new CompanyStrikingOffResolution(response)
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

  get showPdfViewer(): boolean {
    let isPdf =
      !StringUtil.isNullOrEmpty(this.pdfUrl.value) &&
      this.selectedDocumentTarget.value !== DocumentTargets.TARGET_RECEIPT

    return isPdf
  }

  get isShowReceipt(): boolean {
    return (
      this.selectedDocumentTarget.value === DocumentTargets.TARGET_RECEIPT &&
      StringUtil.isNullOrEmpty(this.pdfUrl.value)
    )
  }
}
