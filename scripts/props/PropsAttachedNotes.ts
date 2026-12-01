export interface IPropsAttachedNotes {
  target: string
  targetId: string
}

export class PropsAttachedNotes implements IPropsAttachedNotes {
  target: string
  targetId: string

  constructor(target: string, targetId: string) {
    this.target = target
    this.targetId = targetId
  }
}
