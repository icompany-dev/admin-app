import type { Location } from "~/scripts/models/Location"
import { SelectOption } from "~/scripts/types/SelectOption"
import { StringUtil } from "~/scripts/utils/String"

type HeaderLocation = Location & {
  resolutionAddressTypeLabel?: string
}

export interface AddressSelectorProps {
  locationId?: string | null
  locationOptions?: HeaderLocation[] | null
  isDocumentEditable?: boolean
}

export class AddressSelectorController {
  isShowAddressOptions = ref<boolean>(false)
  isDocumentEditable = ref<boolean>(false)

  constructor(
    private readonly props: AddressSelectorProps,
    private readonly emitEvents: (event: "locationSelected", locationId: string) => void
  ) {
    this.isDocumentEditable.value = props.isDocumentEditable ?? false
  }

  setIsDocumentEditable(isDocumentEditable: boolean): void {
    this.isDocumentEditable.value = isDocumentEditable
  }

  // get isDocumentEditable(): boolean {
  //   return this.props.isDocumentEditable === true
  // }

  get isAddressEmpty(): boolean {
    return StringUtil.isNullOrEmpty(this.props.locationId ?? "")
  }

  get isShowAddresses(): boolean {
    return this.isDocumentEditable.value || !this.isAddressEmpty
  }

  get selectedAddress(): string {
    if (this.isAddressEmpty) {
      return this.isDocumentEditable ? "(No Address Required)" : ""
    }

    const location = this.props.locationOptions?.find((item) => item.id === this.props.locationId)

    return location?.getMultilineAddress() ?? "(No Address Required)"
  }

  get locationOptions(): SelectOption[] {
    const locations = this.props.locationOptions ?? []

    return locations
      .filter((location) => !StringUtil.isNullOrEmpty(location.addressLine1))
      .map((location) => {
        return new SelectOption(
          location.id,
          location.resolutionAddressTypeLabel ?? "",
          location.getMultilineAddress(),
          false,
          location.id === this.props.locationId
        )
      })
  }

  onAddressOptionClicked(): void {
    this.isShowAddressOptions.value = !this.isShowAddressOptions.value
  }

  onSelectAddress(locationId: string): void {
    this.isShowAddressOptions.value = false
    this.emitEvents("locationSelected", locationId)
  }
}
