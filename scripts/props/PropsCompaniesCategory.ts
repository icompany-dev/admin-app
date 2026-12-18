import type { Filter } from "../library/Filter"

export interface IPropsCompaniesCategory {
  startsWith: string
  filter: Filter
  isStrikedOffSwitchOuts: boolean
}

export class PropsCompaniesCategory implements IPropsCompaniesCategory {
  startsWith: string
  filter: Filter
  isStrikedOffSwitchOuts: boolean

  constructor(startsWith: string, filter: Filter, isStrikedOffSwitchOuts: boolean) {
    this.startsWith = startsWith
    this.filter = filter
    this.isStrikedOffSwitchOuts = isStrikedOffSwitchOuts
  }
}
