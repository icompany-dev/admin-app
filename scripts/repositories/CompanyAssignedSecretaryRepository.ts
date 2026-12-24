import type { Filter } from "../library/Filter"
import { CompanyAssignedSecretary } from "../models/CompanyAssignedSecretary"
import { Repository } from "./Repository"

export class CompanyAssignedSecretaryRepository extends Repository<CompanyAssignedSecretary> {
  constructor(
    resourceUrl: string,
    singleResourceUrl: string,
    baseUrl: string,
    getAuthToken: () => string | null | undefined
  ) {
    super(resourceUrl, singleResourceUrl, baseUrl, getAuthToken, CompanyAssignedSecretary)
  }

  async fetchActive(companyId: string): Promise<any> {
    try {
      const response = this.get(`${this.singleResourceUrl}/active/${companyId}`)
      return response
    } catch (e) {
      throw e
    }
  }

  async fetchWithinDates(filter: Filter): Promise<any> {
    try {
      const response = this.get(`${this.singleResourceUrl}/within-dates?${filter.getSlug()}`)
      return response
    } catch (e) {
      throw e
    }
  }
}
