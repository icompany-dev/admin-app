import type { PropsAddAnnualReturnLodgementToSSM } from "~/scripts/props/PropsAddAnnualReturnLodgementToSSM"
import type { SelectOption } from "~/scripts/types/SelectOption"
import { StringUtil } from "~/scripts/utils/String"
import { BaseDrawerController } from "./BaseDrawerController"

export class AddAnnualReturnLodgementToSSMController extends BaseDrawerController {
  companyNames: Ref<SelectOption[]> = ref<SelectOption[]>([])
  selectedCompanyId: Ref<string> = ref<string>("")
  submissionDate: Ref<string> = ref<string>("")

  isSubmitting: Ref<boolean> = ref<boolean>(false)

  constructor(props: PropsAddAnnualReturnLodgementToSSM, emitEvents: any) {
    super(emitEvents)

    this.setDataFromProps(props)
  }

  setDataFromProps(props: PropsAddAnnualReturnLodgementToSSM): void {
    this.companyNames.value = props.paidAnnualReturnOptions
    this.selectedCompanyId.value = props.selectedPaidAnnualReturnId
    this.submissionDate.value = props.submissionDate
  }

  resetValues(): void {
    //
  }

  onSelected(selected: string): void {
    this.selectedCompanyId.value = selected
  }

  async onProceedClicked(): Promise<void> {}

  get drawerTitle(): string {
    return this.language.isMalay() ? "Tambah Rekod Serahan ke SSM" : "Add Lodgement Record to SSM"
  }

  get selectedPaidAnnualReturn(): string {
    if (StringUtil.isNullOrEmpty(this.selectedCompanyId.value)) {
      return this.language.isMalay() ? "Pilih Syarikat" : "Select a Company"
    }
    let selectedValue = this.companyNames.value.find((opt: SelectOption) => {
      return opt.value === this.selectedCompanyId.value
    })

    if (!selectedValue) {
      return this.language.isMalay() ? "Pilih Syarikat" : "Select a Company"
    }

    return selectedValue.label
  }
}
