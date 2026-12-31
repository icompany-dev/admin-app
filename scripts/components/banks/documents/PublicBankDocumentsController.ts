import { BankDocumentsController } from "./BankDocumentsController"
import { BankConstants } from "~/scripts/constants/Banks"
import type { OnlineBanking } from "~/scripts/types/banks/OnlineBanking"
import type { PublicBankApplicationDetails } from "~/scripts/types/banks/PublicBankApplicationDetails"

export class PublicBankDocumentsController extends BankDocumentsController {
  bankId: string = BankConstants.PUBLIC_BANK_DETAIL.id
  dcrOnlineRef: any | null = null

  setDcrOnlineRef(dcrOnlineRef: any | null): void {
    this.dcrOnlineRef = dcrOnlineRef
  }

  override getAuthorisedPersonsForOnlineBanking(): OnlineBanking[] {
    if (!this.dcrOnlineRef) {
      return []
    }

    return this.dcrOnlineRef.getAuthorisedPersonsForOnlineBanking()
  }

  override getOtherDetails(): PublicBankApplicationDetails | null {
    if (!this.dcrRef || !this.dcrOnlineRef) {
      return null
    }

    const publicBankApplicationDetails = this.dcrRef.getOtherDetails()
    const onlineDetails = this.dcrOnlineRef.getOtherDetails()

    publicBankApplicationDetails.generalOperationAuthorisedPersons = onlineDetails.generalOperationAuthorisedPersons

    return publicBankApplicationDetails
  }
}
