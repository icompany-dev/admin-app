import JSZip from "jszip"

export type ExtensionSubmissionType = "EA5A" | "EA5B" // Extend as needed (e.g., circulation vs. lodgement)

export interface ExtensionOfTimePayload {
  typeOfExtension?: ExtensionSubmissionType
  companyName: string
  registrationNumberNew: string
  registrationNumberOld: string
  applicationDate: string
  fyeStartDate: string
  fyeEndDate: string
  circulationDate: string
  lastDateToLodge: string
  proposedDateForExtension: string
  reasons: string
  // Optional overrides if startDate/endDate aren't strictly derived from applicationDate
  startDate?: string
  endDate?: string
}

const TAXONOMY_CONFIG: Record<ExtensionSubmissionType, { schemaHref: string }> = {
  EA5A: {
    schemaHref:
      "https://mbrs.ssm.com.my/taxonomy/SSMxT2022v1.0/rep/ssm/ca-2016/ea/ea5a/ssmt-ea5a_2022-12-31_entry_point.xsd",
  },
  EA5B: {
    schemaHref:
      "https://mbrs.ssm.com.my/taxonomy/SSMxT2022v1.0/rep/ssm/ca-2016/ea/ea5b/ssmt-ea5b_2022-12-31_entry_point.xsd",
  },
}

export class ExtensionOfTimeXBRLGenerator {
  private dayjs: ReturnType<typeof useDayjs>
  private data: Required<ExtensionOfTimePayload>

  constructor(payload: ExtensionOfTimePayload, dayjsInstance = useDayjs()) {
    this.dayjs = dayjsInstance

    const appDate = this.dayjs(payload.applicationDate)
    this.data = {
      typeOfExtension: payload.typeOfExtension ?? "EA5B",
      startDate: payload.startDate ?? appDate.subtract(1, "day").format("YYYY-MM-DD"),
      endDate: payload.endDate ?? appDate.format("YYYY-MM-DD"),
      ...payload,
    }
  }

  async generateXBRLPackageBlob(): Promise<{ blob: Blob; filename: string }> {
    const xml = this.buildXML()
    const formattedAppDate = this.dayjs(this.data.applicationDate).format("YYYYMMDD")
    const type = this.data.typeOfExtension
    const regNo = this.data.registrationNumberNew.trim()

    const xmlFilename = `SSM_${type}_${regNo}_${formattedAppDate}.xml`
    const zipFilename = `${type}_${regNo}_${formattedAppDate}.zip`

    const zip = new JSZip()
    zip.file(xmlFilename, xml)

    const blob = await zip.generateAsync({
      type: "blob",
      compression: "DEFLATE",
      compressionOptions: { level: 9 },
    })

    return { blob, filename: zipFilename }
  }

  buildXML(): string {
    const fromToId = this.fromTo()
    const asOfId = this.asOf()
    const regNew = this.escapeXml(this.data.registrationNumberNew.trim())
    const schemaHref = TAXONOMY_CONFIG[this.data.typeOfExtension].schemaHref

    const body: string[] = [
      `<xbrli:context id="${fromToId}">`,
      `<xbrli:entity>`,
      `<xbrli:identifier scheme="https://www.ssm.com.my/">${regNew}</xbrli:identifier>`,
      `</xbrli:entity>`,
      `<xbrli:period>`,
      `<xbrli:startDate>${this.parseDate(this.data.startDate)}</xbrli:startDate>`,
      `<xbrli:endDate>${this.parseDate(this.data.endDate)}</xbrli:endDate>`,
      `</xbrli:period>`,
      `</xbrli:context>`,
      `<xbrli:context id="${asOfId}">`,
      `<xbrli:entity>`,
      `<xbrli:identifier scheme="https://www.ssm.com.my/">${regNew}</xbrli:identifier>`,
      `</xbrli:entity>`,
      `<xbrli:period>`,
      `<xbrli:instant>${this.parseDate(this.data.applicationDate)}</xbrli:instant>`,
      `</xbrli:period>`,
      `</xbrli:context>`,
      `<ssmt-dei:NewCompanyRegistrationNumber contextRef="${fromToId}">${regNew}</ssmt-dei:NewCompanyRegistrationNumber>`,
      `<ssmt-dei:CompanyRegistrationNumber contextRef="${fromToId}">${this.escapeXml(this.data.registrationNumberOld.trim())}</ssmt-dei:CompanyRegistrationNumber>`,
      `<ssmt-dei:NameOfReportingEntity contextRef="${fromToId}">${this.escapeXml(this.data.companyName.trim())}</ssmt-dei:NameOfReportingEntity>`,
      `<ssmt-dei:OriginOfCompany contextRef="${fromToId}">Incorporated in Malaysia</ssmt-dei:OriginOfCompany>`,
      `<ssmt-dei:StatusOfCompany contextRef="${fromToId}">Private company</ssmt-dei:StatusOfCompany>`,
      `<ssmt-dei:TypeOfCompany contextRef="${fromToId}">Company limited by shares</ssmt-dei:TypeOfCompany>`,
      `<ssmt-dei:TypeOfSubmission contextRef="${fromToId}">${this.data.typeOfExtension}</ssmt-dei:TypeOfSubmission>`,
      `<ssmt-dei:NameAndVersionOfSoftwareUsedToGenerateXBRLFile contextRef="${fromToId}">MBRS_Preparation_Tool v2.2</ssmt-dei:NameAndVersionOfSoftwareUsedToGenerateXBRLFile>`,
      `<ssmt-dei:TaxonomyVersion contextRef="${fromToId}">SSMxT_2022v1.0</ssmt-dei:TaxonomyVersion>`,
      `<ssmt:CompanyFinancialYearStartDate contextRef="${asOfId}">${this.parseDate(this.data.fyeStartDate)}</ssmt:CompanyFinancialYearStartDate>`,
      `<ssmt:CompanyFinancialYearEndDate contextRef="${asOfId}">${this.parseDate(this.data.fyeEndDate)}</ssmt:CompanyFinancialYearEndDate>`,
      `<ssmt:CirculationDateOfFinancialStatements contextRef="${asOfId}">${this.parseDate(this.data.circulationDate)}</ssmt:CirculationDateOfFinancialStatements>`,
      `<ssmt:LastDateOfLodgementOfFinancialStatements contextRef="${asOfId}">${this.parseDate(this.data.lastDateToLodge)}</ssmt:LastDateOfLodgementOfFinancialStatements>`,
      `<ssmt:ProposedDateForExtensionOfTimeToLodgeFinancialStatementsAndReports contextRef="${asOfId}">${this.parseDate(this.data.proposedDateForExtension)}</ssmt:ProposedDateForExtensionOfTimeToLodgeFinancialStatementsAndReports>`,
      `<ssmt:TypeOfReasonsForExtensionOfTimeToLodgeFinancialStatementsAndReports contextRef="${asOfId}">${this.escapeXml(this.data.reasons.trim())}</ssmt:TypeOfReasonsForExtensionOfTimeToLodgeFinancialStatementsAndReports>`,
    ]

    return [
      `<?xml version="1.0" encoding="utf-8"?>`,
      `<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance" xmlns:link="http://www.w3.org/2003/linkbase" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:ssmt-dei="http://xbrl.ssm.com.my/taxonomy/2022-12-31/ssmt-dei-core" xmlns:ssmt="http://xbrl.ssm.com.my/taxonomy/2022-12-31/ssmt-cor" id="MBRS_Preparation_Tool_2.2">`,
      `<link:schemaRef xlink:type="simple" xlink:href="${schemaHref}" />`,
      ...body,
      `</xbrli:xbrl>`,
    ].join("\r\n")
  }

  private fromTo(): string {
    const start = this.dayjs(this.data.startDate).format("YYYYMMDD")
    const end = this.dayjs(this.data.endDate).format("YYYYMMDD")
    return `fromto_${start}_${end}`
  }

  private asOf(): string {
    const instant = this.dayjs(this.data.applicationDate).format("YYYYMMDD")
    return `asof_${instant}`
  }

  private parseDate(date: string): string {
    return this.dayjs(date).format("YYYY-MM-DD")
  }

  private escapeXml(value: string): string {
    return value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;")
  }
}
