import moment from "moment"

export class AnnualReturnCalendar {
  items: AnnualReturnCalendarItem[] = []
  startDate: string = ""
  endDate: string = ""

  constructor(startDate: string, endDate: string, data: any) {
    this.startDate = startDate
    this.endDate = endDate

    if (data) {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any) {
    if (!Array.isArray(data)) {
      return
    }

    this.items = data.map((d) => {
      return new AnnualReturnCalendarItem(d)
    })
  }

  clone(data: AnnualReturnCalendar) {
    this.startDate = data.startDate
    this.endDate = data.endDate

    if (!Array.isArray(data.items)) {
      return
    }

    this.items = data.items.map((d) => {
      const newItem = new AnnualReturnCalendarItem()
      newItem.clone(d)

      return newItem
    })
  }
}

export class AnnualReturnCalendarItem {
  date: string = ""
  noOfCompanies: number = 0
  totalPaid: number = 0
  companiesPaid: AnnualReturnCalendarItemCompany[] = []
  totalUnpaid: number = 0
  companiesUnpaid: AnnualReturnCalendarItemCompany[] = []

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof AnnualReturnCalendarItem) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.date = data.date ?? ""
    this.noOfCompanies = data.no_of_companies

    if (!data.statistics) {
      this.totalPaid = data.total_paid
      this.companiesPaid = Array.isArray(data.paid)
        ? data.paid.map((d: any) => {
            return new AnnualReturnCalendarItemCompany(d)
          })
        : typeof data.paid === "object"
          ? Object.values(data.paid).map((d: any) => {
              return new AnnualReturnCalendarItemCompany(d)
            })
          : []
      this.totalUnpaid = data.total_not_paid
      this.companiesUnpaid = Array.isArray(data.unpaid)
        ? data.unpaid.map((d: any) => {
            return new AnnualReturnCalendarItemCompany(d)
          })
        : typeof data.unpaid === "object"
          ? Object.values(data.unpaid).map((d: any) => {
              return new AnnualReturnCalendarItemCompany(d)
            })
          : []
    } else {
      this.totalUnpaid = data.statistics.paid ?? 0
      this.totalUnpaid = data.statistics.unpaid ?? 0
      this.companiesPaid = data.details
        .filter((d: any) => {
          return d.status !== "unpaid"
        })
        .map((d: any) => {
          return new AnnualReturnCalendarItemCompany(d)
        })
      this.companiesUnpaid = data.details
        .filter((d: any) => {
          return d.status === "unpaid"
        })
        .map((d: any) => {
          return new AnnualReturnCalendarItemCompany(d)
        })
    }
  }

  clone(data: AnnualReturnCalendarItem): void {
    this.date = data.date
    this.noOfCompanies = data.noOfCompanies
    this.totalPaid = data.totalPaid
    this.companiesPaid = data.companiesPaid
      ? data.companiesPaid.map((d) => {
          return new AnnualReturnCalendarItemCompany(d)
        })
      : []
    this.totalUnpaid = data.totalUnpaid
    this.companiesUnpaid = data.companiesUnpaid
      ? data.companiesUnpaid.map((d) => {
          return new AnnualReturnCalendarItemCompany(d)
        })
      : []
  }
}

export class AnnualReturnCalendarItemCompany {
  id: string = ""
  name: string = ""
  lodgedOn: string = ""
  lodgementDate: string = ""
  lodgementDeadline: string = ""
  paymentReceivedAt: string = ""
  status: string = ""

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof AnnualReturnCalendarItemCompany) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.id = data.id ?? data.company_id
    this.name = data.name ?? data.company_name
    this.lodgedOn = data.lodged_on ?? ""
    this.lodgementDate = data.lodgement_date ?? ""
    this.lodgementDeadline = data.lodgement_deadline ?? ""
    this.paymentReceivedAt = data.payment_received_at ?? ""
    this.status = data.status ?? ""
  }

  clone(data: AnnualReturnCalendarItemCompany): void {
    this.id = data.id
    this.name = data.name
    this.lodgedOn = data.lodgedOn
    this.lodgementDate = data.lodgementDate
    this.lodgementDeadline = data.lodgementDeadline
    this.paymentReceivedAt = data.paymentReceivedAt
    this.status = data.status
  }
}
