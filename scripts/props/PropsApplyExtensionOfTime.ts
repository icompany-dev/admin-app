import type { Company } from "../models/Company"

export interface IPropsApplyExtensionOfTime {
  financialPeriodId: string
  fyeStartDate: string
  fyeEndDate: string
  company: Company
}

export class PropsApplyExtensionOfTime implements IPropsApplyExtensionOfTime {
  financialPeriodId: string
  fyeStartDate: string
  fyeEndDate: string
  company: Company

  constructor(financialPeriodId: string, fyeStartDate: string, fyeEndDate: string, company: Company) {
    this.financialPeriodId = financialPeriodId
    this.fyeStartDate = fyeStartDate
    this.fyeEndDate = fyeEndDate
    this.company = company
  }
}
