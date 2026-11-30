import type { SelectOption } from "../types/SelectOption"

export interface IPropsAddAnnualReturnLodgementToSSM {
  paidAnnualReturnOptions: SelectOption[]
  selectedPaidAnnualReturnId: string
  submissionDate: string
}

export class PropsAddAnnualReturnLodgementToSSM implements IPropsAddAnnualReturnLodgementToSSM {
  paidAnnualReturnOptions: SelectOption[]
  selectedPaidAnnualReturnId: string
  submissionDate: string

  constructor(paidAnnualReturnOptions: SelectOption[], selectedPaidAnnualReturnId: string, submissionDate: string) {
    this.paidAnnualReturnOptions = paidAnnualReturnOptions
    this.selectedPaidAnnualReturnId = selectedPaidAnnualReturnId
    this.submissionDate = submissionDate
  }
}
