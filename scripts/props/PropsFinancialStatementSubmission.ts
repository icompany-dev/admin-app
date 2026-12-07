import type { CompanyFinancialPeriod } from "../models/CompanyFinancialPeriod"
import type { CompanyFinancialStatement } from "../models/CompanyFinancialStatement"
import type { CompanyFinancialStatementSetup } from "../models/CompanyFinancialStatementSetup"

export interface IPropsFinancialStatementSubmission {
  companyFinancialPeriod: CompanyFinancialPeriod
  companyFinancialStatement: CompanyFinancialStatement
  companyFinancialStatementSetup: CompanyFinancialStatementSetup | null
}

export class PropsFinancialStatementSubmission implements IPropsFinancialStatementSubmission {
  companyFinancialPeriod: CompanyFinancialPeriod
  companyFinancialStatement: CompanyFinancialStatement
  companyFinancialStatementSetup: CompanyFinancialStatementSetup | null

  constructor(
    companyFinancialPeriod: CompanyFinancialPeriod,
    companyFinancialStatement: CompanyFinancialStatement,
    companyFinancialStatementSetup: CompanyFinancialStatementSetup | null
  ) {
    this.companyFinancialPeriod = companyFinancialPeriod
    this.companyFinancialStatement = companyFinancialStatement
    this.companyFinancialStatementSetup = companyFinancialStatementSetup
  }
}
