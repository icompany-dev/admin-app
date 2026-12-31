import type { Director } from "../models/Director"
import type { MsicCode } from "../models/MsicCode"
import type { MbrsFinancialData } from "../types/financial-statement-xbrl-generator/Mbrs"

export interface IPropsGenerateXBRLForFS {
  fsFileUrl: string
  fsFileName: string
  mappedData: MbrsFinancialData | null
  msicCodes: MsicCode[]
  directors: Director[]
}

export class PropsGenerateXBRLForFS implements IPropsGenerateXBRLForFS {
  fsFileUrl: string
  fsFileName: string
  mappedData: MbrsFinancialData | null
  msicCodes: MsicCode[]
  directors: Director[]

  constructor(
    fsFileUrl: string,
    fsFileName: string,
    mappedData: MbrsFinancialData | null,
    msicCodes: MsicCode[],
    directors: Director[]
  ) {
    this.fsFileUrl = fsFileUrl
    this.fsFileName = fsFileName
    this.mappedData = mappedData
    this.msicCodes = msicCodes
    this.directors = directors
  }
}
