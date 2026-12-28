export interface IPropsCreateNewDocumentRequest {
  companyId: string
}

export class PropsCreateNewDocumentRequest implements IPropsCreateNewDocumentRequest {
  companyId: string

  constructor(companyId: string) {
    this.companyId = companyId
  }
}
