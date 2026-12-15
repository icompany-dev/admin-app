import JSZip from "jszip"

export class ExtensionOfTimeXBRLGenerator {
  typeOfExtension: string = "EA5B" /// Two type of submission here - one for circulation, another for lodgement. need to find out what it is
  startDate: string = ""
  endDate: string = ""
  companyName: string = ""
  registrationNumberNew: string = ""
  registrationNumberOld: string = ""
  applicationDate: string = ""
  fyeStartDate: string = ""
  fyeEndDate: string = ""
  circulationDate: string = ""
  lastDateToLodge: string = ""
  proposedDateForExtension: string = ""
  reasons: string = ""

  dayjs = useDayjs()

  constructor() {}

  async generateXBRLPackageBlob(): Promise<Blob> {
    const xml = this.buildXML()
    const xmlFilename = `SSM_EA5B_${this.registrationNumberNew}_${this.dayjs(this.applicationDate).format("YYYYMMDD")}.xml`
    const zipFilename = `EA5B_${this.registrationNumberNew}_${this.dayjs(this.applicationDate).format("YYYYMMDD")}.zip`

    const zip = new JSZip()
    zip.file(xmlFilename, xml)

    const zipBlob = await zip.generateAsync({
      type: "blob",
      compression: "DEFLATE",
      compressionOptions: { level: 9 },
    })

    return zipBlob
  }

  buildXML(): string {
    const contexts: string[] = [
      `<xbrli:context id="${this.fromTo()}">`,
      `<xbrli:entity>`,
      `<xbrli:identifier scheme="https://www.ssm.com.my/">202501002370</xbrli:identifier>`,
      `</xbrli:entity>`,
      `<xbrli:period>`,
      `<xbrli:startDate>${this.parseDate(this.startDate)}</xbrli:startDate>`,
      `<xbrli:endDate>${this.parseDate(this.endDate)}</xbrli:endDate>`,
      `</xbrli:period>`,
      `</xbrli:context>`,
      `<xbrli:context id="${this.asOf()}">`,
      `<xbrli:entity>`,
      `<xbrli:identifier scheme="https://www.ssm.com.my/">202501002370</xbrli:identifier>`,
      `</xbrli:entity>`,
      `<xbrli:period>`,
      `<xbrli:instant>${this.parseDate(this.applicationDate)}</xbrli:instant>`,
      `</xbrli:period>`,
      `</xbrli:context>`,
      `<ssmt-dei:NewCompanyRegistrationNumber contextRef="${this.fromTo()}">${this.registrationNumberNew}</ssmt-dei:NewCompanyRegistrationNumber>`,
      `<ssmt-dei:CompanyRegistrationNumber contextRef="${this.fromTo()}">${this.registrationNumberOld}</ssmt-dei:CompanyRegistrationNumber>`,
      `<ssmt-dei:NameOfReportingEntity contextRef="${this.fromTo()}">${this.companyName}</ssmt-dei:NameOfReportingEntity>`,
      `<ssmt-dei:OriginOfCompany contextRef="${this.fromTo()}">Incorporated in Malaysia</ssmt-dei:OriginOfCompany>`,
      `<ssmt-dei:StatusOfCompany contextRef="${this.fromTo()}">Private company</ssmt-dei:StatusOfCompany>`,
      `<ssmt-dei:TypeOfCompany contextRef="${this.fromTo()}">Company limited by shares</ssmt-dei:TypeOfCompany>`,
      `<ssmt-dei:TypeOfSubmission contextRef="${this.fromTo()}">EA5B</ssmt-dei:TypeOfSubmission>`,
      `<ssmt-dei:NameAndVersionOfSoftwareUsedToGenerateXBRLFile contextRef="${this.fromTo()}">MBRS_Preparation_Tool v2.2</ssmt-dei:NameAndVersionOfSoftwareUsedToGenerateXBRLFile>`,
      `<ssmt-dei:TaxonomyVersion contextRef="${this.fromTo()}">SSMxT_2022v1.0</ssmt-dei:TaxonomyVersion>`,
      `<ssmt:CompanyFinancialYearStartDate contextRef="${this.asOf()}">${this.parseDate(this.fyeStartDate)}</ssmt:CompanyFinancialYearStartDate>`,
      `<ssmt:CompanyFinancialYearEndDate contextRef="${this.asOf()}">${this.parseDate(this.fyeEndDate)}</ssmt:CompanyFinancialYearEndDate>`,
      `<ssmt:CirculationDateOfFinancialStatements contextRef="${this.asOf()}">${this.parseDate(this.circulationDate)}</ssmt:CirculationDateOfFinancialStatements>`,
      `<ssmt:LastDateOfLodgementOfFinancialStatements contextRef="${this.asOf()}">${this.parseDate(this.lastDateToLodge)}</ssmt:LastDateOfLodgementOfFinancialStatements>`,
      `<ssmt:ProposedDateForExtensionOfTimeToLodgeFinancialStatementsAndReports contextRef="${this.asOf()}">${this.parseDate(this.proposedDateForExtension)}</ssmt:ProposedDateForExtensionOfTimeToLodgeFinancialStatementsAndReports>`,
      `<ssmt:TypeOfReasonsForExtensionOfTimeToLodgeFinancialStatementsAndReports contextRef="${this.asOf()}">${this.reasons}</ssmt:TypeOfReasonsForExtensionOfTimeToLodgeFinancialStatementsAndReports>`,
    ]

    return [
      `<?xml version="1.0" encoding="utf-8"?>`,
      `<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance" xmlns:link="http://www.xbrl.org/2003/linkbase" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:ssmt-dei="http://xbrl.ssm.com.my/taxonomy/2022-12-31/ssmt-dei-core" xmlns:ssmt="http://xbrl.ssm.com.my/taxonomy/2022-12-31/ssmt-cor" id="MBRS_Preparation_Tool_2.2">`,
      `<link:schemaRef xlink:type="simple" xlink:href="https://mbrs.ssm.com.my/taxonomy/SSMxT2022v1.0/rep/ssm/ca-2016/ea/ea5b/ssmt-ea5b_2022-12-31_entry_point.xsd" />`,
      ...contexts,
      `</xbrli:xbrl>`,
    ].join("\r\n")
  }

  private fromTo(): string {
    let start = this.dayjs(this.startDate).format("YYYYMMDD")
    let end = this.dayjs(this.endDate).format("YYYYMMDD")

    return `fromto_${start}_${end}`
  }

  private asOf(): string {
    let end = this.dayjs(this.endDate).format("YYYYMMDD")

    return `asof_${end}`
  }

  private parseDate(date: string): string {
    return this.dayjs(date).format("YYYY-MM-DD")
  }
}
