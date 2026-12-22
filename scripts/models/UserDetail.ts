import { StringUtil } from "../utils/String"
import { File } from "./File"
import { Location } from "./Location"

export class UserDetail {
  identification: string = ""
  identificationType: string = ""
  race: string = ""
  customRace: string = ""
  citizenship: string = ""
  gender: string = ""
  image: File | null = null
  location: Location | null = null
  shippingLocation: Location | null = null
  verificationFile: File | null = null
  verificationFileAlt: File | null = null
  identificationVerified: boolean = false
  licenseNumber: string = ""
  birthdate: string = ""
  passportExpiryDate: string = ""
  emailAlt: string | null = null
  phoneAlt: string | null = null
  salutation: string | null = null
  dateOfBirth: string | null = null
  // passportExpiry: string | null = null
  altIdentification: string | null = null
  altIdentificationType: string | null = null

  createdAt: string | null = null
  updatedAt: string | null = null

  constructor(data: any = null) {
    if (data !== null) {
      if (data instanceof UserDetail) {
        this.clone(data)
      } else {
        this.convertFromResponse(data)
      }
    }
  }

  convertFromResponse(data: any) {
    let dayjs = useDayjs()
    this.identification = data.identification
    this.identificationType = data.identification_type
    this.race = data.race
    this.customRace = data.custom_race
    this.citizenship = StringUtil.capitalize(data.citizenship)
    this.gender = data.gender
    this.image = new File(data.image ?? null)
    this.location = new Location(data.location ?? null)
    this.shippingLocation = new Location(data.shipping_location ?? null)
    this.verificationFile = new File(data.verification_file ?? null)
    this.verificationFileAlt = new File(data.verification_file_alt ?? null)
    this.identificationVerified = data.identification_verified
    this.licenseNumber = data.license_number
    this.emailAlt = data.email_alt ?? null
    this.phoneAlt = data.phone_alt ?? null
    this.salutation = data.salutation ?? null
    this.dateOfBirth = !StringUtil.isNullOrEmpty(data.date_of_birth)
      ? dayjs(data.date_of_birth).format("YYYY-MM-DD")
      : null
    this.passportExpiryDate = data.passport_expiry ?? ""
    this.altIdentification = data.alt_identification ?? null
    this.altIdentificationType = data.alt_identification_type ?? null
    this.createdAt = data.created_at
    this.updatedAt = data.updated_at

    console.log("dob", this.dateOfBirth)

    this.setBirthdate()
  }

  clone(data: UserDetail) {
    this.identification = data.identification
    this.identificationType = data.identificationType
    this.race = data.race
    this.customRace = data.customRace
    this.citizenship = data.citizenship
    this.gender = data.gender
    this.image = new File(data.image ?? null)
    this.location = new Location(data.location ?? null)
    this.shippingLocation = new Location(data.shippingLocation ?? null)
    this.verificationFile = new File(data.verificationFile ?? null)
    this.verificationFileAlt = new File(data.verificationFileAlt ?? null)
    this.identificationVerified = data.identificationVerified
    this.licenseNumber = data.licenseNumber
    this.birthdate = data.birthdate
    this.emailAlt = data.emailAlt
    this.phoneAlt = data.phoneAlt
    this.salutation = data.salutation
    this.dateOfBirth = data.dateOfBirth
    this.passportExpiryDate = data.passportExpiryDate
    this.altIdentification = data.altIdentification
    this.altIdentificationType = data.altIdentificationType
    this.createdAt = data.createdAt
    this.updatedAt = data.updatedAt
  }

  getRequestBody(): any {
    const body: any = {
      identification: this.identification,
      identification_type: this.identificationType,
      gender: this.gender,
      citizenship: this.citizenship,
      race: this.race,
      custom_race: this.customRace,
      license_number: this.licenseNumber,
      identification_verified: this.identificationVerified,
      email_alt: this.emailAlt,
      phone_alt: this.phoneAlt,
      salutation: this.salutation,
      date_of_birth: this.dateOfBirth,
      passport_expiry: this.passportExpiryDate,
      alt_identification: this.altIdentification,
      alt_identification_type: this.altIdentificationType,
    }

    if (this.image && this.image.id) {
      body.image_id = this.image.id
    }

    if (this.verificationFile && this.verificationFile.id) {
      body.verification_file_id = this.verificationFile.id
    }

    if (this.verificationFileAlt && this.verificationFileAlt.id) {
      body.verification_file_alt_id = this.verificationFileAlt.id
    }

    if (this.location) {
      body.location = this.location.getRequestBody()
    }

    return body
  }

  getIdentificationTypeText() {
    if (this.identificationType === "passport") {
      return "Passport"
    }

    return "MyKad"
  }

  setBirthdate(): void {
    if (!StringUtil.isNullOrEmpty(this.dateOfBirth)) {
      return
    }

    if (this.identificationType !== "ic" || StringUtil.isNullOrEmpty(this.identification)) {
      return
    }

    let firstSixDigits = this.identification.substring(0, 6)
    let year = firstSixDigits.substring(0, 2)
    let month = firstSixDigits.substring(2, 4)
    let day = firstSixDigits.substring(4)

    let dayjs = useDayjs()
    let birthYear = 2000 + parseInt(year)
    if (birthYear > dayjs().year()) {
      birthYear = birthYear - 100
    }

    let birthDate = `${birthYear}-${month}-${day}`
    this.birthdate = dayjs(birthDate).format("YYYY-MM-DD")
  }
}
