import type { PropsSecretarialServices } from "~/scripts/props/PropsSecretarialServices"
import { SecretarialServicesController } from "./SecretarialServicesController"
import { CompanyBankAccountClosure } from "~/scripts/models/CompanyBankAccountClosure"
import { Company } from "~/scripts/models/Company"
import { StatusConstants } from "~/scripts/constants/Status"
import { StringUtil } from "~/scripts/utils/String"
import { Filter } from "~/scripts/library/Filter"

export class BankAccountClosuresController extends SecretarialServicesController<CompanyBankAccountClosure> {
  constructor(props: PropsSecretarialServices, emitEvents: any | null) {
    super(props, CompanyBankAccountClosure, useCompanyBankAccountClosureStore(), emitEvents)
  }

  onApplicationClicked(data: any): void {
    let application = new CompanyBankAccountClosure(data)
    this.router.push({ path: `/services/close-bank-account/${application.id}` })
  }

  companyName(data: any): string {
    let application = new CompanyBankAccountClosure(data)
    return this.company(application).getFullName()
  }

  applicationDetails(data: any): string {
    let application = new CompanyBankAccountClosure(data)
    return `
      <b>Bank:</b> ${application.bankName}<br>
      <b>${this.language.isMalay() ? "Cawangan" : "Branch"}:</b> ${application.bankBranch}
    `
  }

  applicationDate(data: any): string {
    let application = new CompanyBankAccountClosure(data)
    if (!application.paidAt) {
      return this.language.isMalay() ? "Belum Dibayar" : "(Unpaid)"
    }

    return this.time.formatDateTimeFull(application.paidAt)
  }

  applicationStatusClass(data: any): string {
    let application = new CompanyBankAccountClosure(data)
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
    let application = new CompanyBankAccountClosure(data)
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
    let application = new CompanyBankAccountClosure(data)
    return new Company(application.company)
  }

  override get filter(): Filter {
    let filter = new Filter()
    filter.take = 20
    filter.takeAll = false
    filter.sortOrder = "desc"
    filter.orderBy = "created_at"
    filter.includeTestAccount = this.isIncludeDemo.value
    filter.statuses = [
      StatusConstants.READY,
      StatusConstants.PAID,
      StatusConstants.CONFIRMED,
      StatusConstants.STAMPING,
      StatusConstants.SHIPPED,
      StatusConstants.APPROVED,
      StatusConstants.REJECTED,
      StatusConstants.SUBMITTED,
      StatusConstants.COMPLETED,
    ]
    let dayjs = useDayjs()
    filter.startDate = dayjs().subtract(3, "weeks").startOf("day").format("YYYY-MM-DD")

    if (!this.isShowPaidOnly.value) {
      filter.statuses.push(StatusConstants.DRAFT)
      filter.statuses.push(StatusConstants.PENDING)
    }

    if (!StringUtil.isNullOrEmpty(this.searchText.value)) {
      filter.searchText = this.searchText.value
    }

    return filter
  }
}
