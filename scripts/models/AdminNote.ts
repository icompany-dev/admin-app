import _ from "lodash"
import { User } from "./User"
import { StringUtil } from "../utils/String"
import { Error } from "../library/Error"

export class AdminNote {
  id: string = ""
  note: string = ""
  target: string = ""
  targetId: string = ""
  respondToNoteId: string = ""
  metaData: any = {}
  author: User = new User()
  replies: AdminNote[] = []
  parentNote: AdminNote | null = null
  createdAt: string = ""
  updatedAt: string = ""

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof AdminNote) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.id = data.id
    this.note = data.note
    this.target = data.target_type
    this.targetId = data.target_id
    this.respondToNoteId = data.respond_to_note_id
    this.metaData = data.meta_data ? _.cloneDeep(data.meta_data) : {}
    this.author = new User(data.author)
    this.replies =
      data.replies && Array.isArray(data.replies)
        ? data.replies.map((d: any) => {
            return new AdminNote(d)
          })
        : []
    this.parentNote = data.parent_note ? new AdminNote(data.parent_note) : null
    this.createdAt = data.created_at
    this.updatedAt = data.updated_at
  }

  clone(data: AdminNote): void {
    this.id = data.id
    this.note = data.note
    this.target = data.target
    this.targetId = data.targetId
    this.respondToNoteId = data.respondToNoteId
    this.metaData = _.cloneDeep(data.metaData)
    this.author = data.author
    this.replies = data.replies.map((d: AdminNote) => {
      return new AdminNote(d)
    })
    this.parentNote = data.parentNote ? new AdminNote(data.parentNote) : null
    this.createdAt = data.createdAt
    this.updatedAt = data.updatedAt
  }

  getRequestBody(): object {
    let cleanNote = StringUtil.nl2br(this.note).trim()
    return {
      target_type: this.target,
      target_id: this.targetId,
      note: cleanNote,
      respond_to_note_id: this.respondToNoteId,
      meta_data: this.metaData,
    }
  }

  canSubmit(): boolean {
    return (
      !StringUtil.isNullOrEmpty(this.target) &&
      !StringUtil.isNullOrEmpty(this.targetId) &&
      !StringUtil.isNullOrEmpty(this.note)
    )
  }

  async create(repository: ReturnType<typeof useAdminNoteStore>): Promise<void> {
    if (!this.canSubmit()) {
      let error = new Error()
      error.setForIncompleteData()
      throw error
    }

    let data = this.getRequestBody()
    let response = await repository.create(data)

    if (repository.error !== null) {
      throw repository.error
    }

    if (response instanceof AdminNote) {
      this.clone(response)
    } else {
      this.convertFromResponse(response)
    }
  }

  async update(repository: ReturnType<typeof useAdminNoteStore>): Promise<void> {
    if (!this.canSubmit() || StringUtil.isNullOrEmpty(this.id)) {
      let error = new Error()
      error.setForIncompleteData()
      throw error
    }

    let data = this.getRequestBody()
    let response = await repository.update(this.id, data)

    if (repository.error !== null) {
      throw repository.error
    }

    if (response instanceof AdminNote) {
      this.clone(response)
    } else {
      this.convertFromResponse(response)
    }
  }

  async remove(repository: ReturnType<typeof useAdminNoteStore>): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.id)) {
      let error = new Error()
      error.setForIncompleteData()
      throw error
    }

    await repository.remove(this.id)
    if (repository.error !== null) {
      throw repository.error
    }
  }

  get isEdited(): boolean {
    return this.createdAt !== this.updatedAt
  }
}
