import type { IReadOnly } from "./IReadOnly"

export class TransactionHistory implements IReadOnly<TransactionHistory> {
  id: string = ""
  refNo: string = ""
  services: string[] = []
  payee: string = ""
  paymentDate: string = ""
  isOrder: boolean = true // this is for receipt purposes
  targets: TransactionHistoryTarget[] = []

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof TransactionHistory) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.id = data.id
    this.refNo = data.ref_no ?? ""
    this.services = data.service_description
    this.payee = data.payee
    this.paymentDate = data.payment_date
    this.isOrder = data.is_order
    this.targets =
      data.targets && Array.isArray(data.targets)
        ? data.targets.map((d: any) => {
            return new TransactionHistoryTarget(d)
          })
        : []
  }

  clone(data: TransactionHistory): void {
    this.id = data.id
    this.refNo = data.refNo
    this.services = data.services
    this.payee = data.payee
    this.paymentDate = data.paymentDate
    this.isOrder = data.isOrder
    this.targets = data.targets.map((d: any) => {
      return new TransactionHistoryTarget(d)
    })
  }
}

export class TransactionHistoryTarget {
  type: string = ""
  id: string = ""

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof TransactionHistoryTarget) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.type = data.target ?? ""
    this.id = data.target_id ?? ""
  }

  clone(data: TransactionHistoryTarget): void {
    this.type = data.type
    this.id = data.id
  }
}
