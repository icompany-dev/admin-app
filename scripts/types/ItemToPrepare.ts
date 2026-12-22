import { type PartialObject } from "lodash"

export class ItemToPrepare {
  name: string = ""
  badges: string[] = []

  // download sections
  url: string = ""
  downloadedOnce: boolean = false
  isLoading: boolean = false

  // Other action trigger
  actionId: string = ""

  constructor(data: PartialObject<ItemToPrepare> | null = null) {
    if (!data) {
      return
    }

    Object.assign(this, data)
  }
}
