export interface IPropsSendReminder {
  targetType: string
  targetId: string
  type: string
  recipients: string[]
  directorEmails: string[]
  shareholderEmails: string[]
}

export class PropsSendReminder implements IPropsSendReminder {
  targetType: string = ""
  targetId: string = ""
  type: string = "email"
  recipients: string[] = []
  directorEmails: string[] = []
  shareholderEmails: string[] = []

  constructor(targetType: string, targetId: string, type: string) {
    this.targetType = targetType
    this.targetId = targetId
    this.type = type
  }
}
