export class BOCalendar {
  items: BOCalendarItem[] = []
  startDate: string = ""
  endDate: string = ""

  constructor(startDate: string, endDate: string, data: any) {
    this.startDate = startDate
    this.endDate = endDate

    if (data) {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    if (!Array.isArray(data)) {
      return
    }

    this.items = data.map((d) => {
      return new BOCalendarItem(d)
    })
  }

  clone(data: BOCalendar): void {
    this.startDate = data.startDate
    this.endDate = data.endDate
    this.items = data.items.map((d: any) => {
      return new BOCalendarItem(d)
    })
  }
}

export class BOCalendarItem {
  date: string = ""
  companies: BOCalendarItemCompany[] = []

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof BOCalendarItem) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.date = data.date
    this.companies =
      data.companies && Array.isArray(data.companies)
        ? data.companies.map((d: any) => {
            return new BOCalendarItemCompany(d)
          })
        : []
  }

  clone(data: BOCalendarItem): void {
    this.date = data.date
    this.companies = data.companies.map((d: BOCalendarItemCompany) => {
      return new BOCalendarItemCompany(d)
    })
  }
}

export class BOCalendarItemCompany {
  id: string = ""
  name: string = ""
  incorporatedAt: string = ""
  lastDateToSubmit: string = ""
  isCompleted: string = ""
  completedAt: string = ""
  reminderDate: string = ""

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof BOCalendarItemCompany) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.id = data.id ?? ""
    this.name = data.name ?? ""
    this.incorporatedAt = data.incorporated_at ?? ""
    this.lastDateToSubmit = data.last_date_to_submit ?? ""
    this.isCompleted = data.is_completed ?? ""
    this.completedAt = data.completed_at ?? ""
    this.reminderDate = data.reminder_date ?? ""
  }

  clone(data: BOCalendarItemCompany): void {
    this.id = data.id
    this.name = data.name
    this.incorporatedAt = data.incorporatedAt
    this.lastDateToSubmit = data.lastDateToSubmit
    this.isCompleted = data.isCompleted
    this.completedAt = data.completedAt
    this.reminderDate = data.reminderDate
  }
}
