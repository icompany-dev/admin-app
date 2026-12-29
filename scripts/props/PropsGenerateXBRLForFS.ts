import type { MbrsFinancialData } from "../types/financial-statement-xbrl-generator/Mbrs"

export interface IPropsGenerateXBRLForFS {
  fsFileUrl: string
  fsFileName: string
  mappedData: MbrsFinancialData | null
}

export class PropsGenerateXBRLForFS implements IPropsGenerateXBRLForFS {
  fsFileUrl: string
  fsFileName: string
  mappedData: MbrsFinancialData | null

  constructor(fsFileUrl: string, fsFileName: string, mappedData: MbrsFinancialData | null) {
    this.fsFileUrl = fsFileUrl
    this.fsFileName = fsFileName
    this.mappedData = mappedData
  }
}
