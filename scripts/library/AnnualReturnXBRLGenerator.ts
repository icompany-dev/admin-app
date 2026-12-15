import type {
  ARShareholder,
  AnnualReturnData,
  GeneratedXBRLPackage,
  StructuredAddress,
} from "~/scripts/types/AnnualReturnXBRLGenerator"
import JSZip from "jszip"

export class AnnualReturnXBRLGenerator {
  annualReturnData: AnnualReturnData | null = null

  MBRS_HEADERS: string[] = [
    "D",
    "E",
    "F",
    "G",
    "H",
    "I",
    "J",
    "K",
    "L",
    "M",
    "N",
    "O",
    "P",
    "Q",
    "R",
    "S",
    "T",
    "U",
    "V",
    "W",
    "X",
    "Y",
    "Z",
  ] as const

  constructor() {}

  setAnnualReturnData(annualReturnData: AnnualReturnData): void {
    this.annualReturnData = annualReturnData
  }

  generateXBRLPackage(): GeneratedXBRLPackage | null {
    if (!this.annualReturnData) {
      return null
    }

    const sanitizedCompanyNo = this.annualReturnData.companyNumber.replace(/[^a-zA-Z0-9]/g, "_")
    const returnYear = this.annualReturnData.annualReturnDate
      ? this.annualReturnData.annualReturnDate.substring(0, 4)
      : "2024"
    let dayjs = useDayjs()
    const annualReturnDate = dayjs(this.annualReturnData.annualReturnDate).format("YYYYMMDD")
    const instanceFilename = `SCM_AR1_${sanitizedCompanyNo}_${annualReturnDate}.xml`
    const scmCsvFileName = `SCM_AR1_${sanitizedCompanyNo}_${annualReturnDate}.csv`
    const pmCsvFileName = `PM_AR1_${sanitizedCompanyNo}_${annualReturnDate}.csv`
    const zipFilename = `AR1_${sanitizedCompanyNo}_${annualReturnDate}.zip`

    const xbrlXml = this.buildARXBRLXml(this.annualReturnData)
    const pmCsv = this.buildShareholdingCsv(this.annualReturnData)
    const scmCsv = this.buildScmCsv()
    const manifestXml = this.buildARManifestXml(this.annualReturnData, instanceFilename)
    const calculationXml = this.buildARCalculationSummaryXml(this.annualReturnData)
    const validationReport = this.validateARDocuments(this.annualReturnData)

    return {
      filename: zipFilename,
      xbrlFilename: instanceFilename,
      scmCsvFileName: scmCsvFileName,
      pmCsvFileName: pmCsvFileName,
      zipBlob: new Blob([]),
      sizeBytes: 0,
      xbrlXml,
      pmCsv,
      scmCsv,
      // manifestXml,
      // calculationXml,
      validationReport,
    }
  }

  escapeXml(unsafe: string = ""): string {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;")
  }

  // buildARXBRLXml(arData: AnnualReturnData): string {
  //   const regAddress = `${arData.registeredOfficeAddress.addressLine1}, ${arData.registeredOfficeAddress.addressLine2}, ${arData.registeredOfficeAddress.postcode} ${arData.registeredOfficeAddress.city}, ${arData.registeredOfficeAddress.state}`
  //   const bizAddress = `${arData.businessAddress.addressLine1}, ${arData.businessAddress.addressLine2}, ${arData.businessAddress.postcode} ${arData.businessAddress.city}, ${arData.businessAddress.state}`

  //   let xml = `<?xml version="1.0" encoding="UTF-8"?>
  // <xbrli:xbrl
  //   xmlns:xbrli="http://www.xbrl.org/2003/instance"
  //   xmlns:link="http://www.xbrl.org/2003/linkbase"
  //   xmlns:xlink="http://www.w3.org/1999/xlink"
  //   xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
  //   xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  //   xmlns:ssm-ar="http://www.ssm.com.my/mbrs/ar/taxonomy/2023">

  //   <link:schemaRef
  //     xlink:type="simple"
  //     xlink:href="http://www.ssm.com.my/mbrs/ar/taxonomy/2023/ssm-mbrs-ar.xsd" />

  //   <xbrli:unit id="MYR">
  //     <xbrli:measure>iso4217:MYR</xbrli:measure>
  //   </xbrli:unit>
  //   <xbrli:unit id="shares">
  //     <xbrli:measure>xbrli:shares</xbrli:measure>
  //   </xbrli:unit>
  //   <xbrli:unit id="pure">
  //     <xbrli:measure>xbrli:pure</xbrli:measure>
  //   </xbrli:unit>

  //   <xbrli:context id="AR_Instant">
  //     <xbrli:entity>
  //       <xbrli:identifier scheme="http://www.ssm.com.my">${this.escapeXml(arData.companyNumber)}</xbrli:identifier>
  //     </xbrli:entity>
  //     <xbrli:period>
  //       <xbrli:instant>${arData.annualReturnDate}</xbrli:instant>
  //     </xbrli:period>
  //   </xbrli:context>

  //   <!-- Section 68 Companies Act 2016 - Annual Return Facts -->
  //   <ssm-ar:CompanyName contextRef="AR_Instant">${this.escapeXml(arData.companyName)}</ssm-ar:CompanyName>
  //   <ssm-ar:CompanyRegistrationNumber contextRef="AR_Instant">${this.escapeXml(arData.companyNumber)}</ssm-ar:CompanyRegistrationNumber>
  //   ${arData.oldCompanyNumber ? `<ssm-ar:OldCompanyRegistrationNumber contextRef="AR_Instant">${this.escapeXml(arData.oldCompanyNumber)}</ssm-ar:OldCompanyRegistrationNumber>` : ""}
  //   <ssm-ar:CompanyType contextRef="AR_Instant">${this.escapeXml(arData.companyType)}</ssm-ar:CompanyType>
  //   <ssm-ar:AnnualReturnDate contextRef="AR_Instant">${arData.annualReturnDate}</ssm-ar:AnnualReturnDate>
  //   <ssm-ar:FinancialYearEndDate contextRef="AR_Instant">${arData.financialYearEndDate}</ssm-ar:FinancialYearEndDate>
  //   ${arData.agmDate ? `<ssm-ar:DateOfAnnualGeneralMeeting contextRef="AR_Instant">${arData.agmDate}</ssm-ar:DateOfAnnualGeneralMeeting>` : ""}
  //   <ssm-ar:IsExemptPrivateCompany contextRef="AR_Instant">${arData.isExemptPrivateCompany ? "true" : "false"}</ssm-ar:IsExemptPrivateCompany>
  //   <ssm-ar:RegisteredOfficeAddress contextRef="AR_Instant">${this.escapeXml(regAddress)}</ssm-ar:RegisteredOfficeAddress>
  //   <ssm-ar:PrincipalPlaceOfBusiness contextRef="AR_Instant">${this.escapeXml(bizAddress)}</ssm-ar:PrincipalPlaceOfBusiness>
  //   <ssm-ar:PrincipalActivities contextRef="AR_Instant">${this.escapeXml(arData.principalActivities)}</ssm-ar:PrincipalActivities>
  //   <ssm-ar:MSICCode contextRef="AR_Instant">${this.escapeXml(arData.msicCode || (arData.msicCodes && arData.msicCodes[0]?.code) || "")}</ssm-ar:MSICCode>
  //   ${(arData.msicCodes && arData.msicCodes.length > 0
  //     ? arData.msicCodes
  //     : [{ id: "1", code: arData.msicCode, description: arData.principalActivities, isPrimary: true }]
  //   )
  //     .map(
  //       (m, idx) => `  <ssm-ar:BusinessActivityClassification item="${idx + 1}" contextRef="AR_Instant">
  //     <ssm-ar:MSICCodeNumber>${this.escapeXml(m.code)}</ssm-ar:MSICCodeNumber>
  //     <ssm-ar:MSICDescription>${this.escapeXml(m.description)}</ssm-ar:MSICDescription>
  //     <ssm-ar:IsPrimaryActivity>${idx === 0 ? "true" : "false"}</ssm-ar:IsPrimaryActivity>
  //   </ssm-ar:BusinessActivityClassification>`
  //     )
  //     .join("\n")}

  //   <!-- Share Capital -->
  // `

  //   for (let i = 0; i < arData.shareCapital.length; i++) {
  //     const sc = arData.shareCapital[i]
  //     xml += `  <ssm-ar:ShareCapitalClass contextRef="AR_Instant">${this.escapeXml(sc.shareClass)}</ssm-ar:ShareCapitalClass>\n`
  //     xml += `  <ssm-ar:NumberOfIssuedShares contextRef="AR_Instant" unitRef="shares" decimals="0">${sc.numberOfShares}</ssm-ar:NumberOfIssuedShares>\n`
  //     xml += `  <ssm-ar:AmountPaidUp contextRef="AR_Instant" unitRef="MYR" decimals="0">${sc.amountPaidUp}</ssm-ar:AmountPaidUp>\n`
  //   }

  //   xml += `\n  <!-- Register of Indebtedness & Charges -->\n`
  //   xml += `  <ssm-ar:HasRegisteredCharges contextRef="AR_Instant">${arData.indebtedness.hasCharges ? "true" : "false"}</ssm-ar:HasRegisteredCharges>\n`
  //   xml += `  <ssm-ar:TotalAmountSecuredIndebtedness contextRef="AR_Instant" unitRef="MYR" decimals="0">${arData.indebtedness.totalAmountSecured}</ssm-ar:TotalAmountSecuredIndebtedness>\n`

  //   xml += `\n  <!-- Directors -->\n`
  //   for (const dir of arData.directors) {
  //     xml += `  <ssm-ar:DirectorParticulars contextRef="AR_Instant">\n`
  //     xml += `    <ssm-ar:DirectorName>${this.escapeXml(dir.name)}</ssm-ar:DirectorName>\n`
  //     xml += `    <ssm-ar:DirectorIdNumber>${this.escapeXml(dir.idNumber)}</ssm-ar:DirectorIdNumber>\n`
  //     xml += `    <ssm-ar:DirectorDesignation>${this.escapeXml(dir.designation)}</ssm-ar:DirectorDesignation>\n`
  //     xml += `    <ssm-ar:DirectorNationality>${this.escapeXml(dir.nationality)}</ssm-ar:DirectorNationality>\n`
  //     xml += `    <ssm-ar:DirectorAppointmentDate>${dir.appointmentDate}</ssm-ar:DirectorAppointmentDate>\n`
  //     xml += `    <ssm-ar:DirectorAddress>${this.escapeXml(dir.residentialAddress)}</ssm-ar:DirectorAddress>\n`
  //     xml += `  </ssm-ar:DirectorParticulars>\n`
  //   }

  //   xml += `\n  <!-- Secretaries -->\n`
  //   for (const sec of arData.secretaries) {
  //     xml += `  <ssm-ar:SecretaryParticulars contextRef="AR_Instant">\n`
  //     xml += `    <ssm-ar:SecretaryName>${this.escapeXml(sec.name)}</ssm-ar:SecretaryName>\n`
  //     xml += `    <ssm-ar:SecretaryIdNumber>${this.escapeXml(sec.idNumber)}</ssm-ar:SecretaryIdNumber>\n`
  //     xml += `    <ssm-ar:SecretaryLicenseNumber>${this.escapeXml(sec.licenseNumber)}</ssm-ar:SecretaryLicenseNumber>\n`
  //     xml += `    <ssm-ar:SecretaryAppointmentDate>${sec.appointmentDate}</ssm-ar:SecretaryAppointmentDate>\n`
  //     xml += `  </ssm-ar:SecretaryParticulars>\n`
  //   }

  //   xml += `\n  <!-- Auditor -->\n`
  //   xml += `  <ssm-ar:AuditorParticulars contextRef="AR_Instant">\n`
  //   xml += `    <ssm-ar:AuditorFirmName>${this.escapeXml(arData.auditor.firmName)}</ssm-ar:AuditorFirmName>\n`
  //   xml += `    <ssm-ar:AuditorFirmNumber>${this.escapeXml(arData.auditor.firmNumber)}</ssm-ar:AuditorFirmNumber>\n`
  //   xml += `    <ssm-ar:AuditorAddress>${this.escapeXml(arData.auditor.firmAddress)}</ssm-ar:AuditorAddress>\n`
  //   xml += `  </ssm-ar:AuditorParticulars>\n`

  //   xml += `\n  <!-- Shareholders / Members -->\n`
  //   for (const sh of arData.shareholders) {
  //     xml += `  <ssm-ar:ShareholderParticulars contextRef="AR_Instant">\n`
  //     xml += `    <ssm-ar:ShareholderName>${this.escapeXml(sh.name)}</ssm-ar:ShareholderName>\n`
  //     xml += `    <ssm-ar:ShareholderIdOrReg>${this.escapeXml(sh.idOrRegNumber)}</ssm-ar:ShareholderIdOrReg>\n`
  //     xml += `    <ssm-ar:ShareholderClass>${this.escapeXml(sh.shareClass)}</ssm-ar:ShareholderClass>\n`
  //     xml += `    <ssm-ar:ShareholderNumberOfShares unitRef="shares" decimals="0">${sh.numberOfShares}</ssm-ar:ShareholderNumberOfShares>\n`
  //     xml += `    <ssm-ar:ShareholderPercentage unitRef="pure" decimals="2">${sh.percentage}</ssm-ar:ShareholderPercentage>\n`
  //     xml += `  </ssm-ar:ShareholderParticulars>\n`
  //   }

  //   xml += `</xbrli:xbrl>`
  //   return xml
  // }

  buildARManifestXml(arData: AnnualReturnData, instanceFilename: string): string {
    return `<?xml version="1.0" encoding="UTF-8"?>
  <mbrs:manifest
    xmlns:mbrs="http://www.ssm.com.my/mbrs/manifest/2023"
    version="2.0">
    <mbrs:header>
      <mbrs:creationDateTime>${new Date().toISOString()}</mbrs:creationDateTime>
      <mbrs:softwareName>SSM MBRS Preparation &amp; XBRL Generator</mbrs:softwareName>
      <mbrs:filingCategory>Section 68 Companies Act 2016</mbrs:filingCategory>
    </mbrs:header>
    <mbrs:filingDetails>
      <mbrs:companyName>${this.escapeXml(arData.companyName)}</mbrs:companyName>
      <mbrs:companyRegistrationNumber>${this.escapeXml(arData.companyNumber)}</mbrs:companyRegistrationNumber>
      <mbrs:filingType>Annual Return</mbrs:filingType>
      <mbrs:annualReturnDate>${arData.annualReturnDate}</mbrs:annualReturnDate>
    </mbrs:filingDetails>
    <mbrs:documents>
      <mbrs:document role="instance" type="xbrl" filename="${instanceFilename}" />
      <mbrs:document role="calculationSummary" type="xml" filename="calculation_summary.xml" />
    </mbrs:documents>
  </mbrs:manifest>`
  }

  buildARCalculationSummaryXml(arData: AnnualReturnData): string {
    const totalSharesIssued =
      arData.shareCapital.ordinarySharesCount +
      (arData.shareCapital.preferenceSharesCount ?? 0) +
      (arData.shareCapital.otherSharesCount ?? 0)
    const totalPaidUp =
      (arData.shareCapital.sharesPaidInCash ?? 0) + (arData.shareCapital.sharesPaidOtherwiseThanCash ?? 0)
    const totalShareholderShares = arData.shareholders.reduce((sum, item) => sum + item.numberOfShares, 0)
    const totalPercentage = arData.shareholders.reduce((sum, item) => sum + item.percentage, 0)

    const isShareCountMatched = totalSharesIssued === totalShareholderShares
    const isPercent100 = Math.abs(totalPercentage - 100) < 0.1

    return `<?xml version="1.0" encoding="UTF-8"?>
      <mbrs:calculationAudit xmlns:mbrs="http://www.ssm.com.my/mbrs/calc/2023">
        <mbrs:auditSummary>
          <mbrs:totalIssuedShares>${totalSharesIssued}</mbrs:totalIssuedShares>
          <mbrs:totalPaidUpAmountMYR>${totalPaidUp}</mbrs:totalPaidUpAmountMYR>
          <mbrs:totalShareholderShares>${totalShareholderShares}</mbrs:totalShareholderShares>
          <mbrs:totalPercentageCalculated>${totalPercentage.toFixed(2)}%</mbrs:totalPercentageCalculated>
          <mbrs:shareReconciliationStatus>${isShareCountMatched ? "MATCHED" : "DISCREPANCY"}</mbrs:shareReconciliationStatus>
          <mbrs:percentageReconciliationStatus>${isPercent100 ? "100%_VALID" : "CHECK_PERCENTAGES"}</mbrs:percentageReconciliationStatus>
        </mbrs:auditSummary>
      </mbrs:calculationAudit>`
  }

  buildShareholdingCsv(arData: AnnualReturnData): string {
    const rows: string[][] = arData.shareholders.map((s, index) => {
      const seq = String(index + 1).padStart(4, "0")
      const holdingType = s.isCorporate ? "Corporate" : "Individual"

      const idType = s.isCorporate ? "Registration Number" : s.isMalaysian ? "MyKad" : "Passport number"

      const passportExpiry = !s.isCorporate && !s.isMalaysian ? s.passportExpiryDate : ""
      const nationality = s.isMalaysian ? "MALAYSIA" : s.nationalityOrCountry
      const race = s.isCorporate ? "" : s.isMalaysian ? s.race : "FOREIGNER"
      const gender = s.isCorporate ? "" : s.gender
      const birthdate = s.isCorporate ? "" : s.birthdate
      const category = s.isMalaysian ? s.shareholdingCategory : "Non-citizens"

      // Explicit 23-column map (Columns D through Z)
      const columns = [
        seq, // D: No.
        seq, // E: Sub-no.
        holdingType, // F: Individual / Corporate
        "", // G: Reserved
        "", // H: Reserved
        s.name, // I: Name
        idType, // J: ID Type
        s.idOrRegNumber, // K: ID / Reg No.
        passportExpiry, // L: Passport Expiry
        nationality, // M: Nationality / Country of Inc.
        race, // N: Race
        gender, // O: Gender
        birthdate, // P: Date of Birth
        s.address1, // Q: Address 1
        s.address2, // R: Address 2
        s.address3, // S: Address 3 (present in official baseline!)
        s.postcode, // T: Postcode
        s.city, // U: City
        s.state, // V: State
        s.country, // W: Country
        s.numberOfShares, // X: Number of Shares
        `${s.shareClass} shares`, // Y: Class of Shares
        category, // Z: Shareholding Category
      ]

      return columns.map(this.sanitizeCell)
    })

    const totalShares = arData.shareholders.reduce((sum, s) => sum + (Number(s.numberOfShares) || 0), 0)

    // Build 23-column Total row so trailing tabs for Y and Z match official output
    const totalRow = new Array<string>(this.MBRS_HEADERS.length).fill("")
    totalRow[0] = "Total"
    totalRow[20] = String(totalShares) // Column X (index 20)

    const allLines = [this.MBRS_HEADERS.join("\t"), ...rows.map((r) => r.join("\t")), totalRow.join("\t")]

    // Use Windows CRLF (\r\n) to match official SSM MBRS Preparation Tool output
    return allLines.join("\r\n")
  }

  sanitizeCell(value: string | number | undefined | null): string {
    if (value === undefined || value === null) return ""
    return String(value)
      .replace(/[\t\r\n]+/g, " ")
      .trim()
  }

  buildScmCsv(): string {
    return `D	E	F	G	H	I	J	K	L	M	N	O	P	Q	R	S	T	U	V`
  }

  validateARDocuments(arData: AnnualReturnData) {
    const errors: string[] = []
    const warnings: string[] = []

    if (!arData.companyName) errors.push("Company Name is required.")
    if (!arData.companyNumber) errors.push("Company Registration Number is required.")
    if (!arData.annualReturnDate) errors.push("Annual Return Date is required.")
    if (!arData.directors || arData.directors.length === 0) errors.push("At least one Director is required.")
    if (!arData.secretaries || arData.secretaries.length === 0)
      errors.push("At least one qualified Company Secretary is required.")
    if (!arData.shareholders || arData.shareholders.length === 0) errors.push("Shareholders particulars are required.")

    // Validate MSIC Codes (SSM permits up to 3)
    const primaryMsic = arData.msicCode || (arData.msicCodes && arData.msicCodes[0]?.code) || ""
    if (!primaryMsic || primaryMsic.trim().length === 0) {
      errors.push("Primary MSIC 5-digit code is required under Section 68(1)(a).")
    } else if (!/^\d{5}$/.test(primaryMsic.trim())) {
      warnings.push(`Primary MSIC code "${primaryMsic}" should be exactly 5 digits (e.g. 62010).`)
    }

    if (arData.msicCodes) {
      arData.msicCodes.forEach((m, idx) => {
        if (m.code && !/^\d{5}$/.test(m.code.trim())) {
          warnings.push(`MSIC code #${idx + 1} (${m.code}) is not a standard 5-digit format.`)
        }
      })
    }

    const totalSharesIssued =
      arData.shareCapital.ordinarySharesCount +
      (arData.shareCapital.preferenceSharesCount ?? 0) +
      (arData.shareCapital.otherSharesCount ?? 0)
    const totalShareholderShares = arData.shareholders.reduce((sum, item) => sum + item.numberOfShares, 0)
    if (totalSharesIssued > 0 && totalSharesIssued !== totalShareholderShares) {
      warnings.push(
        `Share Capital mismatch: Issued shares (${totalSharesIssued.toLocaleString()}) does not equal allocated shareholder shares (${totalShareholderShares.toLocaleString()}).`
      )
    }

    const factCount = 12 + arData.directors.length * 6 + arData.shareholders.length * 5 + arData.secretaries.length * 4

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      factCount,
    }
  }

  async createZipBlobFromPackage(
    instanceFilename: string,
    scmCsvFileName: string,
    pmCsvFileName: string,
    xbrlXml: string,
    pmCsv: string,
    scmCsv: string,
    extraFiles: Record<string, string> = {}
  ): Promise<{ zipBlob: Blob; sizeBytes: number }> {
    const zip = new JSZip()
    zip.file(instanceFilename, xbrlXml)
    zip.file(pmCsvFileName, pmCsv)
    zip.file(scmCsvFileName, scmCsv)

    // zip.file(
    //   "filing_metadata.json",
    //   JSON.stringify(
    //     {
    //       system: "Malaysian Business Reporting System (MBRS)",
    //       authority: "Suruhanjaya Syarikat Malaysia (SSM)",
    //       filingType: "Annual Return",
    //       statutorySection: "Section 68 Companies Act 2016",
    //       companyName: this.annualReturnData?.companyName,
    //       companyNumber: `${this.annualReturnData?.companyNumber} (${this.annualReturnData?.oldCompanyNumber})`,
    //       annualReturnDate: this.annualReturnData?.annualReturnDate,
    //       generatedAt: new Date().toISOString(),
    //       directorsCount: this.annualReturnData?.directors.length ?? 1,
    //       shareholdersCount: this.annualReturnData?.shareholders.length ?? 1,
    //       issuedCapital: this.annualReturnData?.shareCapital,
    //     },
    //     null,
    //     2
    //   )
    // )

    for (const [name, content] of Object.entries(extraFiles)) {
      zip.file(name, content)
    }

    const zipBlob = await zip.generateAsync({
      type: "blob",
      compression: "DEFLATE",
      compressionOptions: { level: 9 },
    })

    return {
      zipBlob,
      sizeBytes: zipBlob.size,
    }
  }

  // Build the complete XML
  stripSeparators(val: string | undefined | null): string {
    if (!val) return ""
    return val.replace(/[-/\s]+/g, "").toUpperCase()
  }

  formatRatio(part: number, total: number): string {
    if (!total || total <= 0 || !part) return "0"
    const ratio = part / total
    return Number.isInteger(ratio) ? String(ratio) : Number(ratio.toFixed(6)).toString()
  }

  getPreviousDay(isoDate: string): string {
    const [y, m, d] = isoDate.split("-").map(Number)
    const dt = new Date(Date.UTC(y, m - 1, d - 1))
    return dt.toISOString().slice(0, 10)
  }

  buildContext(
    id: string,
    regNo: string,
    period: { instant: string } | { start: string; end: string },
    scenarioXml?: string
  ): string {
    const periodBlock =
      "instant" in period
        ? `<xbrli:instant>${period.instant}</xbrli:instant>`
        : `<xbrli:startDate>${period.start}</xbrli:startDate>\r\n<xbrli:endDate>${period.end}</xbrli:endDate>`

    const scenarioBlock = scenarioXml ? `\r\n<xbrli:scenario>\r\n${scenarioXml}\r\n</xbrli:scenario>` : ""

    return [
      `<xbrli:context id="${id}">`,
      `<xbrli:entity>`,
      `<xbrli:identifier scheme="https://www.ssm.com.my/">${this.escapeXml(regNo)}</xbrli:identifier>`,
      `</xbrli:entity>`,
      `<xbrli:period>`,
      periodBlock,
      `</xbrli:period>${scenarioBlock}`,
      `</xbrli:context>`,
    ].join("\r\n")
  }

  emitAddressFacts(addr: StructuredAddress, durationContextId: string, instantContextId: string): string[] {
    const facts: string[] = []
    if (addr.addressLine1) {
      facts.push(
        `<ssmt:AddressOne contextRef="${durationContextId}">${this.escapeXml(addr.addressLine1.toUpperCase())}</ssmt:AddressOne>`
      )
    }
    if (addr.addressLine2) {
      facts.push(
        `<ssmt:AddressTwo contextRef="${durationContextId}">${this.escapeXml(addr.addressLine2.toUpperCase())}</ssmt:AddressTwo>`
      )
    }
    if (addr.addressLine3) {
      facts.push(
        `<ssmt:AddressThree contextRef="${durationContextId}">${this.escapeXml(addr.addressLine3.toUpperCase())}</ssmt:AddressThree>`
      )
    }
    facts.push(`<ssmt:Postcode contextRef="${instantContextId}">${this.escapeXml(addr.postcode)}</ssmt:Postcode>`)
    facts.push(`<ssmt:Town contextRef="${instantContextId}">${this.escapeXml(addr.city.toUpperCase())}</ssmt:Town>`)
    facts.push(`<ssmt:State contextRef="${instantContextId}">${this.escapeXml(addr.state.toUpperCase())}</ssmt:State>`)
    facts.push(
      `<ssmt:Country contextRef="${instantContextId}">${this.escapeXml((addr.country || "MYS").toUpperCase())}</ssmt:Country>`
    )
    return facts
  }

  buildARXBRLXml(arData: AnnualReturnData): string {
    const regNo = this.stripSeparators(arData.companyNumber)
    const asOfDate = arData.annualReturnDate
    const startDate = arData.periodStartDate || this.getPreviousDay(asOfDate)

    const asOfKey = asOfDate.replace(/-/g, "")
    const fromToKey = `${startDate.replace(/-/g, "")}_${asOfKey}`

    const instantPeriod = { instant: asOfDate }
    const durationPeriod = { start: startDate, end: asOfDate }

    const contexts: string[] = [
      this.buildContext(`fromto_${fromToKey}`, regNo, durationPeriod),
      this.buildContext(`asof_${asOfKey}`, regNo, instantPeriod),
      this.buildContext(
        `fromto_${fromToKey}_AddressOfRegisteredOfficeMember`,
        regNo,
        durationPeriod,
        `<xbrldi:explicitMember dimension="ssmt:ParticularsOfCompanyAxis">ssmt:AddressOfRegisteredOfficeMember</xbrldi:explicitMember>`
      ),
      this.buildContext(
        `asof_${asOfKey}_AddressOfRegisteredOfficeMember`,
        regNo,
        instantPeriod,
        `<xbrldi:explicitMember dimension="ssmt:ParticularsOfCompanyAxis">ssmt:AddressOfRegisteredOfficeMember</xbrldi:explicitMember>`
      ),
    ]

    // Principal Places of Business Contexts (0001..N)
    const bizAddresses =
      arData.businessAddresses.length > 0 ? arData.businessAddresses : [arData.registeredOfficeAddress]
    bizAddresses.forEach((_, idx) => {
      const seq = String(idx + 1).padStart(4, "0")
      const scenario = `<xbrldi:typedMember dimension="ssmt:AddressOfPrincipalPlacesOfBusinessAxis"><ssmt:AddressCount>${seq}</ssmt:AddressCount></xbrldi:typedMember>`
      contexts.push(
        this.buildContext(
          `fromto_${fromToKey}_AddressOfPrincipalPlacesOfBusinessAxis_${seq}`,
          regNo,
          durationPeriod,
          scenario
        )
      )
      contexts.push(
        this.buildContext(
          `asof_${asOfKey}_AddressOfPrincipalPlacesOfBusinessAxis_${seq}`,
          regNo,
          instantPeriod,
          scenario
        )
      )
    })

    // Nature of Business Contexts (Always emit BusinessOne..Three)
    for (const member of ["BusinessOneMember", "BusinessTwoMember", "BusinessThreeMember"]) {
      contexts.push(
        this.buildContext(
          `fromto_${fromToKey}_${member}`,
          regNo,
          durationPeriod,
          `<xbrldi:explicitMember dimension="ssmt:NatureOfBusinessAxis">ssmt:${member}</xbrldi:explicitMember>`
        )
      )
    }

    // Share Type Contexts
    for (const member of ["OrdinarySharesMember", "PreferenceSharesMember", "OtherKindsOfSharesMember"]) {
      contexts.push(
        this.buildContext(
          `asof_${asOfKey}_${member}`,
          regNo,
          instantPeriod,
          `<xbrldi:explicitMember dimension="ssmt:TypeOfSharesAxis">ssmt:${member}</xbrldi:explicitMember>`
        )
      )
    }

    // Director Contexts (0001..N)
    arData.directors.forEach((_, idx) => {
      const seq = String(idx + 1).padStart(4, "0")
      const countScenario = `<xbrldi:typedMember dimension="ssmt:DirectorCountAxis"><ssmt:DirectorCount>${seq}</ssmt:DirectorCount></xbrldi:typedMember>`
      const addrScenario = [
        `<xbrldi:explicitMember dimension="ssmt:ParticularsOfCompanyAxis">ssmt:AddressOfResidenceOfDirectorsMember</xbrldi:explicitMember>`,
        countScenario,
      ].join("\r\n")

      contexts.push(this.buildContext(`asof_${asOfKey}_DirectorCountAxis_${seq}`, regNo, instantPeriod, countScenario))
      contexts.push(
        this.buildContext(
          `fromto_${fromToKey}_AddressOfResidenceOfDirectorsMember_DirectorCountAxis_${seq}`,
          regNo,
          durationPeriod,
          addrScenario
        )
      )
      contexts.push(
        this.buildContext(
          `asof_${asOfKey}_AddressOfResidenceOfDirectorsMember_DirectorCountAxis_${seq}`,
          regNo,
          instantPeriod,
          addrScenario
        )
      )
    })

    // Secretary Contexts (0001..N)
    arData.secretaries.forEach((_, idx) => {
      const seq = String(idx + 1).padStart(4, "0")
      const countScenario = `<xbrldi:typedMember dimension="ssmt:SecretaryCountAxis"><ssmt:SecretaryCount>${seq}</ssmt:SecretaryCount></xbrldi:typedMember>`
      const addrScenario = [
        `<xbrldi:explicitMember dimension="ssmt:ParticularsOfCompanyAxis">ssmt:AddressOfResidenceOfSecretaryMember</xbrldi:explicitMember>`,
        countScenario,
      ].join("\r\n")

      contexts.push(this.buildContext(`asof_${asOfKey}_SecretaryCountAxis_${seq}`, regNo, instantPeriod, countScenario))
      contexts.push(
        this.buildContext(`fromto_${fromToKey}_SecretaryCountAxis_${seq}`, regNo, durationPeriod, countScenario)
      )
      contexts.push(
        this.buildContext(
          `fromto_${fromToKey}_AddressOfResidenceOfSecretaryMember_SecretaryCountAxis_${seq}`,
          regNo,
          durationPeriod,
          addrScenario
        )
      )
      contexts.push(
        this.buildContext(
          `asof_${asOfKey}_AddressOfResidenceOfSecretaryMember_SecretaryCountAxis_${seq}`,
          regNo,
          instantPeriod,
          addrScenario
        )
      )
    })

    // 6 Shareholding Classification Contexts
    const classificationMembers = [
      "CitizensWhoAreMalaysAndNativesMember",
      "CitizensWhoAreNonMalaysAndNonNativesMember",
      "NonCitizensMember",
      "BodiesCorporateControlledByCitizensWhoAreMalaysAndNativesMember",
      "BodiesCorporateControlledByCitizensWhoAreNonMalaysAndNonNativesMember",
      "BodiesCorporateControlledByNonCitizensMember",
    ] as const

    for (const member of classificationMembers) {
      contexts.push(
        this.buildContext(
          `asof_${asOfKey}_${member}`,
          regNo,
          instantPeriod,
          `<xbrldi:explicitMember dimension="ssmt:ClassificationOfShareholdingAxis">ssmt:${member}</xbrldi:explicitMember>`
        )
      )
    }

    // --- FACTS EMISSION ---
    const facts: string[] = [
      `<ssmt-dei:NewCompanyRegistrationNumber contextRef="fromto_${fromToKey}">${this.escapeXml(regNo)}</ssmt-dei:NewCompanyRegistrationNumber>`,
    ]

    if (arData.oldCompanyNumber) {
      facts.push(
        `<ssmt-dei:CompanyRegistrationNumber contextRef="fromto_${fromToKey}">${this.escapeXml(arData.oldCompanyNumber.toUpperCase())}</ssmt-dei:CompanyRegistrationNumber>`
      )
    }

    facts.push(
      `<ssmt-dei:NameOfReportingEntity contextRef="fromto_${fromToKey}">${this.escapeXml(arData.companyName.toUpperCase())}</ssmt-dei:NameOfReportingEntity>`,
      `<ssmt-dei:CalendarYearOfAnnualReturn contextRef="asof_${asOfKey}">${this.escapeXml(asOfDate.slice(0, 4))}</ssmt-dei:CalendarYearOfAnnualReturn>`,
      `<ssmt-dei:DateOfAnnualReturn contextRef="asof_${asOfKey}">${this.escapeXml(asOfDate)}</ssmt-dei:DateOfAnnualReturn>`,
      `<ssmt-dei:OriginOfCompany contextRef="fromto_${fromToKey}">${this.escapeXml(arData.originOfCompany || "Incorporated in Malaysia")}</ssmt-dei:OriginOfCompany>`,
      `<ssmt-dei:StatusOfCompany contextRef="fromto_${fromToKey}">${this.escapeXml(arData.statusOfCompany || "Private company")}</ssmt-dei:StatusOfCompany>`,
      `<ssmt-dei:TypeOfCompany contextRef="fromto_${fromToKey}">${this.escapeXml(arData.companyType || "Company limited by shares")}</ssmt-dei:TypeOfCompany>`,
      `<ssmt-dei:ApplicationOfSubmission contextRef="fromto_${fromToKey}">${this.escapeXml(arData.applicationOfSubmission || "Ordinary filing")}</ssmt-dei:ApplicationOfSubmission>`,
      `<ssmt-dei:TypeOfSubmission contextRef="fromto_${fromToKey}">AR1</ssmt-dei:TypeOfSubmission>`,
      `<ssmt-dei:WhetherCompanyPreparingAnnualReturnForFirstTimeSinceIncorporation contextRef="fromto_${fromToKey}">${arData.isFirstAnnualReturn ? "Yes" : "No"}</ssmt-dei:WhetherCompanyPreparingAnnualReturnForFirstTimeSinceIncorporation>`,
      `<ssmt-dei:DisclosureOnNumberOfMembersOfPublicCompany contextRef="asof_${asOfKey}">${this.escapeXml(arData.publicCompanyMemberDisclosure || "Company with equal to or less than five hundred members")}</ssmt-dei:DisclosureOnNumberOfMembersOfPublicCompany>`,
      `<ssmt-dei:TaxonomyVersion contextRef="fromto_${fromToKey}">SSMxT_2022v1.0</ssmt-dei:TaxonomyVersion>`,
      `<ssmt-dei:NameAndVersionOfSoftwareUsedToGenerateXBRLFile contextRef="fromto_${fromToKey}">MBRS_Preparation_Tool v2.2</ssmt-dei:NameAndVersionOfSoftwareUsedToGenerateXBRLFile>`,
      ...this.emitAddressFacts(
        arData.registeredOfficeAddress,
        `fromto_${fromToKey}_AddressOfRegisteredOfficeMember`,
        `asof_${asOfKey}_AddressOfRegisteredOfficeMember`
      )
    )

    // Business Addresses
    bizAddresses.forEach((addr, idx) => {
      const seq = String(idx + 1).padStart(4, "0")
      facts.push(
        ...this.emitAddressFacts(
          addr,
          `fromto_${fromToKey}_AddressOfPrincipalPlacesOfBusinessAxis_${seq}`,
          `asof_${asOfKey}_AddressOfPrincipalPlacesOfBusinessAxis_${seq}`
        )
      )
    })

    // MSIC Activities
    facts.push(
      `<ssmt:NatureOfBusinessExplanatory contextRef="fromto_${fromToKey}">${this.escapeXml(arData.principalActivities.toUpperCase())}</ssmt:NatureOfBusinessExplanatory>`
    )
    const bizMemberNames = ["BusinessOneMember", "BusinessTwoMember", "BusinessThreeMember"]
    arData.msicCodes?.slice(0, 3).forEach((m, idx) => {
      const ctx = `fromto_${fromToKey}_${bizMemberNames[idx]}`
      facts.push(`<ssmt:MSICCode contextRef="${ctx}">${this.escapeXml(m.code)}</ssmt:MSICCode>`)
      facts.push(
        `<ssmt:DescriptionOfBusiness contextRef="${ctx}">${this.escapeXml(m.description.toUpperCase())}</ssmt:DescriptionOfBusiness>`
      )
    })

    // Share Capital
    const sc = arData.shareCapital
    const ordCount = sc.ordinarySharesCount || 0
    const prefCount = sc.preferenceSharesCount || 0
    const otherCount = sc.otherSharesCount || 0
    const totalShares = ordCount + prefCount + otherCount

    const ordPaid = sc.ordinarySharesPaidAmount || 0
    const prefPaid = sc.preferenceSharesPaidAmount || 0
    const otherPaid = sc.otherSharesPaidAmount || 0
    const totalPaid = ordPaid + prefPaid + otherPaid
    const cashShares = sc.sharesPaidInCash ?? totalShares

    facts.push(
      `<ssmt:CurrencyUsedForReportingAmountOfShares contextRef="asof_${asOfKey}">MYR</ssmt:CurrencyUsedForReportingAmountOfShares>`,
      `<ssmt:NumberOfSharesSubjectToPaymentsWhollyInCash contextRef="asof_${asOfKey}_OrdinarySharesMember" unitRef="share" decimals="INF">${cashShares}</ssmt:NumberOfSharesSubjectToPaymentsWhollyInCash>`,
      `<ssmt:NumberOfSharesSubjectToPaymentsWhollyInCash contextRef="asof_${asOfKey}" unitRef="share" decimals="INF">${cashShares}</ssmt:NumberOfSharesSubjectToPaymentsWhollyInCash>`,
      `<ssmt:NumberOfSharesSubjectToPaymentOtherwiseThanCash contextRef="asof_${asOfKey}" unitRef="share" decimals="INF">${sc.sharesPaidOtherwiseThanCash || 0}</ssmt:NumberOfSharesSubjectToPaymentOtherwiseThanCash>`,
      `<ssmt:NumberOfSharesIssued contextRef="asof_${asOfKey}_OrdinarySharesMember" unitRef="share" decimals="INF">${ordCount}</ssmt:NumberOfSharesIssued>`,
      `<ssmt:NumberOfSharesIssued contextRef="asof_${asOfKey}_PreferenceSharesMember" unitRef="share" decimals="INF">${prefCount}</ssmt:NumberOfSharesIssued>`,
      `<ssmt:NumberOfSharesIssued contextRef="asof_${asOfKey}_OtherKindsOfSharesMember" unitRef="share" decimals="INF">${otherCount}</ssmt:NumberOfSharesIssued>`,
      `<ssmt:NumberOfSharesIssued contextRef="asof_${asOfKey}" unitRef="share" decimals="INF">${totalShares}</ssmt:NumberOfSharesIssued>`,
      `<ssmt:NumberOfSharesForfeited contextRef="asof_${asOfKey}" unitRef="share" decimals="INF">${sc.sharesForfeitedCount || 0}</ssmt:NumberOfSharesForfeited>`,
      `<ssmt:NumberOfSharesHeldAsTreasuryShares contextRef="asof_${asOfKey}" unitRef="share" decimals="INF">${sc.treasurySharesCount || 0}</ssmt:NumberOfSharesHeldAsTreasuryShares>`,
      `<ssmt:AmountOfSharesIssuedAsFullyPaid contextRef="asof_${asOfKey}_OrdinarySharesMember" unitRef="MYR" decimals="0">${ordPaid}</ssmt:AmountOfSharesIssuedAsFullyPaid>`,
      `<ssmt:AmountOfSharesIssuedAsFullyPaid contextRef="asof_${asOfKey}" unitRef="MYR" decimals="0">${totalPaid}</ssmt:AmountOfSharesIssuedAsFullyPaid>`,
      `<ssmt:AmountOfSharesIssuedAsPartlyUnpaid contextRef="asof_${asOfKey}" unitRef="MYR" decimals="0">${sc.sharesPartlyUnpaidAmount || 0}</ssmt:AmountOfSharesIssuedAsPartlyUnpaid>`,
      `<ssmt:AmountOfIssuedShareCapital contextRef="asof_${asOfKey}_OrdinarySharesMember" unitRef="MYR" decimals="0">${ordPaid}</ssmt:AmountOfIssuedShareCapital>`,
      `<ssmt:AmountOfIssuedShareCapital contextRef="asof_${asOfKey}_PreferenceSharesMember" unitRef="MYR" decimals="0">${prefPaid}</ssmt:AmountOfIssuedShareCapital>`,
      `<ssmt:AmountOfIssuedShareCapital contextRef="asof_${asOfKey}_OtherKindsOfSharesMember" unitRef="MYR" decimals="0">${otherPaid}</ssmt:AmountOfIssuedShareCapital>`,
      `<ssmt:AmountOfIssuedShareCapital contextRef="asof_${asOfKey}" unitRef="MYR" decimals="0">${totalPaid}</ssmt:AmountOfIssuedShareCapital>`,
      `<ssmt:AmountOfSharesCalledUp contextRef="asof_${asOfKey}" unitRef="MYR" decimals="0">0</ssmt:AmountOfSharesCalledUp>`,
      `<ssmt:AmountOfCallsReceivedIncludingPaymentsOnApplicationAndAllotment contextRef="asof_${asOfKey}" unitRef="MYR" decimals="0">0</ssmt:AmountOfCallsReceivedIncludingPaymentsOnApplicationAndAllotment>`,
      `<ssmt:AmountAgreedToBeConsideredAsPaidOnSharesWhichHaveBeenIssuedAsFullyPaidUpOtherwiseThanInCash contextRef="asof_${asOfKey}" unitRef="MYR" decimals="0">0</ssmt:AmountAgreedToBeConsideredAsPaidOnSharesWhichHaveBeenIssuedAsFullyPaidUpOtherwiseThanInCash>`,
      `<ssmt:AmountAgreedToBeConsideredAsPaidOnSharesWhichHaveBeenIssuedAsPartlyPaidUpOtherwiseThanInCash contextRef="asof_${asOfKey}" unitRef="MYR" decimals="0">0</ssmt:AmountAgreedToBeConsideredAsPaidOnSharesWhichHaveBeenIssuedAsPartlyPaidUpOtherwiseThanInCash>`,
      `<ssmt:AmountOfCallsUnpaid contextRef="asof_${asOfKey}" unitRef="MYR" decimals="0">0</ssmt:AmountOfCallsUnpaid>`,
      `<ssmt:AmountPaidOnSharesForfeited contextRef="asof_${asOfKey}" unitRef="MYR" decimals="0">0</ssmt:AmountPaidOnSharesForfeited>`
    )

    // Directors
    arData.directors.forEach((dir, idx) => {
      const seq = String(idx + 1).padStart(4, "0")
      const ctx = `asof_${asOfKey}_DirectorCountAxis_${seq}`
      facts.push(
        `<ssmt:Name contextRef="${ctx}">${this.escapeXml(dir.name.toUpperCase())}</ssmt:Name>`,
        `<ssmt:DesignationOfDirector contextRef="${ctx}">${this.escapeXml(dir.designation || "Director")}</ssmt:DesignationOfDirector>`,
        `<ssmt:TypeOfIdentification contextRef="${ctx}">${this.escapeXml(dir.idType || "MyKad")}</ssmt:TypeOfIdentification>`,
        `<ssmt:IdentificationNumber contextRef="${ctx}">${this.escapeXml(this.stripSeparators(dir.idNumber))}</ssmt:IdentificationNumber>`,
        `<ssmt:Nationality contextRef="${ctx}">${this.escapeXml(dir.nationality.toUpperCase())}</ssmt:Nationality>`
      )
      if (dir.race) facts.push(`<ssmt:Race contextRef="${ctx}">${this.escapeXml(dir.race.toUpperCase())}</ssmt:Race>`)
      facts.push(
        `<ssmt:Gender contextRef="${ctx}">${this.escapeXml(dir.gender)}</ssmt:Gender>`,
        `<ssmt:DateOfBirth contextRef="${ctx}">${this.escapeXml(dir.birthdate)}</ssmt:DateOfBirth>`,
        ...this.emitAddressFacts(
          dir.residentialAddress,
          `fromto_${fromToKey}_AddressOfResidenceOfDirectorsMember_DirectorCountAxis_${seq}`,
          `asof_${asOfKey}_AddressOfResidenceOfDirectorsMember_DirectorCountAxis_${seq}`
        )
      )
      if (dir.email)
        facts.push(`<ssmt:Email contextRef="${ctx}">${this.escapeXml(dir.email.toUpperCase())}</ssmt:Email>`)
      if (dir.designation)
        facts.push(
          `<ssmt:BusinessOccupation contextRef="${ctx}">${this.escapeXml(dir.designation.toUpperCase())}</ssmt:BusinessOccupation>`
        )
    })

    // Secretaries
    arData.secretaries.forEach((sec, idx) => {
      const seq = String(idx + 1).padStart(4, "0")
      const ctx = `asof_${asOfKey}_SecretaryCountAxis_${seq}`
      const durCtx = `fromto_${fromToKey}_SecretaryCountAxis_${seq}`
      facts.push(
        `<ssmt:Name contextRef="${ctx}">${this.escapeXml(sec.name.toUpperCase())}</ssmt:Name>`,
        `<ssmt:TypeOfIdentification contextRef="${ctx}">${this.escapeXml(sec.idType || "MyKad")}</ssmt:TypeOfIdentification>`,
        `<ssmt:IdentificationNumber contextRef="${ctx}">${this.escapeXml(this.stripSeparators(sec.idNumber))}</ssmt:IdentificationNumber>`,
        `<ssmt:ProfessionalType contextRef="${ctx}">${this.escapeXml(sec.professionalType)}</ssmt:ProfessionalType>`,
        `<ssmt:LicensedSecretaryNumberOrMembershipNumber contextRef="${ctx}">${this.escapeXml(this.stripSeparators(sec.licenseNumber))}</ssmt:LicensedSecretaryNumberOrMembershipNumber>`
      )
      if (sec.practicingCertificateNumber) {
        facts.push(
          `<ssmt:LicensedSecretaryPracticingCertificateNumber contextRef="${durCtx}">${this.escapeXml(this.stripSeparators(sec.practicingCertificateNumber))}</ssmt:LicensedSecretaryPracticingCertificateNumber>`
        )
      }
      facts.push(
        `<ssmt:Nationality contextRef="${ctx}">${this.escapeXml(sec.nationality.toUpperCase())}</ssmt:Nationality>`
      )
      if (sec.race) facts.push(`<ssmt:Race contextRef="${ctx}">${this.escapeXml(sec.race.toUpperCase())}</ssmt:Race>`)
      facts.push(
        `<ssmt:Gender contextRef="${ctx}">${this.escapeXml(sec.gender)}</ssmt:Gender>`,
        `<ssmt:DateOfBirth contextRef="${ctx}">${this.escapeXml(sec.birthdate)}</ssmt:DateOfBirth>`,
        ...this.emitAddressFacts(
          sec.residentialAddress,
          `fromto_${fromToKey}_AddressOfResidenceOfSecretaryMember_SecretaryCountAxis_${seq}`,
          `asof_${asOfKey}_AddressOfResidenceOfSecretaryMember_SecretaryCountAxis_${seq}`
        )
      )
    })

    // Aggregate Shareholding Classification
    const cls = arData.shareholdingClassification
    const classifiedTotal =
      cls.malayAndNativesCount +
      cls.nonMalayAndNonNativesCount +
      cls.nonCitizensCount +
      cls.corpMalayAndNativesCount +
      cls.corpNonMalayAndNonNativesCount +
      cls.corpNonCitizensCount

    facts.push(
      `<ssmt:NumberOfSharesHeldOfCompanyWithEqualToOrLessThanFiveHundredMembers contextRef="asof_${asOfKey}" unitRef="share" decimals="INF">${classifiedTotal}</ssmt:NumberOfSharesHeldOfCompanyWithEqualToOrLessThanFiveHundredMembers>`
    )

    const classificationMap: Array<[string, number]> = [
      ["CitizensWhoAreMalaysAndNativesMember", cls.malayAndNativesCount],
      ["CitizensWhoAreNonMalaysAndNonNativesMember", cls.nonMalayAndNonNativesCount],
      ["NonCitizensMember", cls.nonCitizensCount],
      ["BodiesCorporateControlledByCitizensWhoAreMalaysAndNativesMember", cls.corpMalayAndNativesCount],
      ["BodiesCorporateControlledByCitizensWhoAreNonMalaysAndNonNativesMember", cls.corpNonMalayAndNonNativesCount],
      ["BodiesCorporateControlledByNonCitizensMember", cls.corpNonCitizensCount],
    ]

    for (const [member, count] of classificationMap) {
      const ctx = `asof_${asOfKey}_${member}`
      facts.push(
        `<ssmt:NumberOfSharesHeld contextRef="${ctx}" unitRef="share" decimals="INF">${count}</ssmt:NumberOfSharesHeld>`,
        `<ssmt:PercentageOfShareholdingHeld contextRef="${ctx}" unitRef="PURE" decimals="INF">${this.formatRatio(count, classifiedTotal)}</ssmt:PercentageOfShareholdingHeld>`
      )
    }

    facts.push(
      `<ssmt:NumberOfSharesHeld contextRef="asof_${asOfKey}" unitRef="share" decimals="INF">${classifiedTotal}</ssmt:NumberOfSharesHeld>`,
      `<ssmt:PercentageOfShareholdingHeld contextRef="asof_${asOfKey}" unitRef="PURE" decimals="INF">${classifiedTotal > 0 ? "1" : "0"}</ssmt:PercentageOfShareholdingHeld>`
    )

    // Compliance Certifications
    const cert = arData.certifications || {}
    facts.push(
      `<ssmt:CertifyThatProvisionsOfUnclaimedMoneysActHaveBeenCompliedWith contextRef="asof_${asOfKey}">${cert.unclaimedMoneysComplied !== false ? "Yes" : "No"}</ssmt:CertifyThatProvisionsOfUnclaimedMoneysActHaveBeenCompliedWith>`,
      `<ssmt:CertifyThatInspectionIsMadeOfShareRegisterAndTransfersHaveBeenRegisteredSinceIncorporationOfcompany contextRef="asof_${asOfKey}">${cert.shareRegisterInspectionAndTransfers ? "Yes" : "No"}</ssmt:CertifyThatInspectionIsMadeOfShareRegisterAndTransfersHaveBeenRegisteredSinceIncorporationOfcompany>`,
      `<ssmt:CertifyThatCompanyHasNotSinceDateOfIncorporationOfCompanyIssuedAnyInvitationToPublicToSubscribeForAnySharesOrDebenturesOrToDepositMoneysForFixedPeriodsOrPayableAtCall contextRef="asof_${asOfKey}">${cert.noPublicInvitation !== false ? "Yes" : "No"}</ssmt:CertifyThatCompanyHasNotSinceDateOfIncorporationOfCompanyIssuedAnyInvitationToPublicToSubscribeForAnySharesOrDebenturesOrToDepositMoneysForFixedPeriodsOrPayableAtCall>`,
      `<ssmt:CertifyThatExcessOfMembersOfcompanyAboveFiftyConsistsOnlyOfPersonsWhoAreInemploymentOfCompanyOrOfItsSubsidiaryOrPersonsWhoWhilePreviouslyInemploymentOfcompanyOrOfItsSubsidiaryWereAndThereafterHaveContinuedToBeMembersOfCompany contextRef="asof_${asOfKey}">${cert.excessMembersAboveFiftyEmployees ? "Yes" : "No"}</ssmt:CertifyThatExcessOfMembersOfcompanyAboveFiftyConsistsOnlyOfPersonsWhoAreInemploymentOfCompanyOrOfItsSubsidiaryOrPersonsWhoWhilePreviouslyInemploymentOfcompanyOrOfItsSubsidiaryWereAndThereafterHaveContinuedToBeMembersOfCompany>`,
      `<ssmt:CertifyThatCompanyIsPublicCompanyWhichHasMoreThanFiveHundredMembersAndReasonableOpportunitiesAndFacilitiesForPersonToInspectTakeCopiesOfItsListOfMembersItsParticularsOfSharesTransferred contextRef="asof_${asOfKey}">${cert.publicCompanyMoreThan500MembersInspection ? "Yes" : "No"}</ssmt:CertifyThatCompanyIsPublicCompanyWhichHasMoreThanFiveHundredMembersAndReasonableOpportunitiesAndFacilitiesForPersonToInspectTakeCopiesOfItsListOfMembersItsParticularsOfSharesTransferred>`,
      `<ssmt:CertifyThatStatusRelatingToBeneficialOwnersOfCompany contextRef="fromto_${fromToKey}">${this.escapeXml(cert.beneficialOwnerStatus || "Company has beneficial owner(s)")}</ssmt:CertifyThatStatusRelatingToBeneficialOwnersOfCompany>`,
      `<ssmt:CertifyThatCategoryOfCompanyExemptedFromBeneficialOwnerReporting contextRef="fromto_${fromToKey}">${this.escapeXml(cert.beneficialOwnerExemptionCategory || "Not Applicable")}</ssmt:CertifyThatCategoryOfCompanyExemptedFromBeneficialOwnerReporting>`,
      `<ssmt:CertifyThatCompanyHasFollowingStatusRelatingToItsDirector contextRef="fromto_${fromToKey}">${this.escapeXml(cert.nomineeDirectorStatus || "None of the director(s) of the company is a nominee director")}</ssmt:CertifyThatCompanyHasFollowingStatusRelatingToItsDirector>`
    )

    return [
      `<?xml version="1.0" encoding="utf-8"?>`,
      `<xbrli:xbrl xmlns:xbrli="http://www.xbrl.org/2003/instance" xmlns:link="http://www.xbrl.org/2003/linkbase" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:iso4217="http://www.xbrl.org/2003/iso4217" xmlns:xbrldi="http://xbrl.org/2006/xbrldi" xmlns:ssmt-dei="http://xbrl.ssm.com.my/taxonomy/2022-12-31/ssmt-dei-core" xmlns:ssmt="http://xbrl.ssm.com.my/taxonomy/2022-12-31/ssmt-cor" id="MBRS_Preparation_Tool_2.2">`,
      `<link:schemaRef xlink:type="simple" xlink:href="https://mbrs.ssm.com.my/taxonomy/SSMxT2022v1.0/rep/ssm/ca-2016/ar/ar1/ssmt-ar1_2022-12-31_entry_point.xsd" />`,
      ...contexts,
      `<xbrli:unit id="share">\r\n<xbrli:measure>xbrli:shares</xbrli:measure>\r\n</xbrli:unit>`,
      `<xbrli:unit id="MYR">\r\n<xbrli:measure>iso4217:MYR</xbrli:measure>\r\n</xbrli:unit>`,
      `<xbrli:unit id="PURE">\r\n<xbrli:measure>xbrli:pure</xbrli:measure>\r\n</xbrli:unit>`,
      ...facts,
      `</xbrli:xbrl>`,
    ].join("\r\n")
  }
}
