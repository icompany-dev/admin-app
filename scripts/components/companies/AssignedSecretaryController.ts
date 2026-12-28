import { CompanySecretaryLicenseType } from "~/scripts/constants/CompanySecretary"
import { Error } from "~/scripts/library/Error"
import { Toast } from "~/scripts/library/Toast"
import { CompanyAssignedSecretary } from "~/scripts/models/CompanyAssignedSecretary"
import { City, Location, State, Country } from "~/scripts/models/Location"
import type { PropsCompanyAssignedSecretary } from "~/scripts/props/PropsCompanyAssignedSecretary"
import { SelectOption } from "~/scripts/types/SelectOption"
import { StringUtil } from "~/scripts/utils/String"

export class AssignedSecretaryController {
  companyId: Ref<string> = ref<string>("")
  assignedSecretary: Ref<CompanyAssignedSecretary> = ref<CompanyAssignedSecretary>(new CompanyAssignedSecretary())
  originalData: Ref<CompanyAssignedSecretary> = ref<CompanyAssignedSecretary>(new CompanyAssignedSecretary())

  emitEvents: any | null = null

  isEditingData: Ref<boolean> = ref<boolean>(false)
  isUpdating: Ref<boolean> = ref<boolean>(false)

  selectedCityId: Ref<number> = ref<number>(0)
  selectedStateId: Ref<number> = ref<number>(0)
  selectedCountryId: Ref<number> = ref<number>(87)

  allCountries: Ref<Country[]> = ref<Country[]>([])
  allStates: Ref<State[]> = ref<State[]>([])

  dateOfAppointment: Ref<string> = ref<string>("")
  dateOfBirth: Ref<string> = ref<string>("")

  language = useLanguage()
  time = useLocalTime()
  dayjs = useDayjs()

  constructor(props: PropsCompanyAssignedSecretary, emitEvents: any) {
    this.emitEvents = emitEvents

    this.setDataFromProps(props)
  }

  async setDataFromProps(props: PropsCompanyAssignedSecretary): Promise<void> {
    this.companyId.value = props.companyId
    this.assignedSecretary.value = new CompanyAssignedSecretary(props.assignedSecretary)

    this.originalData.value = new CompanyAssignedSecretary(this.assignedSecretary.value)

    this.dateOfAppointment.value = this.dayjs(this.assignedSecretary.value.dateOfAppointment).format("YYYY-MM-DD")
    this.dateOfBirth.value = this.dayjs(this.assignedSecretary.value.dateOfBirth).format("YYYY-MM-DD")

    await this.fetchCountries()
    await this.fetchStates()
    await this.fetchCities()
  }

  async fetchCountries(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.assignedSecretary.value.addressCountry)) {
      return
    }

    let repository = useCountryStore()
    await repository.fetchAll()

    this.allCountries.value = repository.countries.map((c: Country) => {
      return new Country(c)
    })

    this.selectedCountryId.value =
      this.allCountries.value.find((c: Country) => {
        return c.name === this.assignedSecretary.value.addressCountry
      })?.id ?? 87
  }

  async fetchStates(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.assignedSecretary.value.addressState)) {
      return
    }

    let repository = useStateStore()
    await repository.byCountryId(this.selectedCountryId.value)

    this.allStates.value = repository.states.map((s: State) => {
      return new State(s)
    })

    this.selectedStateId.value =
      this.allStates.value.find((s: State) => {
        return s.name === this.assignedSecretary.value.addressState
      })?.id ?? 0
  }

  async fetchCities(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.assignedSecretary.value.addressCity)) {
      return
    }

    let repository = useCityStore()
    await repository.byStateId(this.selectedStateId.value)

    let allCities = repository.cities.map((c: City) => {
      return new City(c)
    })

    this.selectedCityId.value =
      allCities.find((c: City) => {
        return c.name === this.assignedSecretary.value.addressCity
      })?.id ?? 0
  }

  onEditClicked(): void {
    this.isEditingData.value = true

    this.originalData.value = new CompanyAssignedSecretary(this.assignedSecretary.value)
  }

  onCancelEdit(): void {
    this.isEditingData.value = false

    this.assignedSecretary.value = new CompanyAssignedSecretary(this.originalData.value)
  }

  onAddressLine1Updated(addressLine1: string): void {
    this.assignedSecretary.value.addressLine1 = addressLine1
  }

  onAddressLine2Updated(addressLine2: string): void {
    this.assignedSecretary.value.addressLine2 = addressLine2
  }

  onAddressLine3Updated(addressLine3: string): void {
    this.assignedSecretary.value.addressLine3 = addressLine3
  }

  onAddressPostcodeUpdated(addressPostcode: string): void {
    this.assignedSecretary.value.addressPostcode = addressPostcode
  }

  onAddressCityUpdated(addressCity: City): void {
    this.selectedCityId.value = addressCity.id
    this.assignedSecretary.value.addressCity = addressCity.name
  }

  onAddressStateUpdated(addressState: State): void {
    this.selectedStateId.value = addressState.id
    this.assignedSecretary.value.addressState = addressState.name
  }

  onAddressCountryUpdated(addressCountry: Country): void {
    this.selectedCountryId.value = addressCountry.id
    this.assignedSecretary.value.addressCountry = addressCountry.name
  }

  async onSaveClicked(): Promise<void> {
    if (!this.isEditingData.value || this.isUpdating.value) {
      return
    }

    this.isUpdating.value = true

    try {
      this.assignedSecretary.value.dateOfAppointment = this.dateOfAppointment.value
      this.assignedSecretary.value.dateOfBirth = this.dateOfBirth.value

      if (StringUtil.isNullOrEmpty(this.assignedSecretary.value.id)) {
        this.assignedSecretary.value.companyId = this.companyId.value
        await this.assignedSecretary.value.create(useCompanyAssignedSecretaryStore())
      } else {
        await this.assignedSecretary.value.update(useCompanyAssignedSecretaryStore())
      }

      let toastTitle = this.language.isMalay()
        ? "Maklumat Setiausaha Syarikat telah dikemaskini."
        : "The Details of Company Secretary is Updated."
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.emitEvents("updated", this.assignedSecretary.value)

      this.isEditingData.value = false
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
      this.isUpdating.value = false
    }
  }

  get identificationType(): string {
    let type = this.assignedSecretary.value.identificationType === "ic" ? "MYKAD" : "Passport"
    return this.language.isMalay() ? `No. ${type}` : `${type} No.`
  }

  get licenseOptions(): SelectOption[] {
    let keys: Array<keyof typeof CompanySecretaryLicenseType> = Object.keys(CompanySecretaryLicenseType) as Array<
      keyof typeof CompanySecretaryLicenseType
    >

    return keys.map((k: keyof typeof CompanySecretaryLicenseType) => {
      return new SelectOption(k.toLowerCase(), k.toLowerCase(), CompanySecretaryLicenseType[k])
    })
  }

  get licenseType(): string {
    if (StringUtil.isNullOrEmpty(this.assignedSecretary.value.licenseType)) {
      return this.language.isMalay() ? "TIDAK DIETAPKAN" : "NOT SET"
    }

    let key = this.assignedSecretary.value.licenseType as keyof typeof CompanySecretaryLicenseType

    return CompanySecretaryLicenseType[key] ?? CompanySecretaryLicenseType.Others
  }

  get addressLocation(): Location {
    let location = new Location()
    location.addressLine1 = this.assignedSecretary.value.addressLine1
    location.addressLine2 = this.assignedSecretary.value.addressLine2
    location.addressLine3 = this.assignedSecretary.value.addressLine3
    location.postcode = this.assignedSecretary.value.addressPostcode
    location.city = new City()
    location.city.id = this.selectedCityId.value
    location.city.name = this.assignedSecretary.value.addressCity
    location.state = new State()
    location.state.id = this.selectedStateId.value
    location.state.name = this.assignedSecretary.value.addressState
    location.country = new Country()
    location.country.id = this.selectedCountryId.value
    location.country.name = this.assignedSecretary.value.addressCountry

    return location
  }

  get addressParts(): string[] {
    let addressStrings = [
      this.assignedSecretary.value.addressLine1,
      this.assignedSecretary.value.addressLine2,
      this.assignedSecretary.value.addressLine3,
      this.assignedSecretary.value.addressPostcode,
      this.assignedSecretary.value.addressCity,
      this.assignedSecretary.value.addressState,
      this.assignedSecretary.value.addressCountry,
    ].filter((s: string) => {
      return !StringUtil.isNullOrEmpty(s)
    })

    if (addressStrings.length <= 0) {
      return [this.language.isMalay() ? "Alamat tidak ditetapkan" : "Address is not set"]
    }

    return addressStrings
  }

  get formattedDateOfAppointment(): string {
    if (StringUtil.isNullOrEmpty(this.assignedSecretary.value.dateOfAppointment)) {
      return this.language.isMalay() ? "Tidak ditetapkan" : "Date Not Specified"
    }

    return this.time.formatDateOnlyFull(this.assignedSecretary.value.dateOfAppointment)
  }

  get formattedDateOfBirth(): string {
    if (StringUtil.isNullOrEmpty(this.assignedSecretary.value.dateOfBirth)) {
      return this.language.isMalay() ? "Tidak ditetapkan" : "Date Not Specified"
    }

    return this.time.formatDateOnlyFull(this.assignedSecretary.value.dateOfBirth)
  }
}
