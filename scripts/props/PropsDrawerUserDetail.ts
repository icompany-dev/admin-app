import type { User } from "../models/User"

export interface IPropsDrawerUserDetail {
  user: User
}

export class PropsDrawerUserDetail implements IPropsDrawerUserDetail {
  user: User

  constructor(user: User) {
    this.user = user
  }
}
