import type { UserContactCard } from "../types/UserContactCard"

export interface IPropsLatestNote {
  targetType: string
  targetId: string

  contacts: UserContactCard[]
}

export class PropsLatestNote implements IPropsLatestNote {
  targetType: string
  targetId: string
  contacts: UserContactCard[] = []

  constructor(targetType: string, targetId: string) {
    this.targetType = targetType
    this.targetId = targetId
  }
}
