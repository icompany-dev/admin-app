import { Error } from "../library/Error"
import { StringUtil } from "../utils/String"

export class AdminReminder {
  id: string = ""
  userId: string = ""
  targetType: string = ""
  targetId: string = ""
  type: string = "email"
  toSendAt: string = ""
  reminderContent: AdminReminderContent = new AdminReminderContentEmail()
  status: string = "pending"
  failedMessage: string = ""
  sentAt: string = ""
  createdAt: string = ""
  updatedAt: string = ""

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof AdminReminder) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.id = data.id ?? ""
    this.userId = data.user_id ?? ""
    this.targetType = data.target_type ?? ""
    this.targetId = data.target_id ?? ""
    this.type = data.type ?? ""
    this.toSendAt = data.to_send_at ?? ""
    this.reminderContent = data.reminder_content
      ? this.type === "email"
        ? new AdminReminderContentEmail(data.reminder_content)
        : new AdminReminderContentWhatsApp(data.reminder_content)
      : new AdminReminderContentEmail()
    this.status = data.status ?? ""
    this.failedMessage = data.failed_message ?? ""
    this.sentAt = data.sent_at ?? ""
    this.createdAt = data.created_at ?? ""
    this.updatedAt = data.updated_at ?? ""
  }

  clone(data: AdminReminder): void {
    this.id = data.id
    this.userId = data.userId
    this.targetType = data.targetType
    this.targetId = data.targetId
    this.type = data.type
    this.toSendAt = data.toSendAt
    this.reminderContent =
      data.type === "email"
        ? new AdminReminderContentEmail(data.reminderContent)
        : new AdminReminderContentWhatsApp(data.reminderContent)
    this.status = data.status
    this.failedMessage = data.failedMessage
    this.sentAt = data.sentAt
    this.createdAt = data.createdAt
    this.updatedAt = data.updatedAt
  }

  getRequestBody(): object {
    return {
      target_type: this.targetType,
      target_id: this.targetId,
      type: this.type,
      to_send_at: this.toSendAt,
      reminder_content: this.reminderContent.getRequestBody(),
      status: this.status,
    }
  }

  canSubmit(): boolean {
    return (
      !StringUtil.isNullOrEmpty(this.targetType) &&
      !StringUtil.isNullOrEmpty(this.targetId) &&
      this.reminderContent.canSubmit() &&
      !StringUtil.isNullOrEmpty(this.toSendAt) &&
      !StringUtil.isNullOrEmpty(this.type)
    )
  }

  async create(repository: ReturnType<typeof useAdminReminderStore>): Promise<void> {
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

    if (response instanceof AdminReminder) {
      this.clone(response)
    } else {
      this.convertFromResponse(response)
    }
  }

  async update(repository: ReturnType<typeof useAdminReminderStore>): Promise<void> {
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

    if (response instanceof AdminReminder) {
      this.clone(response)
    } else {
      this.convertFromResponse(response)
    }
  }

  async remove(repository: ReturnType<typeof useAdminReminderStore>): Promise<void> {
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
}

export abstract class AdminReminderContent {
  recipients: string[] = []

  abstract convertFromResponse(data: any): void
  abstract clone(data: AdminReminderContent): void
  abstract getRequestBody(): object
  abstract canSubmit(): boolean
}

export class AdminReminderContentEmail extends AdminReminderContent {
  subject: string = ""
  content: string = ""
  fileDetails: string[] = []
  ccEmails: string[] = []
  bccEmails: string[] = []
  signOff: string = ""

  constructor(data: any | null = null) {
    super()

    if (!data) {
      return
    }

    if (data instanceof AdminReminderContentEmail) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.recipients = data.recipients ?? []
    this.subject = data.subject ?? ""
    this.content = data.content ?? ""
    this.fileDetails = data.file_details ?? []
    this.ccEmails = data.cc_emails ?? []
    this.bccEmails = data.bcc_emails ?? []
    this.signOff = data.sign_off ?? ""
  }

  clone(data: AdminReminderContentEmail): void {
    this.recipients = [...data.recipients]
    this.subject = data.subject
    this.content = data.content
    this.fileDetails = data.fileDetails
    this.ccEmails = data.ccEmails
    this.bccEmails = data.bccEmails
    this.signOff = data.signOff
  }

  getRequestBody(): object {
    return {
      recipients: this.recipients,
      email_subject: this.subject,
      email_content: this.content,
      file_details: this.fileDetails,
      cc_emails: this.ccEmails,
      bcc_emails: this.bccEmails,
      email_signoff: this.signOff,
    }
  }

  canSubmit(): boolean {
    return (
      this.recipients.length > 0 && !StringUtil.isNullOrEmpty(this.subject) && !StringUtil.isNullOrEmpty(this.content)
    )
  }
}

export class AdminReminderContentWhatsApp extends AdminReminderContent {
  template: string = ""
  messageComponents: any[] = [] // this has to change to match the type

  constructor(data: any | null = null) {
    super()

    if (!data) {
      return
    }

    if (data instanceof AdminReminderContentWhatsApp) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.recipients = data.recipients ?? []
    this.template = data.subject ?? ""
    this.messageComponents = data.message_components ?? ""
  }

  clone(data: AdminReminderContentWhatsApp): void {
    this.recipients = [...data.recipients]
    this.template = data.template
    this.messageComponents = data.messageComponents
  }

  getRequestBody(): object {
    return {
      recipients: this.recipients,
      template: this.template,
      message_components: this.messageComponents,
    }
  }

  canSubmit(): boolean {
    return this.recipients.length > 0 && !StringUtil.isNullOrEmpty(this.template) && this.messageComponents.length > 0
  }
}
