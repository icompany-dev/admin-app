import { PaymentNotice } from "../models/PaymentNotice"
import { Repository } from "./Repository"

export class PaymentNoticeRepository extends Repository<PaymentNotice> {
  constructor(
    resourceUrl: string,
    singleResourceUrl: string,
    baseUrl: string,
    getAuthToken: () => string | null | undefined
  ) {
    super(resourceUrl, singleResourceUrl, baseUrl, getAuthToken, PaymentNotice)
  }

  async notify(id: string): Promise<any> {
    try {
      const response = this.post(`${this.singleResourceUrl}/notify/${id}`, {})
      return response
    } catch (error) {
      throw error
    }
  }

  async fetchAllForCompany(companyId: string): Promise<any> {
    try {
      const response = this.get(`${this.singleResourceUrl}/by-company/${companyId}`)
      return response
    } catch (e) {
      throw e
    }
  }

  async fetchAllByTarget(targetType: string, targetId: string): Promise<any> {
    try {
      const response = this.get(`${this.singleResourceUrl}/by-target?target_type=${targetType}&target_id=${targetId}`)
      return response
    } catch (e) {
      throw e
    }
  }

  async markPaid(id: string, paidAt: string): Promise<any> {
    try {
      let data = {
        paid_at: paidAt,
      }

      const response = this.post(`${this.singleResourceUrl}/mark-paid/${id}`, data)
      return response
    } catch (e) {
      throw e
    }
  }
}
