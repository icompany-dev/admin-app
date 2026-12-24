import type { CompanyAssignedSecretary } from "../models/CompanyAssignedSecretary"

export interface IPropsCompanyAssignedSecretary {
  companyId: string
  assignedSecretary: CompanyAssignedSecretary
}

export class PropsCompanyAssignedSecretary implements IPropsCompanyAssignedSecretary {
  companyId: string
  assignedSecretary: CompanyAssignedSecretary

  constructor(companyId: string, assignedSecretary: CompanyAssignedSecretary) {
    this.companyId = companyId
    this.assignedSecretary = assignedSecretary
  }
}
