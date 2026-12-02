import { AdminReminder } from "../models/AdminReminder"
import { Repository } from "./Repository"

export class AdminReminderRepository extends Repository<AdminReminder> {
  constructor(
    resourceUrl: string,
    singleResourceUrl: string,
    baseUrl: string,
    getAuthToken: () => string | null | undefined
  ) {
    super(resourceUrl, singleResourceUrl, baseUrl, getAuthToken, AdminReminder)
  }

  async fetchByTarget(target: string, targetId: string): Promise<any> {
    try {
      let response = this.get(`${this.singleResourceUrl}/by-target?target=${target}&target_id=${targetId}`)
      return response
    } catch (e) {
      throw e
    }
  }
}
