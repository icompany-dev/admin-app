import _ from "lodash"
import { Error } from "../library/Error"
import { StringUtil } from "../utils/String"
import { Application } from "./Application"
import { Bank } from "./Bank"
import { BankBranch } from "./BankBranch"
import { CompanyBankSignatory } from "./CompanyBankSignatory"
import type { IModelApplication } from "./IModelApplication"
import { OnlineBanking } from "../types/banks/OnlineBanking"
import { AllianceBankApplicationDetails } from "../types/banks/AllianceBankApplicationDetails"
import { AffinBankApplicationDetails } from "../types/banks/AffinBankApplicationDetails"
import { BankRakyatApplicationDetails } from "../types/banks/BankRakyatApplicationDetails"
import { PublicBankApplicationDetails } from "../types/banks/PublicBankApplicationDetails"
import { CimbBankApplicationDetails } from "../types/banks/CimbBankApplicationDetails"

export class CompanyBankAccountOpening
  extends Application
  implements IModelApplication<CompanyBankAccountOpening, ReturnType<typeof useCompanyBankAccountOpeningStore>>
{
  type: string = ""
  bankId: string = ""
  bank: Bank = new Bank()
  bankBranchId: string = ""
  bankBranch: BankBranch = new BankBranch()
  signatories: CompanyBankSignatory[] = []
  metaData: any = {}
  requirements: any = []

  onlineBanking: OnlineBanking[] = []
  signatoryType: string = "anyone"
  resolutionDate: string = ""

  allianceBankApplicationDetails: AllianceBankApplicationDetails | null = null
  affinBankApplicationDetails: AffinBankApplicationDetails | null = null
  bankRakyatApplicationDetails: BankRakyatApplicationDetails | null = null
  publicBankApplicationDetails: PublicBankApplicationDetails | null = null
  cimbBankApplicationDetails: CimbBankApplicationDetails | null = null

  constructor(data: any | null = null) {
    super()

    if (!data) {
      return
    }

    if (data instanceof CompanyBankAccountOpening) {
      this.cloneDetails(data)
    } else {
      this.convertFromResponseDetails(data)
    }
  }

  convertFromResponseDetails(data: any): void {
    super.convertFromResponse(data)
    this.type = data.type ?? ""
    this.bankId = data.bank_id ?? ""
    this.bank = new Bank(data.bank)
    this.bankBranchId = data.bank_branch?.id ?? ""
    this.bankBranch = new BankBranch(data.bank_branch)
    this.signatories =
      data.signatories && Array.isArray(data.signatories)
        ? data.signatories.map((d: any) => {
            return new CompanyBankSignatory(d)
          })
        : []
    this.metaData = _.cloneDeep(data.meta_data ?? {})

    if (this.metaData.location_id == null && data.location_id != null) {
      this.metaData.location_id = data.location_id
    }
    this.requirements = data.requirements ? JSON.parse(JSON.stringify(data.requirements)) : []

    if (data.meta_data) {
      if (data.meta_data.online_banking && Array.isArray(data.meta_data.online_banking)) {
        this.onlineBanking = data.meta_data.online_banking.map((d: any) => {
          return new OnlineBanking(d)
        })
      }

      if (data.meta_data.type) {
        this.signatoryType = data.meta_data.type
      }

      if (data.meta_data.alliance_bank_details) {
        this.allianceBankApplicationDetails = new AllianceBankApplicationDetails(data.meta_data.alliance_bank_details)
      }

      if (data.meta_data.affin_bank_details) {
        this.affinBankApplicationDetails = new AffinBankApplicationDetails(data.meta_data.affin_bank_details)
      }

      if (data.meta_data.bank_rakyat_details) {
        this.bankRakyatApplicationDetails = new BankRakyatApplicationDetails(data.meta_data.bank_rakyat_details)
      }

      if (data.meta_data.public_bank_details) {
        this.publicBankApplicationDetails = new PublicBankApplicationDetails(data.meta_data.public_bank_details)
      }

      if (data.meta_data.cimb_bank_details) {
        this.cimbBankApplicationDetails = new CimbBankApplicationDetails(data.meta_data.cimb_bank_details)
      }
    }
  }

  cloneDetails(data: CompanyBankAccountOpening): void {
    super.clone(data)
    this.type = data.type
    this.bankId = data.bankId
    this.bank = new Bank(data.bank)
    this.bankBranchId = data.bankBranchId
    this.bankBranch = new BankBranch(data.bankBranch)
    this.signatories = data.signatories.map((d: any) => {
      return new CompanyBankSignatory(d)
    })
    this.requirements = data.requirements
    this.metaData = _.cloneDeep(data.metaData)
    this.onlineBanking = data.onlineBanking.map((d: any) => {
      return new OnlineBanking(d)
    })
    this.signatoryType = data.signatoryType
    this.allianceBankApplicationDetails =
      data.allianceBankApplicationDetails !== null
        ? new AllianceBankApplicationDetails(data.allianceBankApplicationDetails)
        : null

    this.affinBankApplicationDetails =
      data.affinBankApplicationDetails !== null
        ? new AffinBankApplicationDetails(data.affinBankApplicationDetails)
        : null

    this.bankRakyatApplicationDetails =
      data.bankRakyatApplicationDetails !== null
        ? new BankRakyatApplicationDetails(data.bankRakyatApplicationDetails)
        : null

    this.publicBankApplicationDetails =
      data.publicBankApplicationDetails !== null
        ? new PublicBankApplicationDetails(data.publicBankApplicationDetails)
        : null

    this.cimbBankApplicationDetails =
      data.cimbBankApplicationDetails !== null ? new CimbBankApplicationDetails(data.cimbBankApplicationDetails) : null

    this.resolutionDate = data.resolutionDate
  }

  getRequestBody(): object {
    return {
      company_id: this.companyId,
      type: this.type,
      bank_id: this.bankId,
      bank_branch_id: this.bankBranchId,
      signatories: this.signatories.map((s: CompanyBankSignatory) => {
        return s.getRequestBody()
      }),
      meta_data: {
        type: this.signatoryType,
        online_banking: this.onlineBanking,
        ...(this.metaData.location_id != null && {
          location_id: this.metaData.location_id,
        }),
        ...(this.allianceBankApplicationDetails !== null && {
          alliance_bank_details: this.allianceBankApplicationDetails,
        }),
        ...(this.affinBankApplicationDetails !== null && {
          affin_bank_details: this.affinBankApplicationDetails,
        }),
        ...(this.bankRakyatApplicationDetails !== null && {
          bank_rakyat_details: this.bankRakyatApplicationDetails,
        }),
        ...(this.publicBankApplicationDetails !== null && {
          public_bank_details: this.publicBankApplicationDetails,
        }),
        ...(this.cimbBankApplicationDetails !== null && {
          cimb_bank_details: this.cimbBankApplicationDetails,
        }),
      },
      requirements: this.requirements,
      status: this.status,
      document_date: this.documentDate,
      location_id: this.locationId,
    }
  }

  canSubmit(): boolean {
    return !StringUtil.isNullOrEmpty(this.companyId) && !StringUtil.isNullOrEmpty(this.bankId)
  }

  async create(repository: ReturnType<typeof useCompanyBankAccountOpeningStore>): Promise<void> {
    if (!this.canSubmit()) {
      let error: Error = new Error()
      error.setForIncompleteData()
    }

    let data = this.getRequestBody()
    const response = await repository.create(data)
    if (repository.error) {
      let error: Error = new Error()
      error.setForCUD()
      throw error
    }

    this.convertFromResponseDetails(response)
  }

  async update(repository: ReturnType<typeof useCompanyBankAccountOpeningStore>): Promise<void> {
    if (!this.canSubmit() || StringUtil.isNullOrEmpty(this.id)) {
      let error: Error = new Error()
      error.setForIncompleteData()
      throw error
    }

    let data = this.getRequestBody()
    const response = await repository.update(this.id, data)
    if (repository.error) {
      let error: Error = new Error()
      error.setForCUD()
      throw error
    }

    this.convertFromResponseDetails(response)
  }

  async addBankAccountNumber(
    bankAccountNumber: string,
    repository: ReturnType<typeof useCompanyBankAccountOpeningStore>
  ): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.id)) {
      let error: Error = new Error()
      error.setForIncompleteData()
      throw error
    }

    const response = await repository.addBankAccountNumber(this.id, bankAccountNumber)
    if (repository.error) {
      let error: Error = new Error()
      error.setForCUD()
      throw error
    }

    this.convertFromResponseDetails(response)
  }

  async remove(repository: ReturnType<typeof useCompanyBankAccountOpeningStore>): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.id)) {
      let error: Error = new Error()
      error.setForIncompleteData()
      throw error
    }

    const response = await repository.remove(this.id)
    if (repository.error) {
      let error: Error = new Error()
      error.setForCUD()
      throw error
    }

    return response
  }

  get documentDateForInput(): string {
    if (!this.documentDate) {
      return ""
    }

    const date = this.documentDate.trim().split(/[T ]/)[0]
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return ""
    }

    const parsedDate = new Date(date)
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
      return ""
    }

    return date
  }

  get bankDocumentDateLabel(): string {
    const date = this.documentDateForInput
    if (!date) {
      return "To be determined"
    }

    const dayjs = useDayjs()
    return dayjs(date).locale("en").format("D MMMM YYYY")
  }
}
