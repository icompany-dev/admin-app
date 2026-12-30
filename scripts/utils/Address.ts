import type { Company } from "~/scripts/models/Company"
import { Location } from "~/scripts/models/Location"

export class AddressUtil {
  static getHeaderLocationOptions(company: Company | null = null): Location[] {
    if (!company) {
      return []
    }

    const locations: Location[] = []

    const addLocation = (source: Location | null | undefined, label: string): void => {
      if (!source?.id || locations.some((location) => location.id === source.id)) {
        return
      }

      const location = new Location(source)
      Object.assign(location, { resolutionAddressTypeLabel: label })
      locations.push(location)
    }

    addLocation(company.businessAddressLocation, "Principal Business Address")
    addLocation(company.registeredAddressLocation, "Registered Address")

    company.branches.forEach((branch) => {
      addLocation(branch.location, "Branch Address")
    })

    return locations
  }

  static getSelectedHeaderAddress(company: Company | null | undefined, locationId: string): string {
    if (!locationId) {
      return ""
    }

    const location = this.getHeaderLocationOptions(company).find((option) => option.id === locationId)

    return location?.getMultilineAddress() ?? ""
  }
}
