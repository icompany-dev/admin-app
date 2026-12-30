import type { PropsSecretarialService } from "~/scripts/props/PropsSecretarialService"
import { SecretarialServiceController } from "./SecretarialServiceController"
import { CompanyBankAccountClosure } from "~/scripts/models/CompanyBankAccountClosure"
import { StringUtil } from "~/scripts/utils/String"
import { Error } from "~/scripts/library/Error"
import { CompanyConstants } from "~/scripts/constants/Company"

export class BankAccountClosureController extends SecretarialServiceController<
  CompanyBankAccountClosure,
  ReturnType<typeof useCompanyBankAccountClosureStore>
> {
  application = ref<CompanyBankAccountClosure>(new CompanyBankAccountClosure())

  constructor(props: PropsSecretarialService, emitEvents: any) {
    super(props, CompanyConstants.TARGET_CLOSE_BANK_ACCOUNT, emitEvents)
  }

  async fetchApplication(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.applicationId.value)) {
      return
    }

    let repository = useCompanyBankAccountClosureStore()
    let response = await repository.fetch(this.applicationId.value)

    this.application.value = new CompanyBankAccountClosure(response)
  }
}
