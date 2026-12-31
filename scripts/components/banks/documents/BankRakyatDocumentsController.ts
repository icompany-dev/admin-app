import { BankDocumentsController } from "./BankDocumentsController"
import { BankConstants } from "~/scripts/constants/Banks"

export class BankRakyatDocumentsController extends BankDocumentsController {
  bankId: string = BankConstants.BANK_RAKYAT_DETAIL.id
}
