import type { CompanyFinancialPeriod } from "../models/CompanyFinancialPeriod"
import type { CompanyFinancialStatement } from "../models/CompanyFinancialStatement"
import type { CompanyFinancialStatementSetup } from "../models/CompanyFinancialStatementSetup"
import type { MsicCode } from "../models/MsicCode"
import type { MyDataDocument } from "../models/MyDataDocuments"

export interface IPropsFinancialStatementSubmission {
  companyFinancialPeriod: CompanyFinancialPeriod
  companyFinancialStatement: CompanyFinancialStatement
  companyFinancialStatementSetup: CompanyFinancialStatementSetup | null
  mydataDocument: MyDataDocument | null
  msicCodes: MsicCode[]
}

export class PropsFinancialStatementSubmission implements IPropsFinancialStatementSubmission {
  companyFinancialPeriod: CompanyFinancialPeriod
  companyFinancialStatement: CompanyFinancialStatement
  companyFinancialStatementSetup: CompanyFinancialStatementSetup | null
  mydataDocument: MyDataDocument | null
  msicCodes: MsicCode[]

  constructor(
    companyFinancialPeriod: CompanyFinancialPeriod,
    companyFinancialStatement: CompanyFinancialStatement,
    companyFinancialStatementSetup: CompanyFinancialStatementSetup | null,
    mydataDocument: MyDataDocument | null,
    msicCodes: MsicCode[]
  ) {
    this.companyFinancialPeriod = companyFinancialPeriod
    this.companyFinancialStatement = companyFinancialStatement
    this.companyFinancialStatementSetup = companyFinancialStatementSetup
    this.mydataDocument = mydataDocument
    this.msicCodes = msicCodes
  }
}
