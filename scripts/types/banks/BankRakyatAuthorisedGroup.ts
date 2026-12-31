import { StringUtil } from "~/scripts/utils/String"
import { CompanyBankSignatory } from "~/scripts/models/CompanyBankSignatory"

export class BankRakyatAuthorisedGroup {
  name: string | null = null
  signatories: CompanyBankSignatory[] = []

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof BankRakyatAuthorisedGroup) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.name = data.name
    this.signatories =
      data.signatories || Array.isArray(data.signatories)
        ? data.signatories.map((signatory: any) => {
            return new CompanyBankSignatory(signatory)
          })
        : []
  }

  clone(data: BankRakyatAuthorisedGroup): void {
    this.name = data.name
    this.signatories =
      data.signatories && Array.isArray(data.signatories)
        ? data.signatories.map((signatory: any) => {
            return new CompanyBankSignatory(signatory)
          })
        : []
  }

  getRequestBody(): object {
    return {
      name: this.name,
      signatories: this.signatories.map((signatory: CompanyBankSignatory) => {
        return signatory.getRequestBody()
      }),
    }
  }

  canCreate(): boolean {
    return !StringUtil.isNullOrEmpty(this.name)
  }
}
