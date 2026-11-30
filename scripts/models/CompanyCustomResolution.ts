import { Application } from "./Application"
import { File } from "./File"
import type { IModelApplication } from "./IModelApplication"
import _ from "lodash"

export class CompanyCustomResolution
  extends Application
  implements IModelApplication<CompanyCustomResolution, ReturnType<typeof useCompanyCustomResolutionStore>>
{
  fileId: string = ""
  file: File = new File()
  metaData: any = {}
  type: string = ""
  group: string = ""

  constructor(data: any | null = null) {
    super()

    if (!data) {
      return
    }

    if (data instanceof CompanyCustomResolution) {
      this.cloneDetails(data)
    } else {
      this.convertFromResponseDetails(data)
    }
  }

  convertFromResponseDetails(data: any): void {
    super.convertFromResponse(data)
    this.fileId = data.file_id ?? ""
    this.file = new File(data.file ?? null)
    this.metaData = data.meta_data ? _.cloneDeep(data.meta_data) : {}
    this.type = data.type ?? ""
    this.group = data.group ?? ""
  }

  cloneDetails(data: CompanyCustomResolution): void {
    super.clone(data)
    this.fileId = data.fileId
    this.file = new File(data.file)
    this.metaData = _.cloneDeep(data.metaData)
    this.type = data.type
    this.group = data.group
  }

  getRequestBody(): object {
    return {}
  }

  canSubmit(): boolean {
    return true
  }

  async create(repository: ReturnType<typeof useCompanyCustomResolutionStore>): Promise<void> {
    //
  }

  async update(repository: ReturnType<typeof useCompanyCustomResolutionStore>): Promise<void> {
    //
  }

  async remove(repository: ReturnType<typeof useCompanyCustomResolutionStore>): Promise<void> {
    //
  }
}
