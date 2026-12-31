import type { PropsSecretarialService } from "~/scripts/props/PropsSecretarialService"
import { SecretarialServiceController } from "./SecretarialServiceController"
import { CompanyBankAccountOpening } from "~/scripts/models/CompanyBankAccountOpening"
import { StringUtil } from "~/scripts/utils/String"
import { Error } from "~/scripts/library/Error"
import { CompanyConstants } from "~/scripts/constants/Company"
import type { GenerateDocumentDetails } from "~/scripts/types/GenerateDocumentDetails"
import { PdfPaperUtil } from "~/scripts/utils/PdfPaper"
import { PaperOrientation, PaperSize } from "~/scripts/constants/Paper"

export class BankAccountOpeningController extends SecretarialServiceController<
  CompanyBankAccountOpening,
  ReturnType<typeof useCompanyBankAccountOpeningStore>
> {
  application = ref<CompanyBankAccountOpening>(new CompanyBankAccountOpening())

  noConstitutionDeclarationRef: any | null = null
  isGeneratingNoConstitution: Ref<boolean> = ref<boolean>(false)

  constructor(props: PropsSecretarialService, emitEvents: any) {
    super(props, CompanyConstants.TARGET_OPEN_BANK_ACCOUNT, emitEvents)
  }

  async fetchApplication(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.applicationId.value)) {
      return
    }

    let repository = useCompanyBankAccountOpeningStore()
    let response = await repository.fetch(this.applicationId.value)

    this.application.value = new CompanyBankAccountOpening(response)
  }

  setNoConstitutionDeclarationRef(noConstitutionDeclarationRef: any): void {
    this.noConstitutionDeclarationRef = noConstitutionDeclarationRef
  }

  async onGenerateNoConstitutionClicked(generateDocumentDetails: GenerateDocumentDetails): Promise<void> {
    if (this.isGeneratingNoConstitution.value || !this.noConstitutionDeclarationRef) {
      return
    }

    try {
      this.isGeneratingNoConstitution.value = true

      this.noConstitutionDeclarationRef.setDocumentDate(generateDocumentDetails.documentDate)

      this.noConstitutionDeclarationRef.setRecipient(
        this.application.value.bank.name,
        this.application.value.bankBranch.name,
        this.application.value.bankBranch.address.toUpperCase()
      )

      await nextTick()

      let pages = await this.noConstitutionDeclarationRef.getPdfPages()

      if (pages.length === 0) {
        return
      }

      await PdfPaperUtil.generatePdfFile(
        pages,
        20,
        generateDocumentDetails.filename,
        PaperSize.A4,
        PaperOrientation.Portrait
      )
    } catch (e) {
      console.error(e)
    } finally {
      this.isGeneratingNoConstitution.value = false
    }
  }
}
