import { Error } from "../library/Error"
import { StringUtil } from "../utils/String"
import type { IModel } from "./IModel"

export class CompanySubscription implements IModel<CompanySubscription> {
  id: string = ""
  companyId: string = ""
  subscriptionStartDate: Date | null = null
  subscriptionEndDate: Date | null = null
  pastSubscriptions: Array<CompanySubscription> = []
  status: string = ""
  createdAt: string | null = null
  updatedAt: string | null = null

  durationInMonths: number = 12 // default one year

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof CompanySubscription) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.id = data.id
    this.companyId = data.company_id
    this.subscriptionStartDate = data.subscription_start_date
    this.subscriptionEndDate = data.subscription_end_date
    this.pastSubscriptions =
      data.past_subscriptions && Array.isArray(data.past_subscriptions)
        ? data.past_subscriptions.map((ps: any) => {
            return new CompanySubscription(ps)
          })
        : []
    this.status = data.status
    this.createdAt = data.created_at
    this.updatedAt = data.updated_at
  }

  clone(data: CompanySubscription): void {
    this.id = data.id
    this.companyId = data.companyId
    this.subscriptionStartDate = data.subscriptionStartDate
    this.subscriptionEndDate = data.subscriptionEndDate
    this.pastSubscriptions = data.pastSubscriptions.map((ps: any) => {
      return new CompanySubscription(ps)
    })
    this.status = data.status
    this.createdAt = data.createdAt
    this.updatedAt = data.updatedAt
  }

  getRequestBody(): object {
    return {
      company_id: this.companyId,
      status: this.status,
      duration_in_months: this.durationInMonths,
    }
  }

  canSubmit(): boolean {
    return (
      !StringUtil.isNullOrEmpty(this.companyId) && !StringUtil.isNullOrEmpty(this.status) && this.durationInMonths > 0
    )
  }

  async create(repository: ReturnType<typeof useCompanySubscriptionStore>): Promise<void> {
    if (!this.canSubmit()) {
      let error = new Error()
      error.setForIncompleteData()
      throw error
    }

    let data = this.getRequestBody()
    let response = await repository.create(data)

    if (response instanceof CompanySubscription) {
      this.clone(response)
    } else {
      this.convertFromResponse(response)
    }
  }

  async update(repository: ReturnType<typeof useCompanySubscriptionStore>): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.id) || !this.canSubmit()) {
      let error = new Error()
      error.setForIncompleteData()
      throw error
    }

    let data = this.getRequestBody()
    let response = await repository.update(this.id, data)

    if (response instanceof CompanySubscription) {
      this.clone(response)
    } else {
      this.convertFromResponse(response)
    }
  }

  async remove(repository: ReturnType<typeof useCompanySubscriptionStore>): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.id)) {
      let error = new Error()
      error.setForIncompleteData()
      throw error
    }

    await repository.remove(this.id)
  }
}
