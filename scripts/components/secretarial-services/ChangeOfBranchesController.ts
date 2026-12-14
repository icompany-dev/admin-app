import type { PropsSecretarialServices } from "~/scripts/props/PropsSecretarialServices"
import { SecretarialServicesController } from "./SecretarialServicesController"
import { CompanyAmendmentBranch } from "~/scripts/models/CompanyAmendmentBranch"
import { Company } from "~/scripts/models/Company"
import { StatusConstants } from "~/scripts/constants/Status"
import { StringUtil } from "~/scripts/utils/String"
import { CompanyConstants } from "~/scripts/constants/Company"

export class ChangeOfBranchesController extends SecretarialServicesController<CompanyAmendmentBranch> {
  constructor(props: PropsSecretarialServices, emitEvents: any | null) {
    super(props, CompanyAmendmentBranch, useCompanyAmendmentBranchStore(), emitEvents)
  }

  onApplicationClicked(data: any): void {
    let application = new CompanyAmendmentBranch(data)
    this.router.push({ path: `/services/change-business-branch/${application.id}` })
  }

  applicationDetails(data: any): string {
    let application = new CompanyAmendmentBranch(data)

    if (application.type === "new" || application.type === "add") {
      return `<b>${this.language.isMalay() ? "Cawangan Baharu" : "New Branch"}:</b><br>${application.location?.getMultilineAddress()}`
    }

    if (application.type === "change" || application.type === CompanyConstants.AMENDMENT_BRANCH_TYPE_CHANGE) {
      return `<b>${this.language.isMalay() ? "Kemas Kini Butiran Cawangan" : "Update Branch Details"}:</b><br>${application.location?.getMultilineAddress()}`
    }

    return `
    <b>${this.language.isMalay() ? "Padam Butiran Cawangan" : "Remove Branch Details"}:</b> ${application.location?.getMultilineAddress()}<br>
    `
  }

  companyName(data: any): string {
    let application = new CompanyAmendmentBranch(data)
    return this.company(application).getFullName()
  }

  applicationDate(data: any): string {
    let application = new CompanyAmendmentBranch(data)
    if (!application.paidAt) {
      return this.language.isMalay() ? "Belum Dibayar" : "(Unpaid)"
    }

    return this.time.formatDateTimeFull(application.paidAt)
  }

  applicationStatusClass(data: any): string {
    let application = new CompanyAmendmentBranch(data)
    switch (application.status) {
      case StatusConstants.DRAFT:
        return "draft"
      case StatusConstants.PAID:
        return "info"
      case StatusConstants.NAME_REJECTED:
        return "danger"
      case StatusConstants.APPROVED:
        return "success"
    }

    return "info"
  }

  applicationStatus(data: any): string {
    let application = new CompanyAmendmentBranch(data)
    switch (application.status) {
      case StatusConstants.DRAFT:
        return this.language.isMalay() ? "Belum Dibayar" : "Pending Payment"
      case StatusConstants.PAID:
        return this.language.isMalay() ? "Bayaran Diterima" : "Payment Received"
      case StatusConstants.NAME_REJECTED:
        return this.language.isMalay() ? "Cadangan Nama Ditolak" : "Proposed Branch Rejected"
    }

    return application.status
  }

  company(data: any): Company {
    let application = new CompanyAmendmentBranch(data)
    return new Company(application.company)
  }
}
