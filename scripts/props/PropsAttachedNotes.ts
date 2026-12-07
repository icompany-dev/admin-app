import type { UserContactCard } from "../types/UserContactCard"

export interface IPropsAttachedNotes {
  target: string
  targetId: string
  isShowEarTab: boolean
  contacts: UserContactCard[]
}

export class PropsAttachedNotes implements IPropsAttachedNotes {
  target: string
  targetId: string
  isShowEarTab: boolean = true
  contacts: UserContactCard[] = []

  constructor(target: string, targetId: string) {
    this.target = target
    this.targetId = targetId
  }
}
