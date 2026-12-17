export interface IPropsUploadDocument {
  companyId: string
  canUploadImage: boolean
  canUploadPdf: boolean
  canUploadOnlyOne: boolean
}

export class PropsUploadDocument implements IPropsUploadDocument {
  companyId: string
  canUploadImage: boolean = true
  canUploadPdf: boolean = true
  canUploadOnlyOne: boolean = false

  constructor(companyId: string) {
    this.companyId = companyId
  }
}
