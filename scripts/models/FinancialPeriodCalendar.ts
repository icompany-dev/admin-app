export class FinancialPeriodCalendar {
  startDate: string = ""
  endDate: string = ""
  items: FinancialPeriodCalendarItem[] = []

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
      return new FinancialPeriodCalendarItem(d)
    })
  }

  clone(data: FinancialPeriodCalendar) {
    this.startDate = data.startDate
    this.endDate = data.endDate

    if (!Array.isArray(data.items)) {
      return
    }

    this.items = data.items.map((d) => {
      const newItem = new FinancialPeriodCalendarItem()
      newItem.clone(d)

      return newItem
    })
  }
}

export class FinancialPeriodCalendarItem {
  date: string = ""
  fyeEnds: FinancialPeriodCalendarItemCompany[] = []
  circulateDue: FinancialPeriodCalendarItemCompany[] = []
  lodgeDue: FinancialPeriodCalendarItemCompany[] = []

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof FinancialPeriodCalendarItem) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any | null): void {
    this.date = data.date
    this.fyeEnds =
      data.fye_ends && Array.isArray(data.fye_ends)
        ? data.fye_ends.map((d: any) => {
            return new FinancialPeriodCalendarItemCompany(d)
          })
        : []
    this.circulateDue =
      data.circulate_due && Array.isArray(data.circulate_due)
        ? data.circulate_due.map((d: any) => {
            return new FinancialPeriodCalendarItemCompany(d)
          })
        : []
    this.lodgeDue =
      data.lodge_due && Array.isArray(data.lodge_due)
        ? data.lodge_due.map((d: any) => {
            return new FinancialPeriodCalendarItemCompany(d)
          })
        : []
  }

  clone(data: FinancialPeriodCalendarItem): void {
    this.date = data.date
    this.fyeEnds = data.fyeEnds.map((d: any) => {
      return new FinancialPeriodCalendarItemCompany(d)
    })
    this.circulateDue = data.circulateDue.map((d: any) => {
      return new FinancialPeriodCalendarItemCompany(d)
    })
    this.lodgeDue = data.lodgeDue.map((d: any) => {
      return new FinancialPeriodCalendarItemCompany(d)
    })
  }
}

export class FinancialPeriodCalendarItemCompany {
  id: string = ""
  name: string = ""
  isFirst: boolean = false
  incorporatedAt: string = ""
  paidAt: string = ""

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof FinancialPeriodCalendarItemCompany) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.id = data.id ?? ""
    this.name = data.name ?? ""
    this.isFirst = data.is_first ? data.is_first === "1" : false
    this.incorporatedAt = data.incorporated_at ?? ""
    this.paidAt = data.paid_at ?? ""
  }

  clone(data: FinancialPeriodCalendarItemCompany): void {
    this.id = data.id
    this.name = data.name
    this.isFirst = data.isFirst
    this.incorporatedAt = data.incorporatedAt
    this.paidAt = data.paidAt
  }
}
