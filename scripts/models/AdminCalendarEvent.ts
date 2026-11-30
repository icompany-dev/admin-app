import { Error } from "../library/Error"
import { StringUtil } from "../utils/String"

export class AdminCalendarEvent {
  id: string = ""
  userId: string = ""
  startDate: string = ""
  endDate: string = ""
  eventData: any = {}
  createdAt: string = ""
  updatedAt: string = ""
  deletedAt: string = ""

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof AdminCalendarEvent) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.id = data.id ?? ""
    this.userId = data.user_id ?? ""
    this.startDate = data.start_date ?? ""
    this.endDate = data.end_date ?? ""
    this.eventData = data.event_data ?? {}
    this.createdAt = data.created_at ?? ""
    this.updatedAt = data.updated_at ?? ""
    this.deletedAt = data.deleted_at ?? ""
  }

  clone(data: AdminCalendarEvent): void {
    this.id = data.id
    this.userId = data.userId
    this.startDate = data.startDate
    this.endDate = data.endDate
    this.eventData = data.eventData
    this.createdAt = data.createdAt
    this.updatedAt = data.updatedAt
    this.deletedAt = data.deletedAt
  }

  getRequestBody(): object {
    return {
      user_id: this.userId,
      start_date: this.startDate,
      end_date: this.endDate,
      event_data: this.eventData,
    }
  }

  canSubmit(): boolean {
    return (
      !StringUtil.isNullOrEmpty(this.userId) &&
      !StringUtil.isNullOrEmpty(this.startDate) &&
      !StringUtil.isNullOrEmpty(this.endDate)
    )
  }

  async create(repository: ReturnType<typeof useCompanyAnnualReturnRequestStore>): Promise<void> {
    if (!this.canSubmit()) {
      let error = new Error()
      error.setForIncompleteData()
      throw error
    }

    let data = this.getRequestBody()
    let response = await repository.create(data)
    if (!response || repository.error !== null) {
      let error = new Error()
      error.setForCUD()
      throw error
    }

    if (response instanceof AdminCalendarEvent) {
      this.clone(response)
    } else {
      this.convertFromResponse(response)
    }
  }

  async update(repository: ReturnType<typeof useCompanyAnnualReturnRequestStore>): Promise<void> {
    if (!this.canSubmit() || StringUtil.isNullOrEmpty(this.id)) {
      let error = new Error()
      error.setForIncompleteData()
      throw error
    }

    let data = this.getRequestBody()
    let response = await repository.update(this.id, data)
    if (!response || repository.error !== null) {
      let error = new Error()
      error.setForCUD()
      throw error
    }

    if (response instanceof AdminCalendarEvent) {
      this.clone(response)
    } else {
      this.convertFromResponse(response)
    }
  }

  async remove(repository: ReturnType<typeof useCompanyAnnualReturnRequestStore>): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.id)) {
      let error = new Error()
      error.setForIncompleteData()
      throw error
    }

    let response = await repository.remove(this.id)
    if (repository.error !== null) {
      let error = new Error()
      error.setForCUD()
      throw error
    }
  }
}

export class AdminCalendarEventData {
  type: string = ""
  data: any = {}
}
