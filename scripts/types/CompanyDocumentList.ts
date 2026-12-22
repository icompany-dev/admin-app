import type { CompanyDocument } from "./CompanyDocument"

export class CompanyDocumentList {
  header: string = ""
  documents: CompanyDocument[] = []

  constructor(header: string, documents: CompanyDocument[]) {
    this.header = header
    this.documents = documents
  }
}
