import { AdminToDo } from "../models/AdminToDo"
import { Repository } from "./Repository"
import { ApiRecord } from "~/scripts/library/ApiRecord"
import { Filter } from "~/scripts/library/Filter"

export class AdminToDoRepository extends Repository<AdminToDo> {
  constructor(
    resourceUrl: string,
    singleResourceUrl: string,
    baseUrl: string,
    getAuthToken: () => string | null | undefined
  ) {
    super(resourceUrl, singleResourceUrl, baseUrl, getAuthToken, AdminToDo)
  }

  // override fetchAll<AdminToDo>(filter: Filter): Promise<ApiRecord<AdminToDo>> {
  //   try {
  //     let slug = filter.getSlug()
  //     let response = this.get
  //   } catch (e) {
  //     throw e
  //   }
  // }

  async fetchActivities(filter: Filter): Promise<any> {
    try {
      let response = this.get(`/api/admin/pending-applications?${filter.getSlug()}`)
      return response
    } catch (e) {
      throw e
    }
  }

  async fetchSignatureReceivedToDate(filter: Filter): Promise<any> {
    try {
      let response = this.get(`api/admin/signatures-to-date?${filter.getSlug()}`)
      return response
    } catch (e) {
      throw e
    }
  }

  async fetchPaymentReceivedToDate(filter: Filter): Promise<any> {
    try {
      let response = this.get(`api/admin/payments-to-date?${filter.getSlug()}`)
      return response
    } catch (e) {
      throw e
    }
  }

  async fetchAnnualReturnCalendar(filter: Filter): Promise<any> {
    try {
      let response = this.get(`api/admin/annual-return-calendar?${filter.getSlug()}`)
      return response
    } catch (e) {
      throw e
    }
  }

  async fetchAnnualReturnCompleteCalendar(filter: Filter): Promise<any> {
    try {
      let response = this.get(`api/admin/annual-return-complete-calendar?${filter.getSlug()}`)
      return response
    } catch (e) {
      throw e
    }
  }

  async fetchFyeCalendar(filter: Filter): Promise<any> {
    try {
      let response = this.get(`api/admin/fye-calendar?${filter.getSlug()}`)
      return response
    } catch (e) {
      throw e
    }
  }

  async fetchBoCalendar(filter: Filter): Promise<any> {
    try {
      let response = this.get(`api/admin/bo-calendar?${filter.getSlug()}`)
      return response
    } catch (e) {
      throw e
    }
  }

  async fetchActivityCalendar(filter: Filter): Promise<any> {
    try {
      let response = this.get(`api/admin/activity-calendar?${filter.getSlug()}`)
      return response
    } catch (e) {
      throw e
    }
  }

  async fetchPendingCounts(): Promise<any> {
    try {
      const response = this.get(`api/admin/pending-counts`)
      return response
    } catch (e) {
      throw e
    }
  }
}
