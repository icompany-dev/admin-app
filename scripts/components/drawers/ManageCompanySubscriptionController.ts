import type { PropsManageCompanySubscription } from "~/scripts/props/PropsManageCompanySubscription"
import { BaseDrawerController } from "./BaseDrawerController"
import { Company } from "~/scripts/models/Company"
import { CompanySubscription } from "~/scripts/models/CompanySubscription"
import { Error } from "~/scripts/library/Error"
import { StringUtil } from "~/scripts/utils/String"
import { Toast } from "~/scripts/library/Toast"

export class ManageCompanySubscriptionController extends BaseDrawerController {
  company: Ref<Company> = ref<Company>(new Company())
  subscription: Ref<CompanySubscription> = ref<CompanySubscription>(new CompanySubscription())

  subscriptionEndDate: Ref<string> = ref<string>("")

  dayjs = useDayjs()
  time = useLocalTime()

  isEditing: Ref<boolean> = ref<boolean>(false)
  isSubmitting: Ref<boolean> = ref<boolean>(false)

  constructor(props: PropsManageCompanySubscription, emitEvents: any) {
    super(emitEvents)

    this.setDataFromProps(props)
  }

  setDataFromProps(props: PropsManageCompanySubscription): void {
    this.company.value = new Company(props.company)
    this.subscription.value = new CompanySubscription(props.subscription)

    this.subscriptionEndDate.value = this.dayjs(this.subscription.value.subscriptionEndDate ?? "").format("YYYY-MM-DD")
  }

  resetValues(): void {
    this.company.value = new Company()
    this.subscription.value = new CompanySubscription()
    this.isEditing.value = false
    this.isSubmitting.value = false
  }

  onEditClicked(): void {
    this.isEditing.value = true
  }

  onCancelEditClicked(): void {
    this.subscriptionEndDate.value = this.dayjs(this.subscription.value.subscriptionEndDate ?? "").format("YYYY-MM-DD")
  }

  async onProceedClicked(): Promise<void> {
    if (this.isSubmitting.value) {
      return
    }

    try {
      this.isSubmitting.value = true

      let repository = useCompanySubscriptionStore()
      if (this.isShorten) {
        if (!StringUtil.isNullOrEmpty(this.subscription.value.id)) {
          let data = {
            subscription_end_date: this.dayjs(this.subscriptionEndDate.value).format("YYYY-MM-DD"),
          }

          this.subscription.value.subscriptionEndDate = this.dayjs(this.subscriptionEndDate.value).toDate()
          await repository.update(this.subscription.value.id, data)
        }
      } else {
        let newSubscription = new CompanySubscription()
        newSubscription.companyId = this.company.value.id
        newSubscription.status = "active"
        newSubscription.durationInMonths = this.durationInMonths
        newSubscription.subscriptionEndDate = this.dayjs(this.subscriptionEndDate.value).toDate()

        await newSubscription.create(repository)

        if (!StringUtil.isNullOrEmpty(this.subscription.value.id)) {
          this.subscription.value.status = "converted" // remove the old on
          await this.subscription.value.update(repository)
        }

        this.subscription.value = new CompanySubscription(newSubscription)
      }
      this.emitEvents("updated", this.subscription.value)

      let toastTitle = this.language.isMalay()
        ? "Rekod langganan telah dikemaskini."
        : `The subscription record is updated.`
      let toastMessage = this.language.isMalay()
        ? `Langganan akan tamat pada ${this.subscriptionEndDateString}.`
        : `The subscription will end on ${this.subscriptionEndDateString}.`
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()

      this.hide()

      this.isEditing.value = false
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isSubmitting.value = false
    }
  }

  get drawerTitle(): string {
    return this.language.isMalay() ? "Urus Rekod Langganan" : "Manage Subscription Records"
  }

  get isShorten(): boolean {
    return this.dayjs(this.subscriptionEndDate.value)
      .startOf("day")
      .isBefore(this.dayjs(this.subscription.value.subscriptionEndDate).startOf("day"))
  }

  get isExtended(): boolean {
    return this.dayjs(this.subscriptionEndDate.value)
      .startOf("day")
      .isAfter(this.dayjs(this.subscription.value.subscriptionEndDate).startOf("day"))
  }

  get canProceed(): boolean {
    return this.isEditing.value && (this.isShorten || this.isExtended) // has any change to the subscription
  }

  get durationInMonths(): number {
    if (!this.isExtended) {
      return 0
    }

    let numberOfMonths = this.dayjs(this.subscriptionEndDate.value).diff(
      this.dayjs(this.subscription.value.subscriptionEndDate),
      "months"
    )

    return numberOfMonths
  }

  get subscriptionStartDateString(): string {
    return this.time.formatDateOnlyFull(this.subscription.value.subscriptionStartDate?.toString() ?? "")
  }

  get subscriptionEndDateString(): string {
    return this.time.formatDateOnlyFull(this.subscription.value.subscriptionEndDate?.toString() ?? "")
  }

  get isSubscriptionExpired(): boolean {
    return this.dayjs().isAfter(this.dayjs(this.subscription.value.subscriptionEndDate?.toString()))
  }

  get isSubscriptionExpiring(): boolean {
    return this.dayjs(this.subscription.value.subscriptionEndDate?.toString()).diff(this.dayjs(), "days") <= 30
  }

  get subscriptionStatus(): string {
    if (this.isSubscriptionExpired) {
      return this.language.isMalay() ? "Telah tamat Tempoh" : "Expired"
    }

    if (this.isSubscriptionExpiring) {
      return this.language.isMalay() ? "Akan Tamat Tempoh" : "Expiring"
    }

    return this.language.isMalay() ? "Aktif" : "Active"
  }

  get subscriptionStatusClass(): string {
    if (this.isSubscriptionExpired) {
      return "expired"
    }

    if (this.isSubscriptionExpiring) {
      return "expiring"
    }

    return "active"
  }

  get editAction(): string {
    if (!this.isEditing.value) {
      return this.language.isMalay() ? "Klik pada icon Edit untuk kemaskini" : "Click on the edit icon to update"
    }

    if (this.isShorten) {
      return this.language.isMalay()
        ? `Mengurankan tempoh langganan. Teruskan jika anda pasti.`
        : `Reducing the duration of subscription. Proceed only if you are sure.`
    }

    if (this.isExtended) {
      return this.language.isMalay()
        ? `Tambah ${this.durationInMonths} bulan kepada langganan.`
        : `Adding ${this.durationInMonths} month${this.durationInMonths > 1 ? "s" : ""} to the subscription.`
    }

    return ""
  }
}
