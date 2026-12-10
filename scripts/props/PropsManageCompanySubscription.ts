import type { Company } from "../models/Company"
import type { CompanySubscription } from "../models/CompanySubscription"

export interface IPropsManageCompanySubscription {
  company: Company
  subscription: CompanySubscription
}

export class PropsManageCompanySubscription implements IPropsManageCompanySubscription {
  company: Company
  subscription: CompanySubscription

  constructor(company: Company, subscription: CompanySubscription) {
    this.company = company
    this.subscription = subscription
  }
}
