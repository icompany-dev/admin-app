import { SignatureItem } from "~/scripts/types/SignatureItem"
import { Location } from "~/scripts/models/Location"

export class ResolutionSignaturesController {
  locationId: Ref<string> = ref<string>("")
  documentDate = ref<string | null>(null)
  signatureItems = ref<SignatureItem[]>([])
  maxSignatureOnFirstPage = ref<number>(4)
  maxSignatureOnOtherPages = ref<number>(6)
  signatureStartPage = ref<number>(1)

  language = useLanguage()

  availableLocations: Ref<Location[]> = ref<Location[]>([])
  isShowAddressOptions: Ref<boolean> = ref<boolean>(false)

  emitEvents: any | null = null

  constructor(
    signatureItems: Array<SignatureItem>,
    maxSignatureOnFirstPage: number,
    maxSignatureOnOtherPages: number,
    signatureStartPage: number,
    locationId: string = "",
    documentDate: string | null = null,
    locations: Location[] = [],
    emitEvents: any = null
  ) {
    this.emitEvents = emitEvents
    this.signatureItems.value = signatureItems
    this.maxSignatureOnFirstPage.value = maxSignatureOnFirstPage
    this.maxSignatureOnOtherPages.value = maxSignatureOnOtherPages
    this.signatureStartPage.value = signatureStartPage
    this.documentDate.value = documentDate

    this.locationId.value = locationId
    this.setAvailableLocations(locations)
  }

  setAvailableLocations(locations: Location[]): void {
    this.availableLocations.value = locations
  }

  onSelectAddress(locationId: string): void {
    this.locationId.value = locationId

    if (this.emitEvents) {
      this.emitEvents("locationSelected", locationId)
    }
  }

  getSignatureOnPage(page: number): SignatureItem[] {
    if (page < this.signatureStartPage.value) {
      return []
    }

    if (page === this.signatureStartPage.value) {
      return this.signatureItems.value.slice(0, this.maxSignatureOnFirstPage.value)
    }

    const offsetPage = this.signatureStartPage.value + 1
    const skip = (page - offsetPage) * this.maxSignatureOnOtherPages.value + this.maxSignatureOnFirstPage.value
    const lastIndex = Math.min(this.signatureItems.value.length, skip + this.maxSignatureOnOtherPages.value)

    return this.signatureItems.value.slice(skip, lastIndex)
  }

  handleEnlargedSignaturePad(isEnlarged: any): void {
    if (isEnlarged) {
      document.body.classList.add("no-scroll")
    } else {
      document.body.classList.remove("no-scroll")
    }
  }

  loaderLabel(): string {
    return this.language.isMalay() ? "Sedang Menyediakan" : "Preparing Your"
  }

  loaderSublabel(): string {
    return this.language.isMalay() ? "Resolusi Anda" : "Resolution"
  }

  get formattedDocumentDate(): string {
    let time = useLocalTime()

    if (!this.documentDate.value) {
      let dayjs = useDayjs()
      let today = dayjs().format("YYYY-MM-DD")

      return time.formatDateOnlyFull(today)
    }

    return time.formatDateOnlyFull(this.documentDate.value ?? "")
  }
}
