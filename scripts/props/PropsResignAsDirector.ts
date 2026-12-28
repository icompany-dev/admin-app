import type { Director } from "../models/Director"

export interface IPropsResignAsDirector {
  companyId: string
  director: Director
}

export class PropsResignAsDirector implements IPropsResignAsDirector {
  companyId: string
  director: Director

  constructor(companyId: string, director: Director) {
    this.companyId = companyId
    this.director = director
  }
}
