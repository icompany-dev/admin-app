import type { CompanyBankSignatory } from "~/scripts/models/CompanyBankSignatory"

export class PublicBankApplicationDetails {
  selectedAccountType: string = ""
  otherCondition: string = ""

  generalOperationAuthorisedPersons: CompanyBankSignatory[] = []

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    Object.assign(this, data)
  }
}
