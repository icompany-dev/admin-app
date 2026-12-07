import { User } from "../models/User"

export class UserContactCard {
  user: User = new User()
  role: string = "" //Here we expect it to be Director / Shareholder / Director & Shareholder / Officer etc

  constructor(user: User, role: string) {
    this.user = new User(user)
    this.role = role
  }
}
