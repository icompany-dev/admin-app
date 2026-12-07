import { Error } from "../library/Error"
import { StringUtil } from "../utils/String"

export class AdminEmail {
  recipients: string[] = []
  ccEmails: string[] = []
  bccEmails: string[] = []
  subject: string = ""
  content: string = ""
  fileAttachments: EmailAttachment[] = []
  signOff: string = "<b>Best Wishes</b><br>iCompany Team"

  constructor(data: any | null = null) {
    //
  }

  convertFromResponse(data: any): void {
    this.recipients = data.recipients ?? []
    this.subject = data.subject ?? ""
    this.content = data.content ?? ""
    this.fileAttachments =
      data.file_details && Array.isArray(data.file_details)
        ? data.file_details.map((d: any) => {
            return new EmailAttachment(d)
          })
        : []
    this.signOff = data.sign_off ?? ""
  }

  clone(data: AdminEmail): void {
    this.recipients = data.recipients
    this.subject = data.subject
    this.content = data.content
    this.fileAttachments = data.fileAttachments.map((d: any) => {
      return new EmailAttachment(d)
    })
    this.signOff = data.signOff
  }

  getRequestBody(): object {
    let data = {
      recipients: this.recipients,
      cc_emails: this.ccEmails,
      bcc_emails: this.bccEmails,
      subject: this.subject,
      content: this.content,
      file_details: this.fileAttachments.map((d: EmailAttachment) => {
        return d.getRequestBody()
      }),
      sign_off: this.signOff,
    }

    return data
  }

  canSubmit(): boolean {
    if (this.fileAttachments.length > 0) {
      let canSubmit = this.fileAttachments.every((d: EmailAttachment) => {
        return d.canSubmit()
      })

      if (!canSubmit) {
        return false
      }
    }

    return (
      this.recipients.length > 0 && !StringUtil.isNullOrEmpty(this.subject) && !StringUtil.isNullOrEmpty(this.content)
    )
  }

  async sendEmail(repository: ReturnType<typeof useAdminEmailStore>): Promise<void> {
    if (!this.canSubmit()) {
      let error = new Error()
      error.setForIncompleteData()
      error.message = "Ensure that there is at least one recipient, the Subject and Content cannot be empty."
      throw error
    }

    let data = this.getRequestBody()
    await repository.sendEmail(data)

    if (repository.error !== null) {
      throw repository.error
    }
  }
}

export class EmailAttachment {
  url: string = ""
  fileName: string = ""
  mimeType: string = ""

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof EmailAttachment) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.url = data.url ?? ""
    this.fileName = data.file_name ?? ""
    this.mimeType = data.mime_type ?? ""
  }

  clone(data: EmailAttachment): void {
    this.url = data.url
    this.fileName = data.fileName
    this.mimeType = data.mimeType
  }

  getRequestBody(): object {
    return {
      url: this.url,
      file_name: this.fileName,
      mime_type: this.mimeType,
    }
  }

  canSubmit(): boolean {
    return (
      !StringUtil.isNullOrEmpty(this.url) &&
      !StringUtil.isNullOrEmpty(this.fileName) &&
      !StringUtil.isNullOrEmpty(this.mimeType)
    )
  }
}
