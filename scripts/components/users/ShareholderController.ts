import { Error } from "~/scripts/library/Error"
import { Toast } from "~/scripts/library/Toast"
import { Shareholder } from "~/scripts/models/Shareholder"
import { User } from "~/scripts/models/User"
import { UserDetail } from "~/scripts/models/UserDetail"
import type { PropsShareholderDetail } from "~/scripts/props/PropsShareholderDetail"
import { PropsUserDetail } from "~/scripts/props/PropsUserDetail"
import { NumberUtil } from "~/scripts/utils/Number"

export class ShareholderController {
  shareholder: Ref<Shareholder> = ref<Shareholder>(new Shareholder())
  isEditable: Ref<boolean> = ref<boolean>(false)

  ordinarySharesEdit: Ref<number> = ref<number>(0)
  isEditingOrdinaryShares: Ref<boolean> = ref<boolean>(false)
  isSubmittingOrdinaryShares: Ref<boolean> = ref<boolean>(false)

  preferenceSharesEdit: Ref<number> = ref<number>(0)
  isEditingPreferenceShares: Ref<boolean> = ref<boolean>(false)
  isSubmittingPreferenceShares: Ref<boolean> = ref<boolean>(false)

  emitEvents: any | null = null

  language = useLanguage()

  constructor(props: PropsShareholderDetail, emitEvents: any) {
    this.emitEvents = emitEvents

    this.setDataFromProps(props)
  }

  setDataFromProps(props: PropsShareholderDetail): void {
    this.shareholder.value = new Shareholder(props.shareholder)
    this.isEditable.value = props.isEditable
  }

  onEditOrdinarySharesClicked(): void {
    this.ordinarySharesEdit.value = this.shareholder.value.ordinaryShares
    this.isEditingOrdinaryShares.value = true
  }

  onCancelEditOrdinarySharesClicked(): void {
    this.isEditingOrdinaryShares.value = false
  }

  async onSaveOrdinaryShares(): Promise<void> {
    if (this.isSubmittingOrdinaryShares.value) {
      return
    }

    try {
      this.isSubmittingOrdinaryShares.value = true

      this.shareholder.value.ordinaryShares = this.ordinarySharesEdit.value

      let repository = useShareholderStore()
      let data = {
        ordinary_shares: this.ordinarySharesEdit.value,
      }

      await repository.update(this.shareholder.value.id, data)

      if (repository.error !== null) {
        throw repository.error
      }

      let toastTitle = this.language.isMalay() ? "Saham Biasa telah dikemaskini." : "The Ordinary Shares is updated."
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.isEditingOrdinaryShares.value = false
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isSubmittingOrdinaryShares.value = false
    }
  }

  onEditPreferenceSharesClicked(): void {
    this.ordinarySharesEdit.value = this.shareholder.value.ordinaryShares
    this.isEditingPreferenceShares.value = true
  }

  onCancelEditPreferenceSharesClicked(): void {
    this.isEditingPreferenceShares.value = false
  }

  async onSavePreferenceShares(): Promise<void> {
    if (this.isSubmittingPreferenceShares.value) {
      return
    }

    try {
      this.isSubmittingPreferenceShares.value = true

      this.shareholder.value.ordinaryShares = this.ordinarySharesEdit.value

      let repository = useShareholderStore()
      let data = {
        ordinary_shares: this.ordinarySharesEdit.value,
      }

      await repository.update(this.shareholder.value.id, data)

      if (repository.error !== null) {
        throw repository.error
      }

      let toastTitle = this.language.isMalay() ? "Saham Biasa telah dikemaskini." : "The Preference Shares is updated."
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.isEditingPreferenceShares.value = false
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isSubmittingPreferenceShares.value = false
    }
  }

  get userDetailProps(): PropsUserDetail {
    let props = new PropsUserDetail(
      this.shareholder.value.user ?? new User(),
      this.shareholder.value.user?.detail ?? new UserDetail()
    )

    props.isEditable = this.isEditable.value

    return props
  }

  get isCorporateShareholder(): boolean {
    return this.shareholder.value.isCorporateRepresentative()
  }

  get shareholderName(): string {
    return this.shareholder.value.fullName()
  }

  get addressLine1(): string {
    if (!this.isCorporateShareholder) {
      return ""
    }

    return this.shareholder.value.location?.addressLine1.toUpperCase() ?? ""
  }

  get addressLine2(): string {
    if (!this.isCorporateShareholder) {
      return ""
    }

    return this.shareholder.value.location?.addressLine2?.toUpperCase() ?? ""
  }

  get addressLine3(): string {
    if (!this.isCorporateShareholder) {
      return ""
    }

    return this.shareholder.value.location?.addressLine3?.toUpperCase() ?? ""
  }

  get postcode(): string {
    if (!this.isCorporateShareholder) {
      return ""
    }

    return this.shareholder.value.location?.postcode ?? ""
  }

  get cityName(): string {
    if (!this.isCorporateShareholder) {
      return ""
    }

    return this.shareholder.value.location?.city?.name.toUpperCase() ?? ""
  }

  get stateName(): string {
    if (!this.isCorporateShareholder) {
      return ""
    }

    return this.shareholder.value.location?.state?.name.toUpperCase() ?? ""
  }

  get countryName(): string {
    if (!this.isCorporateShareholder) {
      return ""
    }

    return this.shareholder.value.location?.country?.name.toUpperCase() ?? ""
  }

  get registrationNumber(): string {
    if (!this.isCorporateShareholder) {
      return ""
    }

    return this.shareholder.value.identification
  }

  get corporateRepresentativeLabel(): string {
    return this.language.isMalay() ? "Wakil Korporat" : "Corporate Representative"
  }

  get ordinaryShares(): string {
    return NumberUtil.thousandSeparator(this.shareholder.value.ordinaryShares)
  }

  get preferenceShares(): string {
    return NumberUtil.thousandSeparator(this.shareholder.value.preferenceShares)
  }
}
