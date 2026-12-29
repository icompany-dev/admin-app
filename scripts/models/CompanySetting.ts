import _ from "lodash"
import type { IModel } from "./IModel"
import { StringUtil } from "../utils/String"
import { Error } from "../library/Error"

export class CompanySetting implements IModel<CompanySetting> {
  id: string = ""
  annualReturnDay: number | null = null
  annualReturnMonth: number | null = null
  auditDay: number | null = null
  auditMonth: number | null = null
  epfNumber: string | null = null
  taxCodeNumber: string | null = null
  epf: object | null = null
  socso: object | null = null
  tax: CompanySettingTaxDetails | null = null
  trademark: object | null = null
  isPrnRequired: boolean = true
  hasCommonSeal: boolean = false

  createdAt: string | null = null
  updatedAt: string | null = null

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof CompanySetting) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.id = data.id
    this.annualReturnDay = data.annual_return_day ?? null
    this.annualReturnMonth = data.annual_return_month ?? null
    this.auditDay = data.audit_day ?? null
    this.auditMonth = data.audit_month ?? null
    this.epfNumber = data.epf_number ?? null
    this.taxCodeNumber = data.tax_code_number ?? null
    this.epf = data.epf ? _.cloneDeep(data.epf) : null
    this.socso = data.socso ? _.cloneDeep(data.socso) : null
    this.tax = data.tax ? new CompanySettingTaxDetails(data.tax) : null
    this.trademark = data.trademark
    this.isPrnRequired = data.is_prn_required ?? false
    this.hasCommonSeal = data.has_common_seal ? data.has_common_seal === 1 : false

    this.createdAt = data.created_at
    this.updatedAt = data.updated_at
  }

  clone(data: CompanySetting): void {
    this.id = data.id
    this.annualReturnDay = data.annualReturnDay
    this.annualReturnMonth = data.annualReturnMonth
    this.auditDay = data.auditDay
    this.auditMonth = data.auditMonth
    this.epfNumber = data.epfNumber
    this.taxCodeNumber = data.taxCodeNumber
    this.epf = data.epf ? _.cloneDeep(data.epf) : null
    this.socso = data.socso ? _.cloneDeep(data.socso) : null
    this.tax = data.tax ? new CompanySettingTaxDetails(data.tax) : null
    this.trademark = data.trademark
    this.isPrnRequired = data.isPrnRequired
    this.hasCommonSeal = data.hasCommonSeal

    this.createdAt = data.createdAt
    this.updatedAt = data.updatedAt
  }

  getRequestBody(): object {
    // At the moment, we don't allow the users to change the values here
    return {
      // annual_return_day: this.annualReturnDay,
      // annual_return_month: this.annualReturnMonth,
      // audit_day: this.auditDay,
      // audit_month: this.auditMonth,
      // epf_number: this.epfNumber,
      // tax_code_number: this.taxCodeNumber,
      // epf: this.epf,
      // socso: this.socso,
      tax: this.tax?.getRequestBody() ?? null,
      // trademark: this.trademark,
      // is_prn_required: this.isPrnRequired,
      has_common_seal: this.hasCommonSeal,
    }
  }

  async update(repository: ReturnType<typeof useCompanySettingStore>): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.id)) {
      let error = new Error()
      error.setForIncompleteData()
      throw error
    }

    let data = this.getRequestBody()
    let response = await repository.update(this.id, data)

    if (repository.error !== null) {
      throw repository.error
    }

    if (response) {
      this.clone(response)
    }
  }
}

export class CompanySettingTaxDetails {
  incomeTaxNo: string = ""
  employerTaxNo: string = ""
  branch: string = ""
  address: string = ""

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof CompanySettingTaxDetails) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.incomeTaxNo = data.income_tax_no ?? ""
    this.employerTaxNo = data.employer_tax_no ?? ""
    this.branch = data.branch ?? ""
    this.address = data.address ?? ""
  }

  clone(data: CompanySettingTaxDetails): void {
    this.incomeTaxNo = data.incomeTaxNo
    this.employerTaxNo = data.employerTaxNo
    this.branch = data.branch
    this.address = data.address
  }

  getRequestBody(): object {
    return {
      income_tax_no: this.incomeTaxNo,
      employer_tax_no: this.employerTaxNo,
      branch: this.branch,
      address: this.address,
    }
  }
}
