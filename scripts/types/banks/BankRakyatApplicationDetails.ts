import type { BankRakyatAuthorisedGroup } from "~/scripts/types/banks/BankRakyatAuthorisedGroup"

export class BankRakyatApplicationDetails {
  bankRakyatAuthorisedGroups: BankRakyatAuthorisedGroup[] = []
  amountAuthorised: number = 0

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    Object.assign(this, data)
  }
}
