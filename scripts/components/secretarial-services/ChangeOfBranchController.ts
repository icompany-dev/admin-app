import type { PropsSecretarialService } from "~/scripts/props/PropsSecretarialService"
import { SecretarialServiceController } from "./SecretarialServiceController"
import { CompanyAmendmentBranch } from "~/scripts/models/CompanyAmendmentBranch"
import { StringUtil } from "~/scripts/utils/String"
import { Error } from "~/scripts/library/Error"
import { CompanyConstants } from "~/scripts/constants/Company"

export class ChangeOfBranchController extends SecretarialServiceController<
  CompanyAmendmentBranch,
  ReturnType<typeof useCompanyAmendmentBranchStore>
> {
  application = ref<CompanyAmendmentBranch>(new CompanyAmendmentBranch())

  constructor(props: PropsSecretarialService, emitEvents: any) {
    super(props, CompanyConstants.TARGET_AMENDMENT_DESCRIPTION, emitEvents)
  }

  async fetchApplication(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.applicationId.value)) {
      return
    }

    let repository = useCompanyAmendmentBranchStore()
    let response = await repository.fetch(this.applicationId.value)

    this.application.value = new CompanyAmendmentBranch(response)
  }

  async onConvertToForms(): Promise<void> {
    if (!this.documentRef) {
      return
    }

    await this.documentRef.onMoveToForms()
  }
}
