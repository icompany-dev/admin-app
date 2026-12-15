import type { PropsSecretarialServices } from "~/scripts/props/PropsSecretarialServices"
import { SecretarialServicesController } from "./SecretarialServicesController"
import { CompanyStrikingOffResolution } from "~/scripts/models/CompanyStrikingOffResolution"
import { Company } from "~/scripts/models/Company"
import { StatusConstants } from "~/scripts/constants/Status"

export class StrikingOffsController extends SecretarialServicesController<CompanyStrikingOffResolution> {
  constructor(props: PropsSecretarialServices, emitEvents: any | null) {
    super(props, CompanyStrikingOffResolution, useCompanyStrikingOffResolutionStore(), emitEvents)

    this.isShowDetails.value = false
  }

  onApplicationClicked(data: any): void {
    let application = new CompanyStrikingOffResolution(data)
    this.router.push({ path: `/services/striking-off/${application.id}` })
  }

  companyName(data: any): string {
    let application = new CompanyStrikingOffResolution(data)
    return this.company(application).getFullName()
  }

  applicationDetails(data: any): string {
    let application = new CompanyStrikingOffResolution(data)
    return `
      <b>SSM4U ID:</b> ${application.ssmForYouId}<br>
      <b>SSM4U Password:</b> ${application.ssmForYouPassword}<br>
    `
  }

  applicationDate(data: any): string {
    let application = new CompanyStrikingOffResolution(data)
    if (!application.paidAt) {
      if (application.status !== "draft" && application.status !== "pending") {
        return this.language.isMalay() ? "Bayaran telah diterima" : "Payment Received"
      }

      return this.language.isMalay() ? "Belum Dibayar" : "(Unpaid)"
    }

    return this.time.formatDateTimeFull(application.paidAt)
  }

  applicationStatusClass(data: any): string {
    let application = new CompanyStrikingOffResolution(data)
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
    let application = new CompanyStrikingOffResolution(data)
    switch (application.status) {
      case StatusConstants.DRAFT:
        return this.language.isMalay() ? "Belum Dibayar" : "Pending Payment"
      case StatusConstants.PAID:
        return this.language.isMalay() ? "Bayaran Diterima" : "Payment Received"
      case StatusConstants.READY:
        return this.language.isMalay() ? "Permohonan Sedia" : "Application Ready"
      case StatusConstants.NAME_REJECTED:
        return this.language.isMalay() ? "Cadangan Nama Ditolak" : "Proposed Name Rejected"
    }

    return application.status
  }

  company(data: any): Company {
    let application = new CompanyStrikingOffResolution(data)
    return new Company(application.company)
  }
}
