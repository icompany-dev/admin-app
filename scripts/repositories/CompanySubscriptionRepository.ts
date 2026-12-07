import { CompanySubscription } from "../models/CompanySubscription"
import { Repository } from "./Repository"

export class CompanySubscriptionRepository extends Repository<CompanySubscription> {
  constructor(
    resourceUrl: string,
    singleResourceUrl: string,
    baseUrl: string,
    getAuthToken: () => string | null | undefined
  ) {
    super(resourceUrl, singleResourceUrl, baseUrl, getAuthToken, CompanySubscription)
  }
}
