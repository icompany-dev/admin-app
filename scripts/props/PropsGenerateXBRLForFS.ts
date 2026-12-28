export interface IPropsGenerateXBRLForFS {
  fsFileUrl: string
  fsFileName: string
}

export class PropsGenerateXBRLForFS implements IPropsGenerateXBRLForFS {
  fsFileUrl: string
  fsFileName: string

  constructor(fsFileUrl: string, fsFileName: string) {
    this.fsFileUrl = fsFileUrl
    this.fsFileName = fsFileName
  }
}
