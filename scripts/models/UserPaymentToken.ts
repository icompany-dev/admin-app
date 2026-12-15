export class UserPaymentToken {
  id: string = ""
  userId: string = ""
  amount: number = 0
  lastTopupDate: string = ""
  createdAt: string = ""
  updatedAt: string = ""

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    if (data instanceof UserPaymentToken) {
      this.clone(data)
    } else {
      this.convertFromResponse(data)
    }
  }

  convertFromResponse(data: any): void {
    this.id = data.id ?? ""
    this.userId = data.user_id ?? ""
    this.amount = data.amount ?? 0
    this.lastTopupDate = data.last_topup_date ?? ""
    this.createdAt = data.created_at ?? ""
    this.updatedAt = data.updated_at ?? ""
  }

  clone(data: UserPaymentToken): void {
    this.id = data.id
    this.userId = data.userId
    this.amount = data.amount
    this.lastTopupDate = data.lastTopupDate
    this.createdAt = data.createdAt
    this.updatedAt = data.updatedAt
  }

  getRequestBody(): object {
    return {
      user_id: this.userId,
      amount: this.amount,
      last_topup_date: this.lastTopupDate,
    }
  }
}
