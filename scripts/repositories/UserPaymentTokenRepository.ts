import { UserPaymentToken } from "../models/UserPaymentToken"
import { Repository } from "./Repository"

export class UserPaymentTokenRepository extends Repository<UserPaymentToken> {
  constructor(
    resourceUrl: string,
    singleResourceUrl: string,
    baseUrl: string,
    getAuthToken: () => string | null | undefined
  ) {
    super(resourceUrl, singleResourceUrl, baseUrl, getAuthToken, UserPaymentToken)
  }

  async available(userId: string): Promise<any> {
    try {
      let response = this.get(`${this.singleResourceUrl}/available/${userId}`)
      return response
    } catch (e) {
      throw e
    }
  }

  async availableForCompany(companyId: string): Promise<any> {
    try {
      let response = this.get(`${this.singleResourceUrl}/available-for-company/${companyId}`)
      return response
    } catch (e) {
      throw e
    }
  }

  async openingBalances(userId: string): Promise<any> {
    try {
      let response = this.get(`${this.singleResourceUrl}/opening-balances/all/${userId}`)
      return response
    } catch (e) {
      throw e
    }
  }

  async openingBalanceByDate(userId: string, startDate: string, endDate: string): Promise<any> {
    try {
      let response = this.get(
        `${this.singleResourceUrl}/available/${userId}?start_date=${startDate}&end_date=${endDate}`
      )
      return response
    } catch (e) {
      throw e
    }
  }

  async add(userId: string, amount: number): Promise<any> {
    try {
      let data = {
        amount: amount,
      }
      let response = this.post(`${this.singleResourceUrl}/add/${userId}`, data)
      return response
    } catch (e) {
      throw e
    }
  }

  async deduct(userId: string, amount: number, description: string): Promise<any> {
    try {
      let data = {
        amount: amount,
        description: description,
      }
      let response = this.post(`${this.singleResourceUrl}/deduct/${userId}`, data)
      return response
    } catch (e) {
      throw e
    }
  }

  async refundTo(userId: string, amount: number, description: string): Promise<any> {
    try {
      let data = {
        amount: amount,
        description: description,
      }
      let response = this.post(`${this.singleResourceUrl}/refund/${userId}`, data)
      return response
    } catch (e) {
      throw e
    }
  }
}
