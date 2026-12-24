import { Repository } from "./Repository"
import { CompanyAuditExtensionOfTime } from "~/scripts/models/CompanyAuditExtensionOfTime"

export class CompanyAuditExtensionOfTimeRepository extends Repository<CompanyAuditExtensionOfTime> {
  constructor(
    resourceUrl: string,
    singleResourceUrl: string,
    baseUrl: string,
    getAuthToken: () => string | null | undefined
  ) {
    super(resourceUrl, singleResourceUrl, baseUrl, getAuthToken, CompanyAuditExtensionOfTime)
  }

  async fetchByCompany(companyId: string): Promise<any> {
    try {
      const response = this.get<any>(`${this.singleResourceUrl}/for-company?company_id=${companyId}`)
      return response
    } catch (e) {
      throw e
    }
  }

  async fetchByFinancialPeriodId(financialPeriodId: string): Promise<any> {
    try {
      const response = this.get<any>(`${this.singleResourceUrl}/by-financial-period-id/${financialPeriodId}`)
      return response
    } catch (e) {
      throw e
    }
  }

  async submitted(id: string): Promise<any> {
    try {
      const data = {}
      const response = await this.post<any>(`${this.singleResourceUrl}/submitted/${id}`, data)
      return response.data
    } catch (e) {
      throw e
    }
  }

  async pay(id: string, data: any): Promise<any> {
    try {
      const response = await this.post<any>(`${this.singleResourceUrl}/${id}/pay`, data)
      return response.data
    } catch (e) {
      throw e
    }
  }
}
