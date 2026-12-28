import { Location } from "../models/Location"
import type { Secretary } from "../types/Secretary"

export class SecretaryInformation {
  static FIRM_NAME: string = "COSEC TECH SOLUTIONS SDN BHD"
  static FIRM_REGISTRATION_NO_NEW: string = "202301032770"
  static FIRM_REGISTRATION_NO_OLD: string = "1526693-W"
  static FIRM_ADDRESS: Location = new Location({
    address_line_1: "D-1-6, FIRST FLOOR, BLOCK D, SEKITAR26 ENTERPRISE",
    address_line_2: "PERSIARAN HULU SELANGOR, SEKSYEN 26",
    postcode: "40400",
    city: { name: "Shah Alam" },
    state: { name: "Selangor" },
    country: { name: "Malaysia" },
  })
  static SECRETARY_NAME: string = "AHMAD ASYRAQ BIN ABDUL RASID" //AHMAD ASYRAQ BIN ABDUL RASID
  static SECRETARY_NRIC: string = "941024-04-5428" //870523-04-5725
  static SECRETARY_LICENSE: string = "LS0010853" //BC/A/2271
  static SECRETARY_SSM_PC_NO: string = "202408000763" //202608000324
  static SECRETARY_SIGNATURE: string =
    "https://icompany-public.s3.ap-southeast-1.amazonaws.com/public/signatures/cosec-signature.png"

  static STAFF_NAME_LIST = ["NUR ASHIKIN BINTI SHAHARUDIN"]

  static SECRETARY_NAME_LIST: Secretary[] = [
    {
      name: "AHMAD ASYRAQ BIN ABDUL RASID",
      idType: "MyKad",
      nric: "870523-04-5275",
      professionalType: "Bar", //Malaysian Bar Council (BC)",
      license: "BC/A/2271",
      certificate: "202608000324",
      phone: "019 729 3260",
      email: "cosec@icompany.my",
      firmName: "Cosec Tech Solutions Sdn Bhd",
      firmPhone: "019 729 3260",
      firmFax: "019 729 3260",
      address: new Location({
        address_line_1: "D-1-6, FIRST FLOOR, BLOCK D, SEKITAR26 ENTERPRISE",
        address_line_2: "PERSIARAN HULU SELANGOR, SEKSYEN 26",
        postcode: "40400",
        city: { name: "Shah Alam" },
        state: { name: "Selangor" },
        country: { name: "Malaysia" },
      }),
      signatureUrl: "https://icompany-public.s3.ap-southeast-1.amazonaws.com/public/signatures/asy-signature.png",
      nationality: "Malaysia",
      race: "Malay",
      gender: "Male",
      birthdate: "1987-05-23",
      appointmentDate: "",
    },
    {
      name: "NUR ASHIKIN BINTI SHAHARUDIN",
      idType: "MyKad",
      nric: "941024-04-5428",
      professionalType: "License", //Licensed Secretary (LS)",
      license: "LS0010853",
      certificate: "202408000763",
      phone: "019 729 3260",
      email: "connect@icompany.my",
      firmName: "Cosec Tech Solutions Sdn Bhd",
      firmPhone: "03 3310 0896",
      firmFax: "03 3310 0896",
      address: new Location({
        address_line_1: "UNIT 48B-10-2, SRI IXORA APARTMENT",
        address_line_2: "JALAN PERIMBUN 27/11, SEKSYEN 27",
        postcode: "40400",
        city: { name: "Shah Alam" },
        state: { name: "Selangor" },
        country: { name: "Malaysia" },
      }),
      signatureUrl: "https://icompany-public.s3.ap-southeast-1.amazonaws.com/public/signatures/cosec-signature.png",
      nationality: "Malaysia",
      race: "Malay",
      gender: "Female",
      birthdate: "1994-10-24",
      appointmentDate: "",
    },
  ]

  static getSecreataryByName(name: string) {
    return SecretaryInformation.SECRETARY_NAME_LIST.find((secretary) => {
      return name === secretary.name
    })
  }
}

Object.freeze(SecretaryInformation)
