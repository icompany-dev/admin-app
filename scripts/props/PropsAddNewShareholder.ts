export interface IPropsAddNewShareholder {
  companyId: string
  companyName: string
  directorEmails: string[]
  shareholderEmails: string[]
}

export class PropsAddNewShareholder implements IPropsAddNewShareholder {
  companyId: string
  companyName: string
  directorEmails: string[]
  shareholderEmails: string[]

  constructor(companyId: string, companyName: string, directorEmails: string[], shareholderEmails: string[]) {
    this.companyId = companyId
    this.companyName = companyName
    this.directorEmails = directorEmails
    this.shareholderEmails = shareholderEmails
  }
}
