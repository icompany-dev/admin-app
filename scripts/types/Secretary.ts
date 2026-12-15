import { Location } from "../models/Location"

export class Secretary {
  name: string = ""
  idType: string = "MyKad"
  nric: string = ""
  professionalType: string = ""
  license: string = ""
  certificate: string = ""
  phone: string = ""
  email: string = ""
  firmName: string = ""
  firmPhone: string = ""
  firmFax: string = ""
  address: Location = new Location()
  signatureUrl: string = ""
  nationality: string = ""
  race: string = ""
  gender: string = ""
  birthdate: string = ""
  appointmentDate: string = ""

  constructor(
    name: string,
    idType: string,
    nric: string,
    professionalType: string,
    license: string,
    certificate: string,
    phone: string,
    email: string,
    firmName: string,
    firmPhone: string,
    firmFax: string,
    address: Location,
    signatureUrl: string,
    nationality: string,
    race: string,
    gender: string,
    birthdate: string,
    appointmentDate: string
  ) {
    this.name = name
    this.idType = idType
    this.nric = nric
    this.professionalType = professionalType
    this.license = license
    this.certificate = certificate
    this.phone = phone
    this.email = email
    this.firmName = firmName
    this.firmPhone = firmPhone
    this.firmFax = firmFax
    this.address = address
    this.signatureUrl = signatureUrl
    this.nationality = nationality
    this.race = race
    this.gender = gender
    this.birthdate = birthdate
    this.appointmentDate = appointmentDate
  }
}
