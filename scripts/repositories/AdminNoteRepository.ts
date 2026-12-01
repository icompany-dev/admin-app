import { AdminNote } from "../models/AdminNote"
import { Repository } from "./Repository"

export class AdminNoteRepository extends Repository<AdminNote> {
  constructor(
    resourceUrl: string,
    singleResourceUrl: string,
    baseUrl: string,
    getAuthToken: () => string | null | undefined
  ) {
    super(resourceUrl, singleResourceUrl, baseUrl, getAuthToken, AdminNote)
  }
}
