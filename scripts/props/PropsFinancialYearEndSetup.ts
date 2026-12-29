import type { Company } from "../models/Company"
import type { CompanyFinancialPeriod } from "../models/CompanyFinancialPeriod"

export interface IPropsFinancialYearSetup {
  companyId: string
  company: Company
  financialPeriods: CompanyFinancialPeriod[]
}

export class PropsFinancialYearSetup implements IPropsFinancialYearSetup {
  companyId: string
  company: Company
  financialPeriods: CompanyFinancialPeriod[]

  constructor(companyId: string, company: Company, financialPeriods: CompanyFinancialPeriod[]) {
    this.companyId = companyId
    this.company = company
    this.financialPeriods = financialPeriods
  }
}
