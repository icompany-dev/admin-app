import type { CompanyBankAccountOpening } from "../models/CompanyBankAccountOpening"
import type { PropsResolutionDocument } from "./PropsResolutionDocument"

export interface IPropsBankDocument {
  companyId: string
  resolutionDocument: PropsResolutionDocument<CompanyBankAccountOpening>
  isShowAllDocuments: boolean
  isShowAllResolutions: boolean
}

export class PropsBankDocument implements IPropsBankDocument {
  companyId: string
  resolutionDocument: PropsResolutionDocument<CompanyBankAccountOpening>
  isShowAllDocuments: boolean = false
  isShowAllResolutions: boolean = false

  constructor(
    companyId: string,
    resolutionDocument: PropsResolutionDocument<CompanyBankAccountOpening>,
    isShowDocuments: boolean = false,
    isShowAllResolutions: boolean = false
  ) {
    this.companyId = companyId
    this.resolutionDocument = resolutionDocument
    this.isShowAllDocuments = isShowDocuments
    this.isShowAllResolutions = isShowAllResolutions
  }
}
