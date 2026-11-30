import { CompanyCustomResolution } from "../models/CompanyCustomResolution"
import { Repository } from "./Repository"

export class CompanyCustomResolutionRepository extends Repository<CompanyCustomResolution> {
  constructor(
    resourceUrl: string,
    singleResourceUrl: string,
    baseUrl: string,
    getAuthToken: () => string | null | undefined
  ) {
    super(resourceUrl, singleResourceUrl, baseUrl, getAuthToken, CompanyCustomResolution)
  }

  async fetchByFileId(fileId: string): Promise<any> {
    try {
      let response = this.get(`${this.singleResourceUrl}/by-file-id?file_id=${fileId}`)
      return response
    } catch (e) {
      throw e
    }
  }
}
