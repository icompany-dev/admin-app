import { AdminCalendarEvent } from "../models/AdminCalendarEvent"
import { Repository } from "./Repository"

export class AdminCalendarEventRepository extends Repository<AdminCalendarEvent> {
  constructor(
    resourceUrl: string,
    singleResourceUrl: string,
    baseUrl: string,
    getAuthToken: () => string | null | undefined
  ) {
    super(resourceUrl, singleResourceUrl, baseUrl, getAuthToken, AdminCalendarEvent)
  }
}
