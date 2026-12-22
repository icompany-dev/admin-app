import type { useCompanyAssignedSecretaryStore } from "~/stores/CompanyAssignedSecretaries"
import { StringUtil } from "../utils/String"
import type { IModel } from "./IModel"
import { Error } from "../library/Error"

export class CompanyAssignedSecretary implements IModel<CompanyAssignedSecretary> {
  id: string = ""
  companyId: string = ""
  name: string = ""
  identificationType: string = ""
  identificationNumber: string = ""
  licenseType: string = ""
  licenseNumber: string = ""
  ssmPccNumber: string = ""
  firmName: string = ""
  race: string = ""
  gender: string = ""
  addressLine1: string = ""
  addressLine2: string = ""
  addressLine3: string = ""
  addressPostcode: string = ""
  addressCity: string = ""
  addressState: string = ""
  addressCountry: string = ""
  dateOfBirth: string = ""
  dateOfAppointment: string = ""
  resignedAt: string = ""
  vacatedAt: string = ""
  status: string = ""
  createdAt: string = ""
  updatedAt: string = ""
  deletedAt: string = ""

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof CompanyAssignedSecretary) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.id = data.id ?? ""
    this.companyId = data.company_id ?? ""
    this.name = data.name ?? ""
    this.identificationType = data.identification_type ?? ""
    this.identificationNumber = data.identification_number ?? ""
    this.licenseType = data.license_type ?? ""
    this.licenseNumber = data.license_number ?? ""
    this.ssmPccNumber = data.ssm_pcc_number ?? ""
    this.firmName = data.firm_name ?? ""
    this.race = data.race ?? ""
    this.gender = data.gender ?? ""
    this.addressLine1 = data.address_line_1 ?? ""
    this.addressLine2 = data.address_line_2 ?? ""
    this.addressLine3 = data.address_line_3 ?? ""
    this.addressPostcode = data.address_postcode ?? ""
    this.addressCity = data.address_city ?? ""
    this.addressState = data.address_state ?? ""
    this.addressCountry = data.address_country ?? ""
    this.dateOfBirth = data.date_of_birth ?? ""
    this.dateOfAppointment = data.date_of_appointment ?? ""
    this.resignedAt = data.resigned_at ?? ""
    this.vacatedAt = data.vacated_at ?? ""
    this.status = data.status ?? ""
    this.createdAt = data.created_at ?? ""
    this.updatedAt = data.updated_at ?? ""
    this.deletedAt = data.deleted_at ?? ""
  }

  clone(data: CompanyAssignedSecretary): void {
    this.id = data.id
    this.companyId = data.companyId
    this.name = data.name
    this.identificationType = data.identificationType
    this.identificationNumber = data.identificationNumber
    this.licenseType = data.licenseType
    this.licenseNumber = data.licenseNumber
    this.ssmPccNumber = data.ssmPccNumber
    this.firmName = data.firmName
    this.race = data.race
    this.gender = data.gender
    this.addressLine1 = data.addressLine1
    this.addressLine2 = data.addressLine2
    this.addressLine3 = data.addressLine3
    this.addressPostcode = data.addressPostcode
    this.addressCity = data.addressCity
    this.addressState = data.addressState
    this.addressCountry = data.addressCountry
    this.dateOfBirth = data.dateOfBirth
    this.dateOfAppointment = data.dateOfAppointment
    this.resignedAt = data.resignedAt
    this.vacatedAt = data.vacatedAt
    this.status = data.status
    this.createdAt = data.createdAt
    this.updatedAt = data.updatedAt
    this.deletedAt = data.deletedAt
  }

  getRequestBody(): object {
    return {
      company_id: this.companyId,
      name: this.name,
      identification_type: this.identificationType,
      identification_number: this.identificationNumber,
      license_type: this.licenseType,
      license_number: this.licenseNumber,
      ssm_pcc_number: this.ssmPccNumber,
      firm_name: this.firmName,
      race: this.race,
      gender: this.gender,
      address_line1: this.addressLine1,
      address_line2: this.addressLine2,
      address_line3: this.addressLine3,
      address_postcode: this.addressPostcode,
      address_city: this.addressCity,
      address_state: this.addressState,
      address_country: this.addressCountry,
      date_of_birth: this.dateOfBirth,
      date_of_appointment: this.dateOfAppointment,
      resigned_at: this.resignedAt,
      vacated_at: this.vacatedAt,
      status: this.status,
    }
  }

  canSubmit(): boolean {
    return (
      !StringUtil.isNullOrEmpty(this.companyId) &&
      !StringUtil.isNullOrEmpty(this.name) &&
      !StringUtil.isNullOrEmpty(this.identificationType) &&
      !StringUtil.isNullOrEmpty(this.identificationNumber) &&
      !StringUtil.isNullOrEmpty(this.licenseType) &&
      !StringUtil.isNullOrEmpty(this.licenseNumber) &&
      !StringUtil.isNullOrEmpty(this.ssmPccNumber)
    )
  }

  async create(repository: ReturnType<typeof useCompanyAssignedSecretaryStore>): Promise<void> {
    if (!this.canSubmit()) {
      let error = new Error()
      error.setForIncompleteData()
      throw error
    }

    let data = this.getRequestBody()
    let response = await repository.create(data)

    if (repository.error !== null) {
      throw repository.error
    }

    if (response instanceof CompanyAssignedSecretary) {
      this.clone(response)
    } else {
      this.convertFromResponse(response)
    }
  }

  async update(repository: ReturnType<typeof useCompanyAssignedSecretaryStore>): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.id) || !this.canSubmit()) {
      let error = new Error()
      error.setForIncompleteData()
      throw error
    }

    let data = this.getRequestBody()
    let response = await repository.update(this.id, data)

    if (repository.error !== null) {
      throw repository.error
    }

    if (response instanceof CompanyAssignedSecretary) {
      this.clone(response)
    } else {
      this.convertFromResponse(response)
    }
  }

  async remove(repository: ReturnType<typeof useCompanyAssignedSecretaryStore>): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.id)) {
      let error = new Error()
      error.setForIncompleteData()
      throw error
    }

    let response = await repository.remove(this.id)

    if (repository.error !== null) {
      throw repository.error
    }
  }

  async resign(repository: ReturnType<typeof useCompanyAssignedSecretaryStore>): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.id) || StringUtil.isNullOrEmpty(this.resignedAt)) {
      let error = new Error()
      error.setForIncompleteData()
      throw error
    }

    let data = {
      status: "resigned",
      resigned_at: this.resignedAt,
    }
    let response = await repository.update(this.id, data)

    if (repository.error !== null) {
      throw repository.error
    }

    if (response instanceof CompanyAssignedSecretary) {
      this.clone(response)
    } else {
      this.convertFromResponse(response)
    }
  }

  async vacate(repository: ReturnType<typeof useCompanyAssignedSecretaryStore>): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.id) || StringUtil.isNullOrEmpty(this.vacatedAt)) {
      let error = new Error()
      error.setForIncompleteData()
      throw error
    }

    let data = {
      status: "vacated",
      vacated_at: this.vacatedAt,
    }
    let response = await repository.update(this.id, data)

    if (repository.error !== null) {
      throw repository.error
    }

    if (response instanceof CompanyAssignedSecretary) {
      this.clone(response)
    } else {
      this.convertFromResponse(response)
    }
  }
}
