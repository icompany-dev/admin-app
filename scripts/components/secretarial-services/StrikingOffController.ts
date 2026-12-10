import type { PropsSecretarialService } from "~/scripts/props/PropsSecretarialService"
import { SecretarialServiceController } from "./SecretarialServiceController"
import { CompanyStrikingOffResolution } from "~/scripts/models/CompanyStrikingOffResolution"
import { StringUtil } from "~/scripts/utils/String"
import { Error } from "~/scripts/library/Error"
import { CompanyConstants } from "~/scripts/constants/Company"

export class StrikingOffController extends SecretarialServiceController<
  CompanyStrikingOffResolution,
  ReturnType<typeof useCompanyStrikingOffResolutionStore>
> {
  application = ref<CompanyStrikingOffResolution>(new CompanyStrikingOffResolution())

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
}
