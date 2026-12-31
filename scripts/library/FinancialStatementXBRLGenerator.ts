// ~/scripts/library/FinancialStatementXBRLGenerator.ts
import JSZip from "jszip"
import type {
  AccountingStandard,
  MbrsFinancialData,
  OcrResult,
  XbrlZipResult,
} from "~/scripts/types/financial-statement-xbrl-generator/Mbrs"
import {
  EQUITY_MEMBERS,
  type EquityColumnValues,
  type EquityMemberDef,
} from "~/scripts/types/financial-statement-xbrl-generator/EquityMembers"
import { GeminiAi } from "./GeminiAi"
import { OcrPrompt } from "../constants/OcrPrompts"
import type { GeminiAiJobResponse } from "../models/GeminiAiJobResponse"
import { StatusConstants } from "~/scripts/constants/Status"

const TAXONOMY_CONFIG: Record<
  AccountingStandard,
  {
    schemaRef: string
    submissionType: string
    basisText: string
    corPrefix: string
    ifrsPrefix: string
    deiEePrefix: string
  }
> = {
  MPERS: {
    schemaRef:
      "https://mbrs.ssm.com.my/taxonomy/SSMxT2022v1.0/rep/ssm/ca-2016/fs/mpers/ssmt-fs-mpers_2022-12-31_entry_point.xsd",
    submissionType: "FS-MPERS",
    basisText: "Malaysian Private Entities Reporting Standards",
    corPrefix: "ssmt-mpers",
    ifrsPrefix: "ifrs-smes",
    deiEePrefix: "ssmt-dei-ee-mpers",
  },
  MFRS: {
    schemaRef:
      "https://mbrs.ssm.com.my/taxonomy/SSMxT2022v1.0/rep/ssm/ca-2016/fs/mfrs/ssmt-fs-mfrs_2022-12-31_entry_point.xsd",
    submissionType: "FS-MFRS",
    basisText: "Malaysian Financial Reporting Standards",
    corPrefix: "ssmt-mfrs",
    ifrsPrefix: "ifrs-full",
    deiEePrefix: "ssmt-dei-ee-mfrs",
  },
}

const BUSINESS_MEMBERS = ["BusinessOneMember", "BusinessTwoMember", "BusinessThreeMember"] as const

const RELATED_PARTY_MEMBERS: Array<{ id: string; prefix: "ifrs" | "cor" }> = [
  { id: "ParentMember", prefix: "cor" },
  { id: "JointControlOrSignificantInfluenceMember", prefix: "cor" },
  { id: "SubsidiariesMember", prefix: "cor" },
  { id: "AssociatesMember", prefix: "cor" },
  { id: "JointVenturesWhereEntityIsVenturerMember", prefix: "cor" },
  { id: "KeyManagementPersonnelOfEntityOrParentMember", prefix: "ifrs" },
  { id: "OtherRelatedPartiesMember", prefix: "ifrs" },
]

export class FinancialStatementXBRLGenerator {
  private standard: AccountingStandard
  private mappedData: MbrsFinancialData | null = null
  private pollingTimers: Map<string, ReturnType<typeof setInterval>> = new Map()

  public isOcrRunning: boolean = false
  public geminiAi: GeminiAi = new GeminiAi()
  public jobIds: string[] = []
  public ocrResult: OcrResult = { rawText: "" }

  constructor(standard: AccountingStandard = "MPERS") {
    this.standard = standard
  }

  public setStandard(standard: AccountingStandard): this {
    this.standard = standard
    return this
  }

  /**
   * Step 2: Run OCR via GeminiAi (PDF -> Reverb WebSocket + Polling Fallback)
   */
  public async runOcr(
    fileUrl: string,
    filename: string,
    onComplete?: (data: MbrsFinancialData | null, error?: string) => void
  ): Promise<void> {
    if (this.isOcrRunning) {
      return
    }

    this.isOcrRunning = true

    try {
      const prompt = OcrPrompt.buildMbrsExtractionPrompt("", this.standard)
      const aiResponse: GeminiAiJobResponse = await this.geminiAi.generateFromPdfFile(prompt, fileUrl, filename)

      if (!aiResponse?.jobId) {
        throw new Error("No job ID returned from Gemini AI.")
      }

      this.jobIds.push(aiResponse.jobId)

      this.geminiAi.listenToJob(
        aiResponse.jobId,
        (completedJobId: string, success: boolean) => {
          this.handleJobFinished(completedJobId, success, onComplete)
        },
        (fallbackJobId: string) => {
          this.pollJobStatus(fallbackJobId, onComplete)
        }
      )
    } catch (err: any) {
      this.isOcrRunning = false
      onComplete?.(null, err?.message || "Failed to start OCR job.")
    }
  }

  private pollJobStatus(jobId: string, onComplete?: (data: MbrsFinancialData | null, error?: string) => void): void {
    if (this.pollingTimers.has(jobId)) return

    const timer = setInterval(async () => {
      await this.geminiAi.fetchJobStatus(jobId)
      const status = this.geminiAi.jobStatuses.find((js) => js.systemJobId === jobId)

      if (!status || status.isPending()) return

      this.clearPollingTimer(jobId)

      const isSuccess = status.isSuccessful || status.status === StatusConstants.COMPLETED
      this.handleJobFinished(jobId, isSuccess, onComplete)
    }, 3000)

    this.pollingTimers.set(jobId, timer)
  }

  private clearPollingTimer(jobId: string): void {
    const timer = this.pollingTimers.get(jobId)
    if (timer) {
      clearInterval(timer)
      this.pollingTimers.delete(jobId)
    }
  }

  private handleJobFinished(
    jobId: string,
    success: boolean,
    onComplete?: (data: MbrsFinancialData | null, error?: string) => void
  ): void {
    try {
      const jobStatus = this.geminiAi.jobStatuses.find((js) => js.systemJobId === jobId)

      if (!success) {
        const msg = jobStatus?.errorMessage || "OCR extraction failed. Please try again."
        onComplete?.(null, msg)
        return
      }

      const rawResult = jobStatus?.result

      if (!rawResult) {
        onComplete?.(null, "OCR job completed but returned an empty result.")
        return
      }

      const parsed = this.processData(rawResult)
      onComplete?.(parsed)
    } catch (err: any) {
      onComplete?.(null, err?.message || "Failed to parse OCR JSON response.")
    } finally {
      this.isOcrRunning = false
    }
  }

  /**
   * Step 3: Parse AI JSON string into MbrsFinancialData & load into class state
   */
  private processData(rawAiResponse: string): MbrsFinancialData {
    const cleaned = rawAiResponse
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim()

    const raw = JSON.parse(cleaned)
    let parsed: MbrsFinancialData

    if (raw.dei) {
      parsed = raw as MbrsFinancialData
    } else if (raw.meta && raw.currentPeriod && raw.comparativePeriod) {
      parsed = this.normalizeLegacyPayload(raw)
    } else {
      throw new Error("Invalid OCR payload: missing 'dei' or 'meta' section.")
    }

    parsed.dei.standard = this.standard

    this.ocrResult = { rawText: rawAiResponse }
    this.loadMappedData(parsed)

    return parsed
  }

  private normalizeLegacyPayload(raw: any): MbrsFinancialData {
    const regRaw: string = raw.meta?.ssmRegistrationNumber || ""
    const regMatch = regRaw.match(/^(\d+)\s*(?:\(([^)]+)\))?/)
    const newRegNo = regMatch?.[1] ?? regRaw.trim()
    const oldRegNo = regMatch?.[2] ?? ""

    const priorStart = raw.comparativePeriod?.startDate || ""
    const openingBalanceDate = priorStart ? this.getPreviousDay(priorStart) : ""

    const rawOpinion: string = raw.reportsAndNotes?.auditorsReport?.auditorOpinion || "Unqualified"
    const opinionMap: Record<string, MbrsFinancialData["auditor"]["opinionType"]> = {
      Unqualified: "Unmodified opinion",
      Qualified: "Qualified opinion",
      Adverse: "Adverse opinion",
      Disclaimer: "Disclaimer of opinion",
    }

    const mapBs = (bs: any) => {
      const equityTotal = bs?.equity?.total ?? 0
      const liabilitiesTotal = bs?.totalLiabilities ?? 0
      return {
        nonCurrentAssets: bs?.nonCurrentAssets?.total ?? 0,
        otherNonCurrentAssets: bs?.nonCurrentAssets?.otherNonCurrentAssets ?? 0,
        currentAssets: bs?.currentAssets?.total ?? 0,
        assets: bs?.totalAssets ?? 0,
        propertyPlantAndEquipment: bs?.nonCurrentAssets?.propertyPlantAndEquipment ?? 0,
        inventoriesTotal: bs?.currentAssets?.inventories ?? 0,
        tradeAndOtherCurrentReceivables: bs?.currentAssets?.tradeAndOtherReceivables ?? 0,
        otherCurrentNontradeReceivables: bs?.currentAssets?.otherCurrentAssets ?? 0,
        cashAndBankBalances: bs?.currentAssets?.cashAndBankBalances ?? 0,
        currentTaxAssetsCurrent: 0,
        issuedCapital: bs?.equity?.shareCapital ?? 0,
        retainedEarnings: bs?.equity?.retainedEarnings ?? 0,
        equityAttributableToOwners: equityTotal,
        nonCurrentLiabilities: bs?.nonCurrentLiabilities?.total ?? 0,
        noncurrentBorrowings: bs?.nonCurrentLiabilities?.borrowings ?? 0,
        currentLiabilities: bs?.currentLiabilities?.total ?? 0,
        shorttermBorrowings: bs?.currentLiabilities?.borrowings ?? 0,
        currentTaxLiabilitiesCurrent: bs?.currentLiabilities?.taxLiabilities ?? 0,
        liabilities: liabilitiesTotal,
        equityAndLiabilities: equityTotal + liabilitiesTotal,
        tradeAndOtherCurrentPayables: bs?.currentLiabilities?.tradeAndOtherPayables ?? 0,
        otherCurrentPayablesDueToRelatedParties: 0,
        currentNontradeAccruals: 0,
      }
    }

    const mapIs = (is: any) => ({
      revenue: is?.revenue ?? 0,
      otherRevenue: 0,
      costOfSales: is?.costOfSales ?? 0,
      otherCostOfSales: 0,
      grossProfit: is?.grossProfit ?? 0,
      otherIncome: is?.otherOperatingIncome ?? 0,
      administrativeExpense: is?.administrativeExpenses ?? 0,
      profitLossFromOperatingActivities:
        (is?.grossProfit ?? 0) + (is?.otherOperatingIncome ?? 0) - (is?.administrativeExpenses ?? 0),
      financeCosts: is?.financeCosts ?? 0,
      profitLossBeforeTax: is?.profitBeforeTax ?? 0,
      incomeTaxExpense: is?.taxExpense ?? 0,
      profitLossFromContinuingOperations: is?.profitAfterTax ?? 0,
    })

    const currShareCapital = raw.currentPeriod?.balanceSheet?.equity?.shareCapital ?? 0
    const prevShareCapital = raw.comparativePeriod?.balanceSheet?.equity?.shareCapital ?? 0
    const reportDate = raw.reportsAndNotes?.directorsReport?.dateOfReport || ""
    const auditFirmRaw: string = raw.reportsAndNotes?.auditorsReport?.auditFirmNumber || ""
    const firmRegNumber = this.normalizeFirmRegNo(auditFirmRaw)

    const directorNames: string[] = raw.reportsAndNotes?.directorsReport?.directorsNames || []
    const directors = (directorNames.length > 0 ? directorNames.slice(0, 2) : [""]).map((name, idx) => ({
      name,
      idType: "MyKad" as const,
      idNumber: "",
      isPrimarilyResponsibleForFinance: idx === 0,
    }))

    return {
      dei: {
        standard: this.standard,
        newRegNo,
        oldRegNo,
        entityName: raw.meta?.entityName || "",
        origin: "Incorporated in Malaysia",
        status: "Private company",
        type: "Company limited by shares",
        auditStatus: "Audited",
        natureOfFS: "SeparateMember",
        currency: raw.meta?.currency || "MYR",
        roundingLevel: raw.meta?.roundingUnit === "-3" ? "Thousands" : "Actuals",
        decimals: raw.meta?.roundingUnit === "-3" ? "-3" : "0",
        businessActivities: [
          {
            msicCode: "",
            businessDescription: raw.reportsAndNotes?.directorsReport?.principalActivities || "",
          },
        ],
        numberOfEmployees: raw.reportsAndNotes?.notesHighlights?.numberOfEmployees ?? 0,
        dates: {
          currentStart: raw.currentPeriod?.startDate || "",
          currentEnd: raw.currentPeriod?.endDate || "",
          priorStart,
          priorEnd: raw.comparativePeriod?.endDate || "",
          openingBalanceDate,
          boardApproval: reportDate,
          circulation: reportDate,
          statutoryDeclaration: reportDate,
        },
      },
      directors,
      auditor: {
        opinionType: opinionMap[rawOpinion] || "Unmodified opinion",
        dateOfReport: raw.reportsAndNotes?.auditorsReport?.dateOfReport || "",
        licenseNumber: "",
        auditorName: "",
        firmRegNumber,
        firmName: raw.reportsAndNotes?.auditorsReport?.auditFirmName || "",
        addressOne: "",
        addressTwo: "",
        addressThree: "",
        postcode: "",
        town: "",
        state: "",
      },
      current: {
        balanceSheet: mapBs(raw.currentPeriod?.balanceSheet),
        incomeStatement: mapIs(raw.currentPeriod?.incomeStatement),
        sharesIssuedUnits: currShareCapital,
        sharesIssuedDuringPeriodUnits: currShareCapital - prevShareCapital,
        sharesIssuedDuringPeriodAmount: currShareCapital - prevShareCapital,
      },
      prior: {
        balanceSheet: mapBs(raw.comparativePeriod?.balanceSheet),
        incomeStatement: mapIs(raw.comparativePeriod?.incomeStatement),
        sharesIssuedAmount: prevShareCapital,
      },
      explanatory: {
        directorsReportHtml: "",
        statementByDirectorsHtml: "",
        auditorsReportHtml: "",
        corporateInfoHtml: "",
        accountingPoliciesHtml: "",
      },
      footnotes: [],
    }
  }

  public loadMappedData(data: MbrsFinancialData): this {
    this.mappedData = data
    return this
  }

  /**
   * Step 4: User confirmation & accounting equation checks
   */
  public confirmData(verifiedData: MbrsFinancialData): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    const check = (label: string, bs: MbrsFinancialData["current"]["balanceSheet"]) => {
      if (bs.assets !== bs.equityAndLiabilities) {
        errors.push(`${label}: Assets (${bs.assets}) != Equity & Liabilities (${bs.equityAndLiabilities})`)
      }
      const eqTotal = bs.totalEquity ?? bs.equityAttributableToOwners + (bs.nonControllingInterests ?? 0)
      if (bs.equityAndLiabilities !== eqTotal + bs.liabilities) {
        errors.push(
          `${label}: Equity & Liabilities (${bs.equityAndLiabilities}) != Total Equity (${eqTotal}) + Liabilities (${bs.liabilities})`
        )
      }
    }

    check("Current Year", verifiedData.current.balanceSheet)
    check("Prior Year", verifiedData.prior.balanceSheet)

    this.mappedData = verifiedData
    return { isValid: errors.length === 0, errors }
  }

  /**
   * Step 5: Generate the complete SSM MBRS XBRL XML (SSMxT_2022v1.0)
   * and bundle it into a submission-ready .zip package in the browser.
   */
  public async generateZipPackage(): Promise<XbrlZipResult> {
    if (!this.mappedData) {
      throw new Error("No confirmed data available. Call confirmData() first.")
    }

    const d = this.mappedData
    const cfg = TAXONOMY_CONFIG[d.dei.standard]
    const id = d.dei.newRegNo
    const nat = d.dei.natureOfFS
    const dec = d.dei.decimals
    const cur = d.dei.currency

    // Ensure opening balance date is strictly 1 day before priorStart
    const openingBalanceDate = d.dei.dates.priorStart
      ? this.getPreviousDay(d.dei.dates.priorStart)
      : d.dei.dates.openingBalanceDate

    // 1. Format date IDs (YYYYMMDD) matching SSM_FS-MPERS convention
    const cStart = this.fmtDateId(d.dei.dates.currentStart)
    const cEnd = this.fmtDateId(d.dei.dates.currentEnd)
    const pStart = this.fmtDateId(d.dei.dates.priorStart)
    const pEnd = this.fmtDateId(d.dei.dates.priorEnd)
    const oDate = this.fmtDateId(openingBalanceDate)

    // 2. Base & Dimensional Context IDs
    const ctxCurrDur = `fromto_${cStart}_${cEnd}`
    const ctxCurrInst = `asof_${cEnd}`
    const ctxAud = `${ctxCurrDur}_AuditorsCountAxis_0001`

    const ctxCurrInstSep = `${ctxCurrInst}_${nat}`
    const ctxPriorInstSep = `asof_${pEnd}_${nat}`
    const ctxOpenInstSep = `asof_${oDate}_${nat}`
    const ctxCurrDurSep = `${ctxCurrDur}_${nat}`
    const ctxPriorDurSep = `fromto_${pStart}_${pEnd}_${nat}`

    const ctxCurrInstOrd = `${ctxCurrInstSep}_OrdinarySharesMember`
    const ctxPriorInstOrd = `${ctxPriorInstSep}_OrdinarySharesMember`
    const ctxCurrDurOrd = `${ctxCurrDurSep}_OrdinarySharesMember`

    // 3. Multiple MSIC Codes (BusinessOneMember - BusinessThreeMember)
    const validBusinesses = (d.dei.businessActivities || [])
      .filter((b) => b.msicCode.trim() !== "" || b.businessDescription.trim() !== "")
      .slice(0, BUSINESS_MEMBERS.length)

    const businessContextsXml = validBusinesses
      .map((_, idx) => {
        const member = BUSINESS_MEMBERS[idx]
        return `
  <xbrli:context id="${ctxCurrDur}_${member}">
    <xbrli:entity><xbrli:identifier scheme="https://www.ssm.com.my/">${id}</xbrli:identifier></xbrli:entity>
    <xbrli:period><xbrli:startDate>${d.dei.dates.currentStart}</xbrli:startDate><xbrli:endDate>${d.dei.dates.currentEnd}</xbrli:endDate></xbrli:period>
    <xbrli:scenario><xbrldi:explicitMember dimension="ssmt:NatureOfBusinessAxis">ssmt:${member}</xbrldi:explicitMember></xbrli:scenario>
  </xbrli:context>`
      })
      .join("")

    const businessFactsXml = validBusinesses
      .map((b, idx) => {
        const ctx = `${ctxCurrDur}_${BUSINESS_MEMBERS[idx]}`
        return `  <ssmt:MSICCode contextRef="${ctx}">${this.escapeXml(b.msicCode)}</ssmt:MSICCode>
  <ssmt:DescriptionOfBusiness contextRef="${ctx}">${this.escapeXml(b.businessDescription)}</ssmt:DescriptionOfBusiness>`
      })
      .join("\n")

    // 4. Directors Signing (1 or 2 directors)
    const firstDir = d.directors?.[0]
    const secondDir = d.directors?.[1]
    const dirCount = secondDir ? 2 : 1
    const dirReportDate = d.directorsReport?.dateOfSigning || d.dei.dates.boardApproval

    const directorsXml = `
  <ssmt:NumberOfDirectorsSigningDirectorsReport contextRef="${ctxCurrDur}">${dirCount}</ssmt:NumberOfDirectorsSigningDirectorsReport>
  <ssmt:NameOfFirstDirectorWhoSignedDirectorsReport contextRef="${ctxCurrDur}">${this.escapeXml(firstDir?.name || "")}</ssmt:NameOfFirstDirectorWhoSignedDirectorsReport>
  <ssmt:TypeOfIdentificationOfFirstDirectorWhoSignedDirectorsReport contextRef="${ctxCurrDur}">${firstDir?.idType || "MyKad"}</ssmt:TypeOfIdentificationOfFirstDirectorWhoSignedDirectorsReport>
  <ssmt:IdentificationNumberOfFirstDirectorWhoSignedDirectorsReport contextRef="${ctxCurrDur}">${firstDir?.idNumber || ""}</ssmt:IdentificationNumberOfFirstDirectorWhoSignedDirectorsReport>${
    secondDir
      ? `
  <ssmt:NameOfSecondDirectorWhoSignedDirectorsReport contextRef="${ctxCurrDur}">${this.escapeXml(secondDir.name)}</ssmt:NameOfSecondDirectorWhoSignedDirectorsReport>
  <ssmt:TypeOfIdentificationOfSecondDirectorWhoSignedDirectorsReport contextRef="${ctxCurrDur}">${secondDir.idType}</ssmt:TypeOfIdentificationOfSecondDirectorWhoSignedDirectorsReport>
  <ssmt:IdentificationNumberOfSecondDirectorWhoSignedDirectorsReport contextRef="${ctxCurrDur}">${secondDir.idNumber}</ssmt:IdentificationNumberOfSecondDirectorWhoSignedDirectorsReport>`
      : ""
  }${
    d.directorsReport
      ? `
  <ssmt:DisclosureOfStatusOfDividend contextRef="${ctxCurrDur}">${this.escapeXml(d.directorsReport.dividendStatus)}</ssmt:DisclosureOfStatusOfDividend>
  <ssmt:DisclosureOfContingentOrOtherLiabilityBeingEnforceableWithinTwelveMonthsAfterEndOfFinancialYear contextRef="${ctxCurrDur}">${d.directorsReport.contingentLiabilityWithin12Months}</ssmt:DisclosureOfContingentOrOtherLiabilityBeingEnforceableWithinTwelveMonthsAfterEndOfFinancialYear>
  <ssmt:DisclosureOfOccurenceOfAnySubstantialMaterialOrUnusualInNatureItemsTransactionsOrEvents contextRef="${ctxCurrDur}">${d.directorsReport.materialUnusualItemsOccurred}</ssmt:DisclosureOfOccurenceOfAnySubstantialMaterialOrUnusualInNatureItemsTransactionsOrEvents>
  <ssmt:DisclosureOfDirectorsReceivedOrBecomeEntitledToReceiveOtherBenefitsByReasonOfContractMadeByCompanyOrRelatedCorporation contextRef="${ctxCurrDur}">${d.directorsReport.directorsOtherBenefitsByContract}</ssmt:DisclosureOfDirectorsReceivedOrBecomeEntitledToReceiveOtherBenefitsByReasonOfContractMadeByCompanyOrRelatedCorporation>`
      : ""
  }${this.fmtDateTag("ssmt:DateOfSigningDirectorsReport", ctxCurrInst, dirReportDate)}
  <ssmt:DisclosureOfDirectorsOpinionThatFinancialStatementsOrConsolidatedFinancialStatementsAreDrawnInAccordanceWithAccountingStandards contextRef="${ctxCurrDur}">Yes</ssmt:DisclosureOfDirectorsOpinionThatFinancialStatementsOrConsolidatedFinancialStatementsAreDrawnInAccordanceWithAccountingStandards>
  <ssmt:NumberOfDirectorsSigningStatementByDirectors contextRef="${ctxCurrDur}">${dirCount}</ssmt:NumberOfDirectorsSigningStatementByDirectors>
  <ssmt:NameOfFirstDirectorWhoSignedStatementByDirectors contextRef="${ctxCurrDur}">${this.escapeXml(firstDir?.name || "")}</ssmt:NameOfFirstDirectorWhoSignedStatementByDirectors>
  <ssmt:DisclosureWhetherFirstDirectorIsAlsoPrimarilyResponsibleForFinancialManagementOfCompany contextRef="${ctxCurrDur}">${
    firstDir?.isPrimarilyResponsibleForFinance
      ? "Primarily responsible for financial management of the company"
      : "Not primarily responsible for financial management of the company"
  }</ssmt:DisclosureWhetherFirstDirectorIsAlsoPrimarilyResponsibleForFinancialManagementOfCompany>
  <ssmt:TypeOfIdentificationOfFirstDirectorWhoSignedStatementByDirectors contextRef="${ctxCurrDur}">${firstDir?.idType || "MyKad"}</ssmt:TypeOfIdentificationOfFirstDirectorWhoSignedStatementByDirectors>
  <ssmt:IdentificationNumberOfFirstDirectorWhoSignedStatementByDirectors contextRef="${ctxCurrDur}">${firstDir?.idNumber || ""}</ssmt:IdentificationNumberOfFirstDirectorWhoSignedStatementByDirectors>${
    secondDir
      ? `
  <ssmt:NameOfSecondDirectorWhoSignedStatementByDirectors contextRef="${ctxCurrDur}">${this.escapeXml(secondDir.name)}</ssmt:NameOfSecondDirectorWhoSignedStatementByDirectors>
  <ssmt:DisclosureWhetherSecondDirectorIsAlsoPrimarilyResponsibleForFinancialManagementOfCompany contextRef="${ctxCurrDur}">${
    secondDir.isPrimarilyResponsibleForFinance
      ? "Primarily responsible for financial management of the company"
      : "Not primarily responsible for financial management of the company"
  }</ssmt:DisclosureWhetherSecondDirectorIsAlsoPrimarilyResponsibleForFinancialManagementOfCompany>
  <ssmt:TypeOfIdentificationOfSecondDirectorWhoSignedStatementByDirectors contextRef="${ctxCurrDur}">${secondDir.idType}</ssmt:TypeOfIdentificationOfSecondDirectorWhoSignedStatementByDirectors>
  <ssmt:IdentificationNumberOfSecondDirectorWhoSignedStatementByDirectors contextRef="${ctxCurrDur}">${secondDir.idNumber}</ssmt:IdentificationNumberOfSecondDirectorWhoSignedStatementByDirectors>`
      : ""
  }${this.fmtDateTag("ssmt:DateOfSigningStatementByDirectors", ctxCurrInst, dirReportDate)}`

    // 5. Equity Matrix Column Values (with fixed opening balance)
    const emptyEquityCols = (): EquityColumnValues => ({
      issuedCapital: 0,
      retainedEarnings: 0,
      treasuryShares: 0,
      capitalReserve: 0,
      foreignCurrencyTranslationReserve: 0,
      revaluationSurplus: 0,
      otherNondistributableReserve: 0,
      nonDistributableReserves: 0,
      otherDistributableReserve: 0,
      otherReserves: 0,
      equityAttributableToOwnersOfParent: 0,
      otherComponentsOfEquity: 0,
      noncontrollingInterests: 0,
      totalEquity: 0,
    })

    const bsCur = d.current.balanceSheet
    const bsPri = d.prior.balanceSheet
    const isCur = d.current.incomeStatement
    const isPri = d.prior.incomeStatement

    const openingRetained = bsPri.retainedEarnings - isPri.profitLossFromContinuingOperations
    const openingEquityTotal = bsPri.issuedCapital + openingRetained

    const openingEq: EquityColumnValues = {
      ...emptyEquityCols(),
      issuedCapital: bsPri.issuedCapital,
      retainedEarnings: openingRetained,
      equityAttributableToOwnersOfParent: openingEquityTotal,
      totalEquity: openingEquityTotal,
    }

    const currClosingEq: EquityColumnValues = {
      ...emptyEquityCols(),
      issuedCapital: bsCur.issuedCapital,
      retainedEarnings: bsCur.retainedEarnings,
      treasuryShares: bsCur.treasuryShares ?? 0,
      otherReserves: bsCur.reserves ?? 0,
      otherComponentsOfEquity: bsCur.equityOtherComponents ?? 0,
      noncontrollingInterests: bsCur.nonControllingInterests ?? 0,
      equityAttributableToOwnersOfParent: bsCur.equityAttributableToOwners,
      totalEquity: bsCur.totalEquity ?? bsCur.equityAttributableToOwners + (bsCur.nonControllingInterests ?? 0),
    }

    const priorClosingEq: EquityColumnValues = {
      ...emptyEquityCols(),
      issuedCapital: bsPri.issuedCapital,
      retainedEarnings: bsPri.retainedEarnings,
      treasuryShares: bsPri.treasuryShares ?? 0,
      otherReserves: bsPri.reserves ?? 0,
      otherComponentsOfEquity: bsPri.equityOtherComponents ?? 0,
      noncontrollingInterests: bsPri.nonControllingInterests ?? 0,
      equityAttributableToOwnersOfParent: bsPri.equityAttributableToOwners,
      totalEquity: bsPri.totalEquity ?? bsPri.equityAttributableToOwners + (bsPri.nonControllingInterests ?? 0),
    }

    const currProfitLossEq: EquityColumnValues = {
      ...emptyEquityCols(),
      retainedEarnings: isCur.profitLossFromContinuingOperations,
      equityAttributableToOwnersOfParent: isCur.profitLossFromContinuingOperations,
      totalEquity: isCur.profitLossFromContinuingOperations,
    }

    const priorProfitLossEq: EquityColumnValues = {
      ...emptyEquityCols(),
      retainedEarnings: isPri.profitLossFromContinuingOperations,
      equityAttributableToOwnersOfParent: isPri.profitLossFromContinuingOperations,
      totalEquity: isPri.profitLossFromContinuingOperations,
    }

    const currIssueEq: EquityColumnValues = {
      ...emptyEquityCols(),
      issuedCapital: d.current.sharesIssuedDuringPeriodAmount,
      equityAttributableToOwnersOfParent: d.current.sharesIssuedDuringPeriodAmount,
      totalEquity: d.current.sharesIssuedDuringPeriodAmount,
    }

    // Auto-rollup payables if director/related-party payables were captured separately
    const currTotalPayables =
      bsCur.tradeAndOtherCurrentPayables +
      (bsCur.tradeAndOtherCurrentPayables < bsCur.currentLiabilities &&
      bsCur.otherCurrentPayablesDueToRelatedParties > 0
        ? bsCur.otherCurrentPayablesDueToRelatedParties
        : 0)

    const priorTotalPayables =
      bsPri.tradeAndOtherCurrentPayables +
      (bsPri.tradeAndOtherCurrentPayables < bsPri.currentLiabilities &&
      bsPri.otherCurrentPayablesDueToRelatedParties > 0
        ? bsPri.otherCurrentPayablesDueToRelatedParties
        : 0)

    // 6. Related Party Contexts & Facts
    const rpContextsXml = this.buildRelatedPartyContexts(id, d.dei.standard, nat, d.dei.dates.currentEnd)
    const rpPayableAmount = bsCur.otherCurrentPayablesDueToRelatedParties ?? 0
    const rpFactsXml = this.buildRelatedPartyFacts(
      cfg.ifrsPrefix,
      cfg.corPrefix,
      ctxCurrInstSep,
      cur,
      dec,
      rpPayableAmount
    )

    // 7. Footnotes XML
    const footnotesXml = (d.footnotes || [])
      .map(
        (fn, idx) => `
    <link:loc xlink:href="#${fn.factId}" xlink:label="footnotelabel_${idx}" xlink:type="locator"/>
    <link:footnote xlink:label="footnote_${idx}" xlink:role="http://www.xbrl.org/2003/role/footnote" xlink:type="resource" xml:lang="en">${this.wrapXhtml(`<p>${this.escapeXml(fn.label)}</p>`)}</link:footnote>
    <link:footnoteArc order="1.0" xlink:arcrole="http://www.xbrl.org/2003/arcrole/fact-footnote" xlink:from="footnotelabel_${idx}" xlink:to="footnote_${idx}" xlink:type="arc"/>`
      )
      .join("")

    // 8. Normalized SSM Enums & Auditor Identifiers
    const originVal = this.normalizeOrigin(d.dei.origin)
    const statusVal = this.normalizeStatus(d.dei.status)
    const typeVal = this.normalizeCompanyType(d.dei.type)
    const audLicenseVal = this.normalizeAuditorLicense(d.auditor.licenseNumber)
    const firmRegVal = this.normalizeFirmRegNo(d.auditor.firmRegNumber)
    const audStateVal = this.normalizeState(d.auditor.state)

    // 9. Assemble complete XBRL XML (no leading whitespace before <?xml)
    const xmlContent = `<?xml version="1.0" encoding="utf-8"?>
<xbrli:xbrl
  xmlns:xbrli="http://www.xbrl.org/2003/instance"
  xmlns:link="http://www.xbrl.org/2003/linkbase"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
  xmlns:xbrldi="http://xbrl.org/2006/xbrldi"
  xmlns:ifrs-smes="https://xbrl.ifrs.org/taxonomy/2022-03-24/ifrs-smes"
  xmlns:ifrs-full="https://xbrl.ifrs.org/taxonomy/2022-03-24/ifrs-full"
  xmlns:ssmt-dei="http://xbrl.ssm.com.my/taxonomy/2022-12-31/ssmt-dei-core"
  xmlns:ssmt-dei-ee-mpers="http://xbrl.ssm.com.my/taxonomy/2022-12-31/ssmt-dei-ee-mpers"
  xmlns:ssmt-dei-ee-mfrs="http://xbrl.ssm.com.my/taxonomy/2022-12-31/ssmt-dei-ee-mfrs"
  xmlns:ssmt="http://xbrl.ssm.com.my/taxonomy/2022-12-31/ssmt-cor"
  xmlns:ssmt-mpers="http://xbrl.ssm.com.my/taxonomy/2022-12-31/ssmt-mpers-cor"
  xmlns:ssmt-mfrs="http://xbrl.ssm.com.my/taxonomy/2022-12-31/ssmt-mfrs-cor"
  id="MBRS_Preparation_Tool_2.2">

  <link:schemaRef xlink:type="simple" xlink:href="${cfg.schemaRef}"/>

  <!-- Core Contexts -->
  <xbrli:context id="${ctxCurrDur}">
    <xbrli:entity><xbrli:identifier scheme="https://www.ssm.com.my/">${id}</xbrli:identifier></xbrli:entity>
    <xbrli:period><xbrli:startDate>${d.dei.dates.currentStart}</xbrli:startDate><xbrli:endDate>${d.dei.dates.currentEnd}</xbrli:endDate></xbrli:period>
  </xbrli:context>
  <xbrli:context id="${ctxCurrInst}">
    <xbrli:entity><xbrli:identifier scheme="https://www.ssm.com.my/">${id}</xbrli:identifier></xbrli:entity>
    <xbrli:period><xbrli:instant>${d.dei.dates.currentEnd}</xbrli:instant></xbrli:period>
  </xbrli:context>
${businessContextsXml}
  <xbrli:context id="${ctxAud}">
    <xbrli:entity><xbrli:identifier scheme="https://www.ssm.com.my/">${id}</xbrli:identifier></xbrli:entity>
    <xbrli:period><xbrli:startDate>${d.dei.dates.currentStart}</xbrli:startDate><xbrli:endDate>${d.dei.dates.currentEnd}</xbrli:endDate></xbrli:period>
    <xbrli:scenario><xbrldi:typedMember dimension="ssmt:AuditorsCountAxis"><ssmt:AuditorsCount>0001</ssmt:AuditorsCount></xbrldi:typedMember></xbrli:scenario>
  </xbrli:context>

  <!-- Primary FS Contexts -->
  <xbrli:context id="${ctxCurrInstSep}">
    <xbrli:entity><xbrli:identifier scheme="https://www.ssm.com.my/">${id}</xbrli:identifier></xbrli:entity>
    <xbrli:period><xbrli:instant>${d.dei.dates.currentEnd}</xbrli:instant></xbrli:period>
    <xbrli:scenario><xbrldi:explicitMember dimension="${cfg.ifrsPrefix}:ConsolidatedAndSeparateFinancialStatementsAxis">${cfg.ifrsPrefix}:${nat}</xbrldi:explicitMember></xbrli:scenario>
  </xbrli:context>
  <xbrli:context id="${ctxPriorInstSep}">
    <xbrli:entity><xbrli:identifier scheme="https://www.ssm.com.my/">${id}</xbrli:identifier></xbrli:entity>
    <xbrli:period><xbrli:instant>${d.dei.dates.priorEnd}</xbrli:instant></xbrli:period>
    <xbrli:scenario><xbrldi:explicitMember dimension="${cfg.ifrsPrefix}:ConsolidatedAndSeparateFinancialStatementsAxis">${cfg.ifrsPrefix}:${nat}</xbrldi:explicitMember></xbrli:scenario>
  </xbrli:context>
  <xbrli:context id="${ctxOpenInstSep}">
    <xbrli:entity><xbrli:identifier scheme="https://www.ssm.com.my/">${id}</xbrli:identifier></xbrli:entity>
    <xbrli:period><xbrli:instant>${openingBalanceDate}</xbrli:instant></xbrli:period>
    <xbrli:scenario><xbrldi:explicitMember dimension="${cfg.ifrsPrefix}:ConsolidatedAndSeparateFinancialStatementsAxis">${cfg.ifrsPrefix}:${nat}</xbrldi:explicitMember></xbrli:scenario>
  </xbrli:context>
  <xbrli:context id="${ctxCurrDurSep}">
    <xbrli:entity><xbrli:identifier scheme="https://www.ssm.com.my/">${id}</xbrli:identifier></xbrli:entity>
    <xbrli:period><xbrli:startDate>${d.dei.dates.currentStart}</xbrli:startDate><xbrli:endDate>${d.dei.dates.currentEnd}</xbrli:endDate></xbrli:period>
    <xbrli:scenario><xbrldi:explicitMember dimension="${cfg.ifrsPrefix}:ConsolidatedAndSeparateFinancialStatementsAxis">${cfg.ifrsPrefix}:${nat}</xbrldi:explicitMember></xbrli:scenario>
  </xbrli:context>
  <xbrli:context id="${ctxPriorDurSep}">
    <xbrli:entity><xbrli:identifier scheme="https://www.ssm.com.my/">${id}</xbrli:identifier></xbrli:entity>
    <xbrli:period><xbrli:startDate>${d.dei.dates.priorStart}</xbrli:startDate><xbrli:endDate>${d.dei.dates.priorEnd}</xbrli:endDate></xbrli:period>
    <xbrli:scenario><xbrldi:explicitMember dimension="${cfg.ifrsPrefix}:ConsolidatedAndSeparateFinancialStatementsAxis">${cfg.ifrsPrefix}:${nat}</xbrldi:explicitMember></xbrli:scenario>
  </xbrli:context>

  <!-- Ordinary Shares Contexts -->
  <xbrli:context id="${ctxCurrInstOrd}">
    <xbrli:entity><xbrli:identifier scheme="https://www.ssm.com.my/">${id}</xbrli:identifier></xbrli:entity>
    <xbrli:period><xbrli:instant>${d.dei.dates.currentEnd}</xbrli:instant></xbrli:period>
    <xbrli:scenario>
      <xbrldi:explicitMember dimension="${cfg.ifrsPrefix}:ConsolidatedAndSeparateFinancialStatementsAxis">${cfg.ifrsPrefix}:${nat}</xbrldi:explicitMember>
      <xbrldi:explicitMember dimension="${cfg.ifrsPrefix}:ClassesOfShareCapitalAxis">${cfg.corPrefix}:OrdinarySharesMember</xbrldi:explicitMember>
    </xbrli:scenario>
  </xbrli:context>
  <xbrli:context id="${ctxPriorInstOrd}">
    <xbrli:entity><xbrli:identifier scheme="https://www.ssm.com.my/">${id}</xbrli:identifier></xbrli:entity>
    <xbrli:period><xbrli:instant>${d.dei.dates.priorEnd}</xbrli:instant></xbrli:period>
    <xbrli:scenario>
      <xbrldi:explicitMember dimension="${cfg.ifrsPrefix}:ConsolidatedAndSeparateFinancialStatementsAxis">${cfg.ifrsPrefix}:${nat}</xbrldi:explicitMember>
      <xbrldi:explicitMember dimension="${cfg.ifrsPrefix}:ClassesOfShareCapitalAxis">${cfg.corPrefix}:OrdinarySharesMember</xbrldi:explicitMember>
    </xbrli:scenario>
  </xbrli:context>
  <xbrli:context id="${ctxCurrDurOrd}">
    <xbrli:entity><xbrli:identifier scheme="https://www.ssm.com.my/">${id}</xbrli:identifier></xbrli:entity>
    <xbrli:period><xbrli:startDate>${d.dei.dates.currentStart}</xbrli:startDate><xbrli:endDate>${d.dei.dates.currentEnd}</xbrli:endDate></xbrli:period>
    <xbrli:scenario>
      <xbrldi:explicitMember dimension="${cfg.ifrsPrefix}:ConsolidatedAndSeparateFinancialStatementsAxis">${cfg.ifrsPrefix}:${nat}</xbrldi:explicitMember>
      <xbrldi:explicitMember dimension="${cfg.ifrsPrefix}:ClassesOfShareCapitalAxis">${cfg.corPrefix}:OrdinarySharesMember</xbrldi:explicitMember>
    </xbrli:scenario>
  </xbrli:context>

  <!-- Dynamic Equity Matrix Contexts -->
${this.buildEquityMatrixContexts(id, d.dei.standard, nat, {
  ...d.dei.dates,
  openingBalanceDate,
})}

  <!-- Related Party Contexts -->
${rpContextsXml}

  <!-- Mandatory Units -->
  <xbrli:unit id="${cur}"><xbrli:measure>iso4217:${cur}</xbrli:measure></xbrli:unit>
  <xbrli:unit id="PURE"><xbrli:measure>xbrli:pure</xbrli:measure></xbrli:unit>
  <xbrli:unit id="share"><xbrli:measure>xbrli:shares</xbrli:measure></xbrli:unit>

  <!-- DEI & Entity Metadata -->
  <ssmt-dei:NewCompanyRegistrationNumber contextRef="${ctxCurrDur}">${d.dei.newRegNo}</ssmt-dei:NewCompanyRegistrationNumber>
  <ssmt-dei:CompanyRegistrationNumber contextRef="${ctxCurrDur}">${this.escapeXml(d.dei.oldRegNo)}</ssmt-dei:CompanyRegistrationNumber>
  <ssmt-dei:NameOfReportingEntity contextRef="${ctxCurrDur}">${this.escapeXml(d.dei.entityName)}</ssmt-dei:NameOfReportingEntity>
  <ssmt-dei:OriginOfCompany contextRef="${ctxCurrDur}">${this.escapeXml(originVal)}</ssmt-dei:OriginOfCompany>
  <ssmt-dei:StatusOfCompany contextRef="${ctxCurrDur}">${this.escapeXml(statusVal)}</ssmt-dei:StatusOfCompany>
  <ssmt-dei:TypeOfCompany contextRef="${ctxCurrDur}">${this.escapeXml(typeVal)}</ssmt-dei:TypeOfCompany>
  <ssmt-dei:ApplicationOfSubmission contextRef="${ctxCurrDur}">Ordinary filing</ssmt-dei:ApplicationOfSubmission>
  <ssmt-dei:DisclosureOfFinancialStatementsPreparationForCurrentSubmission contextRef="${ctxCurrDur}">Subsequent preparation of financial statements</ssmt-dei:DisclosureOfFinancialStatementsPreparationForCurrentSubmission>
  <ssmt-dei:CompanyCurrentFinancialYearStartDate contextRef="${ctxCurrInst}">${d.dei.dates.currentStart}</ssmt-dei:CompanyCurrentFinancialYearStartDate>
  <ssmt-dei:CompanyCurrentFinancialYearEndDate contextRef="${ctxCurrInst}">${d.dei.dates.currentEnd}</ssmt-dei:CompanyCurrentFinancialYearEndDate>
  <ssmt-dei:CompanyPreviousFinancialYearStartDate contextRef="${ctxCurrInst}">${d.dei.dates.priorStart}</ssmt-dei:CompanyPreviousFinancialYearStartDate>
  <ssmt-dei:CompanyPreviousFinancialYearEndDate contextRef="${ctxCurrInst}">${d.dei.dates.priorEnd}</ssmt-dei:CompanyPreviousFinancialYearEndDate>
  <ssmt-dei:StatusOfCarryingOnBusinessDuringFinancialYear contextRef="${ctxCurrDur}">Carrying on business activities</ssmt-dei:StatusOfCarryingOnBusinessDuringFinancialYear>
  <ssmt-dei:DisclosureOfFinancialStatementsAuditStatus contextRef="${ctxCurrDur}">${d.dei.auditStatus}</ssmt-dei:DisclosureOfFinancialStatementsAuditStatus>
  <ssmt-dei:BasisOfAccountingStandardsAppliedToPrepareFinancialStatements contextRef="${ctxCurrDur}">${cfg.basisText}</ssmt-dei:BasisOfAccountingStandardsAppliedToPrepareFinancialStatements>
  <ssmt-dei:TypeOfSubmission contextRef="${ctxCurrDur}">${cfg.submissionType}</ssmt-dei:TypeOfSubmission>
  <${cfg.deiEePrefix}:NatureOfFinancialStatements contextRef="${ctxCurrDur}">${cfg.ifrsPrefix}:${nat}</${cfg.deiEePrefix}:NatureOfFinancialStatements>
  <ssmt-dei:DescriptionOfPresentationCurrency contextRef="${ctxCurrDur}">Malaysian Ringgit (${cur})</ssmt-dei:DescriptionOfPresentationCurrency>
  <ssmt-dei:DescriptionOfFunctionalCurrency contextRef="${ctxCurrDur}">${cur}</ssmt-dei:DescriptionOfFunctionalCurrency>
  <ssmt-dei:LevelOfRoundingUsedInFinancialStatements contextRef="${ctxCurrDur}">${d.dei.roundingLevel}</ssmt-dei:LevelOfRoundingUsedInFinancialStatements>
  <ssmt-dei:NameAndVersionOfSoftwareUsedToGenerateXBRLFile contextRef="${ctxCurrDur}">MBRS_Preparation_Tool v2.2</ssmt-dei:NameAndVersionOfSoftwareUsedToGenerateXBRLFile>
  <ssmt-dei:TaxonomyVersion contextRef="${ctxCurrDur}">SSMxT_2022v1.0</ssmt-dei:TaxonomyVersion>

  <!-- Dates & Scope of Filing -->${this.fmtDateTag("ssmt:DateOfFinancialStatementsApprovedByBoardOfDirectors", ctxCurrInst, d.dei.dates.boardApproval)}${this.fmtDateTag("ssmt:DateOfCirculationOfFinancialStatementsAndReportsToMembers", ctxCurrInst, d.dei.dates.circulation)}${this.fmtDateTag("ssmt:DateOfStatutoryDeclaration", ctxCurrInst, d.dei.dates.statutoryDeclaration)}
  <ssmt:DisclosureOnWhetherCompanysSharesAreTradedOnAnyOfficialStockExchange contextRef="${ctxCurrDur}">Not-listed</ssmt:DisclosureOnWhetherCompanysSharesAreTradedOnAnyOfficialStockExchange>
  <ssmt:DisclosureOfRegulationAppliedDuringIncorporationOfCompany contextRef="${ctxCurrDur}">Companies Act 1965 or 2016</ssmt:DisclosureOfRegulationAppliedDuringIncorporationOfCompany>
  <ssmt:DisclosureOnWhetherCompanyInvolvedAsManagementCompanyUnderInterestSchemeAct2016 contextRef="${ctxCurrDur}">Not management company under Interest Scheme Act 2016</ssmt:DisclosureOnWhetherCompanyInvolvedAsManagementCompanyUnderInterestSchemeAct2016>
  <ssmt:DisclosureOfWhetherCompanyRegulatedByBankNegaraMalaysiaAtFinancialYearEnd contextRef="${ctxCurrDur}">Company not regulated by Bank Negara Malaysia</ssmt:DisclosureOfWhetherCompanyRegulatedByBankNegaraMalaysiaAtFinancialYearEnd>
${businessFactsXml}
  <ssmt:DescriptionOnWhetherCompanyHadAppliedForAnyExemptionWaiverReliefOrExtensionOfTimeWithRegardToAnnualReturnOrFinancialStatementsAndReportsFromRegistrarOrMinister contextRef="${ctxCurrDur}">No</ssmt:DescriptionOnWhetherCompanyHadAppliedForAnyExemptionWaiverReliefOrExtensionOfTimeWithRegardToAnnualReturnOrFinancialStatementsAndReportsFromRegistrarOrMinister>
  <ssmt:MethodUsedForPreparingStatementOfFinancialPosition contextRef="${ctxCurrDur}">Current-Noncurrent</ssmt:MethodUsedForPreparingStatementOfFinancialPosition>
  <ssmt:MethodUsedForPreparingStatementOfProfitOrLoss contextRef="${ctxCurrDur}">Function of expense</ssmt:MethodUsedForPreparingStatementOfProfitOrLoss>
  <ssmt:MethodUsedForPreparingStatementOfComprehensiveIncome contextRef="${ctxCurrDur}">After tax</ssmt:MethodUsedForPreparingStatementOfComprehensiveIncome>
  <ssmt:MethodUsedForRepresentingChangesInAnEntitysEquity contextRef="${ctxCurrDur}">Statement of Changes In Equity</ssmt:MethodUsedForRepresentingChangesInAnEntitysEquity>
  <ssmt:MethodUsedForPreparingStatementOfCashFlows contextRef="${ctxCurrDur}">Indirect</ssmt:MethodUsedForPreparingStatementOfCashFlows>
  <ssmt:DisclosureOnWhetherComparativePeriodValuesAreRestated contextRef="${ctxCurrDur}">No</ssmt:DisclosureOnWhetherComparativePeriodValuesAreRestated>
  <ssmt:DisclosureOnWhetherOpeningStatementChangedDueToChangesInAccountingStandards contextRef="${ctxCurrDur}">No</ssmt:DisclosureOnWhetherOpeningStatementChangedDueToChangesInAccountingStandards>
  <ssmt:DisclosureOnWhetherReclassificationOfPreviousFinancialStatementsChangedDueToChangesInAccountingStandards contextRef="${ctxCurrDur}">No</ssmt:DisclosureOnWhetherReclassificationOfPreviousFinancialStatementsChangedDueToChangesInAccountingStandards>
  <ssmt:DisclosureOnWhetherCompanyChangedDurationOfFinancialReportingPeriod contextRef="${ctxCurrDur}">No</ssmt:DisclosureOnWhetherCompanyChangedDurationOfFinancialReportingPeriod>
  <ssmt:NumberOfEmployees contextRef="${ctxCurrDur}" unitRef="PURE" decimals="INF">${d.dei.numberOfEmployees}</ssmt:NumberOfEmployees>

  <!-- Director Signers & Statutory Disclosures -->
${directorsXml}

  <!-- Auditor Metadata -->
  <ssmt:TypeOfAuditorsOpinion contextRef="${ctxCurrDur}">${d.auditor.opinionType}</ssmt:TypeOfAuditorsOpinion>${this.fmtDateTag("ssmt:DateOfSigningAuditorsReport", ctxCurrInst, d.auditor.dateOfReport)}
  <ssmt:LicenseNumberOfAuditor contextRef="${ctxAud}">${this.escapeXml(audLicenseVal)}</ssmt:LicenseNumberOfAuditor>
  <ssmt:NameOfAuditorSigningReport contextRef="${ctxAud}">${this.escapeXml(d.auditor.auditorName)}</ssmt:NameOfAuditorSigningReport>
  <ssmt:RegistrationNumberOfAuditFirm contextRef="${ctxAud}">${this.escapeXml(firmRegVal)}</ssmt:RegistrationNumberOfAuditFirm>
  <ssmt:NameOfAuditFirm contextRef="${ctxAud}">${this.escapeXml(d.auditor.firmName)}</ssmt:NameOfAuditFirm>
  <ssmt:AddressOne contextRef="${ctxAud}">${this.escapeXml(d.auditor.addressOne)}</ssmt:AddressOne>${
    d.auditor.addressTwo
      ? `\n  <ssmt:AddressTwo contextRef="${ctxAud}">${this.escapeXml(d.auditor.addressTwo)}</ssmt:AddressTwo>`
      : ""
  }
  <ssmt:PostcodeOfAuditFirm contextRef="${ctxAud}">${d.auditor.postcode}</ssmt:PostcodeOfAuditFirm>
  <ssmt:TownWhereAuditFirmIsLocated contextRef="${ctxAud}">${this.escapeXml(d.auditor.town)}</ssmt:TownWhereAuditFirmIsLocated>
  <ssmt:StateWhereAuditFirmIsLocated contextRef="${ctxAud}">${this.escapeXml(audStateVal)}</ssmt:StateWhereAuditFirmIsLocated>

  <!-- Escaped XHTML Reports & Notes -->
  <ssmt:DisclosureOfDirectorsReportExplanatory contextRef="${ctxCurrDur}">${this.wrapXhtml(d.explanatory.directorsReportHtml)}</ssmt:DisclosureOfDirectorsReportExplanatory>
  <ssmt:DisclosureOfStatementByDirectorsExplanatory contextRef="${ctxCurrDur}">${this.wrapXhtml(d.explanatory.statementByDirectorsHtml)}</ssmt:DisclosureOfStatementByDirectorsExplanatory>
  <ssmt:DisclosureOfAuditorsReportToMembersExplanatory contextRef="${ctxCurrDur}">${this.wrapXhtml(d.explanatory.auditorsReportHtml)}</ssmt:DisclosureOfAuditorsReportToMembersExplanatory>
  <${cfg.corPrefix}:DisclosureOfCorporateInformationExplanatory contextRef="${ctxCurrDur}">${this.wrapXhtml(d.explanatory.corporateInfoHtml)}</${cfg.corPrefix}:DisclosureOfCorporateInformationExplanatory>
  <ssmt:DisclosureOfSignificantAccountingPoliciesExplanatory contextRef="${ctxCurrDur}">${this.wrapXhtml(d.explanatory.accountingPoliciesHtml)}</ssmt:DisclosureOfSignificantAccountingPoliciesExplanatory>

  <!-- Statement of Financial Position (Balance Sheet) -->
  <${cfg.ifrsPrefix}:NoncurrentAssets contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.nonCurrentAssets}</${cfg.ifrsPrefix}:NoncurrentAssets>
  <${cfg.ifrsPrefix}:NoncurrentAssets contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.nonCurrentAssets}</${cfg.ifrsPrefix}:NoncurrentAssets>
  <${cfg.corPrefix}:OtherNoncurrentAssets contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.otherNonCurrentAssets}</${cfg.corPrefix}:OtherNoncurrentAssets>
  <${cfg.corPrefix}:OtherNoncurrentAssets contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.otherNonCurrentAssets}</${cfg.corPrefix}:OtherNoncurrentAssets>
  <${cfg.ifrsPrefix}:PropertyPlantAndEquipment contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.propertyPlantAndEquipment}</${cfg.ifrsPrefix}:PropertyPlantAndEquipment>
  <${cfg.ifrsPrefix}:PropertyPlantAndEquipment contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.propertyPlantAndEquipment}</${cfg.ifrsPrefix}:PropertyPlantAndEquipment>
  <${cfg.ifrsPrefix}:CurrentTaxAssetsCurrent contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.currentTaxAssetsCurrent ?? 0}</${cfg.ifrsPrefix}:CurrentTaxAssetsCurrent>
  <${cfg.ifrsPrefix}:CurrentTaxAssetsCurrent contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.currentTaxAssetsCurrent ?? 0}</${cfg.ifrsPrefix}:CurrentTaxAssetsCurrent>
  <${cfg.ifrsPrefix}:CurrentAssets contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.currentAssets}</${cfg.ifrsPrefix}:CurrentAssets>
  <${cfg.ifrsPrefix}:CurrentAssets contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.currentAssets}</${cfg.ifrsPrefix}:CurrentAssets>
  <${cfg.ifrsPrefix}:Assets contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.assets}</${cfg.ifrsPrefix}:Assets>
  <${cfg.ifrsPrefix}:Assets contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.assets}</${cfg.ifrsPrefix}:Assets>
  <${cfg.ifrsPrefix}:InventoriesTotal contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.inventoriesTotal}</${cfg.ifrsPrefix}:InventoriesTotal>
  <${cfg.ifrsPrefix}:InventoriesTotal contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.inventoriesTotal}</${cfg.ifrsPrefix}:InventoriesTotal>
  <${cfg.ifrsPrefix}:TradeAndOtherCurrentReceivables contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.tradeAndOtherCurrentReceivables}</${cfg.ifrsPrefix}:TradeAndOtherCurrentReceivables>
  <${cfg.ifrsPrefix}:TradeAndOtherCurrentReceivables contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.tradeAndOtherCurrentReceivables}</${cfg.ifrsPrefix}:TradeAndOtherCurrentReceivables>
  <ssmt:CashAndBankBalances contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.cashAndBankBalances}</ssmt:CashAndBankBalances>
  <ssmt:CashAndBankBalances contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.cashAndBankBalances}</ssmt:CashAndBankBalances>
  <${cfg.ifrsPrefix}:IssuedCapital contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.issuedCapital}</${cfg.ifrsPrefix}:IssuedCapital>
  <${cfg.ifrsPrefix}:IssuedCapital contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.issuedCapital}</${cfg.ifrsPrefix}:IssuedCapital>
  <${cfg.ifrsPrefix}:RetainedEarnings contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.retainedEarnings}</${cfg.ifrsPrefix}:RetainedEarnings>
  <${cfg.ifrsPrefix}:RetainedEarnings contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.retainedEarnings}</${cfg.ifrsPrefix}:RetainedEarnings>
  <${cfg.ifrsPrefix}:EquityAttributableToOwnersOfParent contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.equityAttributableToOwners}</${cfg.ifrsPrefix}:EquityAttributableToOwnersOfParent>
  <${cfg.ifrsPrefix}:EquityAttributableToOwnersOfParent contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.equityAttributableToOwners}</${cfg.ifrsPrefix}:EquityAttributableToOwnersOfParent>
  <${cfg.corPrefix}:NoncurrentBorrowings contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.noncurrentBorrowings ?? 0}</${cfg.corPrefix}:NoncurrentBorrowings>
  <${cfg.corPrefix}:NoncurrentBorrowings contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.noncurrentBorrowings ?? 0}</${cfg.corPrefix}:NoncurrentBorrowings>
  <${cfg.ifrsPrefix}:NoncurrentLiabilities contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.nonCurrentLiabilities}</${cfg.ifrsPrefix}:NoncurrentLiabilities>
  <${cfg.ifrsPrefix}:NoncurrentLiabilities contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.nonCurrentLiabilities}</${cfg.ifrsPrefix}:NoncurrentLiabilities>
  <${cfg.ifrsPrefix}:ShorttermBorrowings contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.shorttermBorrowings ?? 0}</${cfg.ifrsPrefix}:ShorttermBorrowings>
  <${cfg.ifrsPrefix}:ShorttermBorrowings contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.shorttermBorrowings ?? 0}</${cfg.ifrsPrefix}:ShorttermBorrowings>
  <${cfg.ifrsPrefix}:CurrentTaxLiabilitiesCurrent contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.currentTaxLiabilitiesCurrent ?? 0}</${cfg.ifrsPrefix}:CurrentTaxLiabilitiesCurrent>
  <${cfg.ifrsPrefix}:CurrentTaxLiabilitiesCurrent contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.currentTaxLiabilitiesCurrent ?? 0}</${cfg.ifrsPrefix}:CurrentTaxLiabilitiesCurrent>
  <${cfg.ifrsPrefix}:CurrentLiabilities contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.currentLiabilities}</${cfg.ifrsPrefix}:CurrentLiabilities>
  <${cfg.ifrsPrefix}:CurrentLiabilities contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.currentLiabilities}</${cfg.ifrsPrefix}:CurrentLiabilities>
  <${cfg.ifrsPrefix}:Liabilities contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.liabilities}</${cfg.ifrsPrefix}:Liabilities>
  <${cfg.ifrsPrefix}:Liabilities contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.liabilities}</${cfg.ifrsPrefix}:Liabilities>
  <${cfg.ifrsPrefix}:EquityAndLiabilities contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.equityAndLiabilities}</${cfg.ifrsPrefix}:EquityAndLiabilities>
  <${cfg.ifrsPrefix}:EquityAndLiabilities contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.equityAndLiabilities}</${cfg.ifrsPrefix}:EquityAndLiabilities>
  <${cfg.ifrsPrefix}:TradeAndOtherCurrentPayables contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${currTotalPayables}</${cfg.ifrsPrefix}:TradeAndOtherCurrentPayables>
  <${cfg.ifrsPrefix}:TradeAndOtherCurrentPayables contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${priorTotalPayables}</${cfg.ifrsPrefix}:TradeAndOtherCurrentPayables>${this.optFact(`${cfg.corPrefix}:OtherCurrentPayablesDueToRelatedParties`, ctxCurrInstSep, cur, dec, bsCur.otherCurrentPayablesDueToRelatedParties)}${this.optFact(`${cfg.corPrefix}:OtherCurrentPayablesDueToRelatedParties`, ctxPriorInstSep, cur, dec, bsPri.otherCurrentPayablesDueToRelatedParties)}${this.optFact(`${cfg.corPrefix}:CurrentNontradeAccruals`, ctxCurrInstSep, cur, dec, bsCur.currentNontradeAccruals)}${this.optFact(`${cfg.corPrefix}:CurrentNontradeAccruals`, ctxPriorInstSep, cur, dec, bsPri.currentNontradeAccruals)}

  <!-- Optional Balance Sheet Facts (Current & Prior) -->${this.optFact(`${cfg.ifrsPrefix}:InvestmentProperty`, ctxCurrInstSep, cur, dec, bsCur.investmentProperties)}${this.optFact(`${cfg.ifrsPrefix}:InvestmentProperty`, ctxPriorInstSep, cur, dec, bsPri.investmentProperties)}${this.optFact(`${cfg.ifrsPrefix}:IntangibleAssetsOtherThanGoodwill`, ctxCurrInstSep, cur, dec, bsCur.intangibleAssets)}${this.optFact(`${cfg.ifrsPrefix}:IntangibleAssetsOtherThanGoodwill`, ctxPriorInstSep, cur, dec, bsPri.intangibleAssets)}${this.optFact(`${cfg.corPrefix}:InvestmentInSubisidiaries`, ctxCurrInstSep, cur, dec, bsCur.investmentsInSubsidiaries)}${this.optFact(`${cfg.corPrefix}:InvestmentInSubisidiaries`, ctxPriorInstSep, cur, dec, bsPri.investmentsInSubsidiaries)}${this.optFact(`${cfg.ifrsPrefix}:InvestmentsInAssociates`, ctxCurrInstSep, cur, dec, bsCur.investmentsInAssociates)}${this.optFact(`${cfg.ifrsPrefix}:InvestmentsInAssociates`, ctxPriorInstSep, cur, dec, bsPri.investmentsInAssociates)}${this.optFact(`${cfg.ifrsPrefix}:InvestmentsInJointVentures`, ctxCurrInstSep, cur, dec, bsCur.investmentsInJointVentures)}${this.optFact(`${cfg.ifrsPrefix}:InvestmentsInJointVentures`, ctxPriorInstSep, cur, dec, bsPri.investmentsInJointVentures)}${this.optFact(`${cfg.ifrsPrefix}:DeferredTaxAssets`, ctxCurrInstSep, cur, dec, bsCur.deferredTaxAssets)}${this.optFact(`${cfg.ifrsPrefix}:DeferredTaxAssets`, ctxPriorInstSep, cur, dec, bsPri.deferredTaxAssets)}${this.optFact(`${cfg.ifrsPrefix}:DeferredTaxLiabilities`, ctxCurrInstSep, cur, dec, bsCur.deferredTaxLiabilities)}${this.optFact(`${cfg.ifrsPrefix}:DeferredTaxLiabilities`, ctxPriorInstSep, cur, dec, bsPri.deferredTaxLiabilities)}${this.optFact(`${cfg.ifrsPrefix}:TreasuryShares`, ctxCurrInstSep, cur, dec, bsCur.treasuryShares)}${this.optFact(`${cfg.ifrsPrefix}:TreasuryShares`, ctxPriorInstSep, cur, dec, bsPri.treasuryShares)}${this.optFact(`${cfg.ifrsPrefix}:OtherReserves`, ctxCurrInstSep, cur, dec, bsCur.reserves)}${this.optFact(`${cfg.ifrsPrefix}:OtherReserves`, ctxPriorInstSep, cur, dec, bsPri.reserves)}${this.optFact(`${cfg.ifrsPrefix}:NoncontrollingInterests`, ctxCurrInstSep, cur, dec, bsCur.nonControllingInterests)}${this.optFact(`${cfg.ifrsPrefix}:NoncontrollingInterests`, ctxPriorInstSep, cur, dec, bsPri.nonControllingInterests)}${this.optFact(`${cfg.ifrsPrefix}:Equity`, ctxCurrInstSep, cur, dec, bsCur.totalEquity)}${this.optFact(`${cfg.ifrsPrefix}:Equity`, ctxPriorInstSep, cur, dec, bsPri.totalEquity)}

  <!-- Statement of Profit or Loss -->
  <${cfg.ifrsPrefix}:Revenue contextRef="${ctxCurrDurSep}" unitRef="${cur}" decimals="${dec}">${isCur.revenue}</${cfg.ifrsPrefix}:Revenue>
  <${cfg.ifrsPrefix}:Revenue contextRef="${ctxPriorDurSep}" unitRef="${cur}" decimals="${dec}">${isPri.revenue}</${cfg.ifrsPrefix}:Revenue>
  <${cfg.ifrsPrefix}:CostOfSales contextRef="${ctxCurrDurSep}" unitRef="${cur}" decimals="${dec}">${isCur.costOfSales}</${cfg.ifrsPrefix}:CostOfSales>
  <${cfg.ifrsPrefix}:CostOfSales contextRef="${ctxPriorDurSep}" unitRef="${cur}" decimals="${dec}">${isPri.costOfSales}</${cfg.ifrsPrefix}:CostOfSales>
  <${cfg.ifrsPrefix}:GrossProfit contextRef="${ctxCurrDurSep}" unitRef="${cur}" decimals="${dec}">${isCur.grossProfit}</${cfg.ifrsPrefix}:GrossProfit>
  <${cfg.ifrsPrefix}:GrossProfit contextRef="${ctxPriorDurSep}" unitRef="${cur}" decimals="${dec}">${isPri.grossProfit}</${cfg.ifrsPrefix}:GrossProfit>
  <${cfg.ifrsPrefix}:OtherIncome contextRef="${ctxCurrDurSep}" unitRef="${cur}" decimals="${dec}">${isCur.otherIncome}</${cfg.ifrsPrefix}:OtherIncome>
  <${cfg.ifrsPrefix}:OtherIncome contextRef="${ctxPriorDurSep}" unitRef="${cur}" decimals="${dec}">${isPri.otherIncome}</${cfg.ifrsPrefix}:OtherIncome>
  <${cfg.ifrsPrefix}:AdministrativeExpense contextRef="${ctxCurrDurSep}" unitRef="${cur}" decimals="${dec}">${isCur.administrativeExpense}</${cfg.ifrsPrefix}:AdministrativeExpense>
  <${cfg.ifrsPrefix}:AdministrativeExpense contextRef="${ctxPriorDurSep}" unitRef="${cur}" decimals="${dec}">${isPri.administrativeExpense}</${cfg.ifrsPrefix}:AdministrativeExpense>
  <${cfg.corPrefix}:ProfitLossFromOperatingActivities contextRef="${ctxCurrDurSep}" unitRef="${cur}" decimals="${dec}">${isCur.profitLossFromOperatingActivities}</${cfg.corPrefix}:ProfitLossFromOperatingActivities>
  <${cfg.corPrefix}:ProfitLossFromOperatingActivities contextRef="${ctxPriorDurSep}" unitRef="${cur}" decimals="${dec}">${isPri.profitLossFromOperatingActivities}</${cfg.corPrefix}:ProfitLossFromOperatingActivities>
  <${cfg.ifrsPrefix}:FinanceCosts contextRef="${ctxCurrDurSep}" unitRef="${cur}" decimals="${dec}">${isCur.financeCosts}</${cfg.ifrsPrefix}:FinanceCosts>
  <${cfg.ifrsPrefix}:FinanceCosts contextRef="${ctxPriorDurSep}" unitRef="${cur}" decimals="${dec}">${isPri.financeCosts}</${cfg.ifrsPrefix}:FinanceCosts>
  <${cfg.ifrsPrefix}:ProfitLossBeforeTax contextRef="${ctxCurrDurSep}" unitRef="${cur}" decimals="${dec}">${isCur.profitLossBeforeTax}</${cfg.ifrsPrefix}:ProfitLossBeforeTax>
  <${cfg.ifrsPrefix}:ProfitLossBeforeTax contextRef="${ctxPriorDurSep}" unitRef="${cur}" decimals="${dec}">${isPri.profitLossBeforeTax}</${cfg.ifrsPrefix}:ProfitLossBeforeTax>
  <${cfg.ifrsPrefix}:IncomeTaxExpenseContinuingOperations contextRef="${ctxCurrDurSep}" unitRef="${cur}" decimals="${dec}">${isCur.incomeTaxExpense}</${cfg.ifrsPrefix}:IncomeTaxExpenseContinuingOperations>
  <${cfg.ifrsPrefix}:IncomeTaxExpenseContinuingOperations contextRef="${ctxPriorDurSep}" unitRef="${cur}" decimals="${dec}">${isPri.incomeTaxExpense}</${cfg.ifrsPrefix}:IncomeTaxExpenseContinuingOperations>
  <${cfg.ifrsPrefix}:ProfitLossFromContinuingOperations contextRef="${ctxCurrDurSep}" unitRef="${cur}" decimals="${dec}">${isCur.profitLossFromContinuingOperations}</${cfg.ifrsPrefix}:ProfitLossFromContinuingOperations>
  <${cfg.ifrsPrefix}:ProfitLossFromContinuingOperations contextRef="${ctxPriorDurSep}" unitRef="${cur}" decimals="${dec}">${isPri.profitLossFromContinuingOperations}</${cfg.ifrsPrefix}:ProfitLossFromContinuingOperations>

  <!-- Optional Income Statement Facts (Current & Prior) -->${this.optFact(`${cfg.ifrsPrefix}:DistributionCosts`, ctxCurrDurSep, cur, dec, isCur.sellingAndDistributionExpenses)}${this.optFact(`${cfg.ifrsPrefix}:DistributionCosts`, ctxPriorDurSep, cur, dec, isPri.sellingAndDistributionExpenses)}${this.optFact(`${cfg.ifrsPrefix}:ResearchAndDevelopmentExpense`, ctxCurrDurSep, cur, dec, isCur.researchAndDevelopmentExpense)}${this.optFact(`${cfg.ifrsPrefix}:ResearchAndDevelopmentExpense`, ctxPriorDurSep, cur, dec, isPri.researchAndDevelopmentExpense)}${this.optFact(`${cfg.ifrsPrefix}:OtherExpenseByFunction`, ctxCurrDurSep, cur, dec, isCur.otherExpenses)}${this.optFact(`${cfg.ifrsPrefix}:OtherExpenseByFunction`, ctxPriorDurSep, cur, dec, isPri.otherExpenses)}${this.optFact(`${cfg.ifrsPrefix}:FinanceIncome`, ctxCurrDurSep, cur, dec, isCur.financeIncome)}${this.optFact(`${cfg.ifrsPrefix}:FinanceIncome`, ctxPriorDurSep, cur, dec, isPri.financeIncome)}${this.optFact(`${cfg.ifrsPrefix}:ShareOfProfitLossOfAssociatesAndJointVenturesAccountedForUsingEquityMethod`, ctxCurrDurSep, cur, dec, isCur.shareOfProfitOfAssociatesAndJointVentures)}${this.optFact(`${cfg.ifrsPrefix}:ShareOfProfitLossOfAssociatesAndJointVenturesAccountedForUsingEquityMethod`, ctxPriorDurSep, cur, dec, isPri.shareOfProfitOfAssociatesAndJointVentures)}${this.optFact(`${cfg.ifrsPrefix}:ProfitLossFromDiscontinuedOperations`, ctxCurrDurSep, cur, dec, isCur.profitLossFromDiscontinuedOperations)}${this.optFact(`${cfg.ifrsPrefix}:ProfitLossFromDiscontinuedOperations`, ctxPriorDurSep, cur, dec, isPri.profitLossFromDiscontinuedOperations)}${this.optFact(`${cfg.ifrsPrefix}:ProfitLoss`, ctxCurrDurSep, cur, dec, isCur.profitLoss)}${this.optFact(`${cfg.ifrsPrefix}:ProfitLoss`, ctxPriorDurSep, cur, dec, isPri.profitLoss)}

  <!-- Cash and Cash Equivalents Summary -->
  <${cfg.ifrsPrefix}:CashAndCashEquivalents contextRef="${ctxCurrInstSep}" unitRef="${cur}" decimals="${dec}">${bsCur.cashAndBankBalances}</${cfg.ifrsPrefix}:CashAndCashEquivalents>
  <${cfg.ifrsPrefix}:CashAndCashEquivalents contextRef="${ctxPriorInstSep}" unitRef="${cur}" decimals="${dec}">${bsPri.cashAndBankBalances}</${cfg.ifrsPrefix}:CashAndCashEquivalents>
  <${cfg.ifrsPrefix}:CashAndCashEquivalents contextRef="${ctxOpenInstSep}" unitRef="${cur}" decimals="${dec}">0</${cfg.ifrsPrefix}:CashAndCashEquivalents>

  <!-- Share Capital Movements -->
  <${cfg.ifrsPrefix}:NumberOfSharesIssuedAndFullyPaid contextRef="${ctxCurrInstOrd}" unitRef="share" decimals="INF">${d.current.sharesIssuedUnits}</${cfg.ifrsPrefix}:NumberOfSharesIssuedAndFullyPaid>
  <${cfg.ifrsPrefix}:NumberOfSharesIssuedAndFullyPaid contextRef="${ctxCurrInstSep}" unitRef="share" decimals="INF">${d.current.sharesIssuedUnits}</${cfg.ifrsPrefix}:NumberOfSharesIssuedAndFullyPaid>
  <${cfg.corPrefix}:OtherChangesInNumberOfSharesIssuedAndFullyPaid contextRef="${ctxCurrDurOrd}" unitRef="share" decimals="INF">${d.current.sharesIssuedDuringPeriodUnits}</${cfg.corPrefix}:OtherChangesInNumberOfSharesIssuedAndFullyPaid>
  <${cfg.corPrefix}:AmountOfSharesIssuedAndFullyPaidDuringPeriod contextRef="${ctxCurrDurOrd}" unitRef="${cur}" decimals="${dec}">${d.current.sharesIssuedDuringPeriodAmount}</${cfg.corPrefix}:AmountOfSharesIssuedAndFullyPaidDuringPeriod>
  <${cfg.corPrefix}:AmountOfSharesIssuedAndFullyPaidOutstanding contextRef="${ctxPriorInstOrd}" unitRef="${cur}" decimals="${dec}">${d.prior.sharesIssuedAmount}</${cfg.corPrefix}:AmountOfSharesIssuedAndFullyPaidOutstanding>
  <${cfg.corPrefix}:AmountOfSharesIssuedAndFullyPaidOutstanding contextRef="${ctxCurrInstOrd}" unitRef="${cur}" decimals="${dec}">${bsCur.issuedCapital}</${cfg.corPrefix}:AmountOfSharesIssuedAndFullyPaidOutstanding>

  <!-- Statement of Changes in Equity Matrix -->
${this.buildEquityRowFacts(cfg.ifrsPrefix, "Equity", ctxOpenInstSep, cur, dec, openingEq)}
${this.buildEquityRowFacts(cfg.ifrsPrefix, "ProfitLoss", ctxCurrDurSep, cur, dec, currProfitLossEq)}
${this.buildEquityRowFacts(cfg.ifrsPrefix, "IssueOfEquity", ctxCurrDurSep, cur, dec, currIssueEq)}
${this.buildEquityRowFacts(cfg.ifrsPrefix, "Equity", ctxCurrInstSep, cur, dec, currClosingEq)}
${this.buildEquityRowFacts(cfg.ifrsPrefix, "ProfitLoss", ctxPriorDurSep, cur, dec, priorProfitLossEq)}
${this.buildEquityRowFacts(cfg.ifrsPrefix, "Equity", ctxPriorInstSep, cur, dec, priorClosingEq)}

  <!-- Related Party Balances -->
${rpFactsXml}

  ${
    d.footnotes && d.footnotes.length > 0
      ? `<link:footnoteLink xlink:type="extended" xlink:role="http://www.xbrl.org/2003/role/link">${footnotesXml}\n  </link:footnoteLink>`
      : ""
  }
</xbrli:xbrl>`.trim()

    // 10. Bundle into .zip ready for SSM MBRS upload
    const baseName = `SSM_${cfg.submissionType}_${id}_${cEnd}`
    const zip = new JSZip()
    zip.file(`${baseName}.xml`, xmlContent)

    const zipBlob = await zip.generateAsync({ type: "blob" })
    return {
      zipBlob,
      filename: `${baseName}.zip`,
      xmlPreview: xmlContent,
    }
  }

  public cleanup(): void {
    this.pollingTimers.forEach((timer) => clearInterval(timer))
    this.pollingTimers.clear()
    this.geminiAi.cleanupListeners()
  }

  // --- Private Helpers & Normalizers ---

  private optFact(qname: string, ctx: string, unit: string, dec: string, value?: number): string {
    if (value === undefined || value === null || value === 0) return ""
    return `\n  <${qname} contextRef="${ctx}" unitRef="${unit}" decimals="${dec}">${value}</${qname}>`
  }

  private fmtDateTag(qname: string, ctx: string, dateVal?: string | null): string {
    const clean = (dateVal || "").trim()
    if (!clean || clean.toLowerCase() === "null") return ""
    return `\n  <${qname} contextRef="${ctx}">${clean}</${qname}>`
  }

  private normalizeOrigin(val: string): string {
    const v = (val || "").trim().toLowerCase()
    if (!v || v === "malaysia" || v.includes("incorporated in malaysia")) {
      return "Incorporated in Malaysia"
    }
    return val.trim()
  }

  private normalizeStatus(val: string): string {
    const v = (val || "").trim().toLowerCase()
    if (!v || v === "active" || v.includes("private")) return "Private company"
    if (v.includes("public")) return "Public company"
    return val.trim()
  }

  private normalizeCompanyType(val: string): string {
    const v = (val || "").trim().toLowerCase()
    if (!v || v.includes("private limited") || v.includes("limited by shares")) {
      return "Company limited by shares"
    }
    if (v.includes("guarantee")) return "Company limited by guarantee"
    return val.trim()
  }

  private normalizeAuditorLicense(raw: string): string {
    const str = (raw || "").trim()
    const match = str.match(/^0*(\d+)/)
    return match ? match[1] : str
  }

  private normalizeFirmRegNo(raw: string): string {
    const str = (raw || "").trim()
    const match = str.match(/AF\s*:?\s*(\d+)/i)
    return match ? `AF${match[1]}` : str
  }

  private normalizeState(raw: string): string {
    const str = (raw || "").trim()
    if (str.toLowerCase() === "kuala lumpur" || str.toLowerCase() === "kl") {
      return "W.P. KUALA LUMPUR"
    }
    return str.toUpperCase()
  }

  private fmtDateId(isoDate: string): string {
    return (isoDate || "").replace(/-/g, "")
  }

  private getPreviousDay(isoDate: string): string {
    const dt = new Date(`${isoDate}T00:00:00Z`)
    dt.setUTCDate(dt.getUTCDate() - 1)
    return dt.toISOString().slice(0, 10)
  }

  private escapeXml(str: string): string {
    return (str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
  }

  private wrapXhtml(bodyContent: string): string {
    const xhtml = `<?xml version="1.0" ?><html xmlns="http://www.w3.org/1999/xhtml"><head><title></title></head><body style="font-family:'Arial';font-size:12pt;text-align:left;">${bodyContent}</body></html>`
    return this.escapeXml(xhtml)
  }

  private buildRelatedPartyContexts(
    regNo: string,
    standard: AccountingStandard,
    natureOfFS: "SeparateMember" | "ConsolidatedMember",
    currentEndIso: string
  ): string {
    const ifrsPrefix = standard === "MPERS" ? "ifrs-smes" : "ifrs-full"
    const corPrefix = standard === "MPERS" ? "ssmt-mpers" : "ssmt-mfrs"
    const cEnd = this.fmtDateId(currentEndIso)

    return RELATED_PARTY_MEMBERS.map((m) => {
      const id = `asof_${cEnd}_${natureOfFS}_${m.id}`
      const memberQName = m.prefix === "ifrs" ? `${ifrsPrefix}:${m.id}` : `${corPrefix}:${m.id}`
      return `
  <xbrli:context id="${id}">
    <xbrli:entity><xbrli:identifier scheme="https://www.ssm.com.my/">${regNo}</xbrli:identifier></xbrli:entity>
    <xbrli:period><xbrli:instant>${currentEndIso}</xbrli:instant></xbrli:period>
    <xbrli:scenario>
      <xbrldi:explicitMember dimension="${ifrsPrefix}:ConsolidatedAndSeparateFinancialStatementsAxis">${ifrsPrefix}:${natureOfFS}</xbrldi:explicitMember>
      <xbrldi:explicitMember dimension="${ifrsPrefix}:CategoriesOfRelatedPartiesAxis">${memberQName}</xbrldi:explicitMember>
    </xbrli:scenario>
  </xbrli:context>`
    }).join("")
  }

  private buildRelatedPartyFacts(
    ifrsPrefix: string,
    corPrefix: string,
    baseContextId: string,
    currency: string,
    decimals: string,
    payableKmp: number
  ): string {
    const lines: string[] = []
    for (const m of RELATED_PARTY_MEMBERS) {
      const ctx = `${baseContextId}_${m.id}`
      const amt = m.id === "KeyManagementPersonnelOfEntityOrParentMember" ? payableKmp : 0
      lines.push(
        `  <${ifrsPrefix}:AmountsPayableRelatedPartyTransactions contextRef="${ctx}" unitRef="${currency}" decimals="${decimals}">${amt}</${ifrsPrefix}:AmountsPayableRelatedPartyTransactions>`
      )
    }
    lines.push(
      `  <${ifrsPrefix}:AmountsPayableRelatedPartyTransactions contextRef="${baseContextId}" unitRef="${currency}" decimals="${decimals}">${payableKmp}</${ifrsPrefix}:AmountsPayableRelatedPartyTransactions>`
    )

    for (const m of RELATED_PARTY_MEMBERS) {
      lines.push(
        `  <${ifrsPrefix}:AmountsReceivableRelatedPartyTransactions contextRef="${baseContextId}_${m.id}" unitRef="${currency}" decimals="${decimals}">0</${ifrsPrefix}:AmountsReceivableRelatedPartyTransactions>`
      )
    }
    lines.push(
      `  <${ifrsPrefix}:AmountsReceivableRelatedPartyTransactions contextRef="${baseContextId}" unitRef="${currency}" decimals="${decimals}">0</${ifrsPrefix}:AmountsReceivableRelatedPartyTransactions>`
    )

    for (const m of RELATED_PARTY_MEMBERS) {
      lines.push(
        `  <${corPrefix}:OtherBalancesWithRelatedParties contextRef="${baseContextId}_${m.id}" unitRef="${currency}" decimals="${decimals}">0</${corPrefix}:OtherBalancesWithRelatedParties>`
      )
    }
    lines.push(
      `  <${corPrefix}:OtherBalancesWithRelatedParties contextRef="${baseContextId}" unitRef="${currency}" decimals="${decimals}">0</${corPrefix}:OtherBalancesWithRelatedParties>`
    )

    return lines.join("\n")
  }

  private buildEquityMatrixContexts(
    regNo: string,
    standard: AccountingStandard,
    natureOfFS: "SeparateMember" | "ConsolidatedMember",
    dates: {
      openingBalanceDate: string
      priorStart: string
      priorEnd: string
      currentStart: string
      currentEnd: string
    }
  ): string {
    const ifrsPrefix = standard === "MPERS" ? "ifrs-smes" : "ifrs-full"
    const parts: string[] = []

    const makeInstant = (dateIso: string, member: EquityMemberDef) => {
      const id = `asof_${this.fmtDateId(dateIso)}_${natureOfFS}_${member.id}`
      const qname = this.resolveMemberQName(member, standard)
      return `
  <xbrli:context id="${id}">
    <xbrli:entity><xbrli:identifier scheme="https://www.ssm.com.my/">${regNo}</xbrli:identifier></xbrli:entity>
    <xbrli:period><xbrli:instant>${dateIso}</xbrli:instant></xbrli:period>
    <xbrli:scenario>
      <xbrldi:explicitMember dimension="${ifrsPrefix}:ConsolidatedAndSeparateFinancialStatementsAxis">${ifrsPrefix}:${natureOfFS}</xbrldi:explicitMember>
      <xbrldi:explicitMember dimension="${ifrsPrefix}:ComponentsOfEquityAxis">${qname}</xbrldi:explicitMember>
    </xbrli:scenario>
  </xbrli:context>`
    }

    const makeDuration = (startIso: string, endIso: string, member: EquityMemberDef) => {
      const id = `fromto_${this.fmtDateId(startIso)}_${this.fmtDateId(endIso)}_${natureOfFS}_${member.id}`
      const qname = this.resolveMemberQName(member, standard)
      return `
  <xbrli:context id="${id}">
    <xbrli:entity><xbrli:identifier scheme="https://www.ssm.com.my/">${regNo}</xbrli:identifier></xbrli:entity>
    <xbrli:period><xbrli:startDate>${startIso}</xbrli:startDate><xbrli:endDate>${endIso}</xbrli:endDate></xbrli:period>
    <xbrli:scenario>
      <xbrldi:explicitMember dimension="${ifrsPrefix}:ConsolidatedAndSeparateFinancialStatementsAxis">${ifrsPrefix}:${natureOfFS}</xbrldi:explicitMember>
      <xbrldi:explicitMember dimension="${ifrsPrefix}:ComponentsOfEquityAxis">${qname}</xbrldi:explicitMember>
    </xbrli:scenario>
  </xbrli:context>`
    }

    for (const member of EQUITY_MEMBERS) {
      parts.push(makeDuration(dates.currentStart, dates.currentEnd, member))
      parts.push(makeDuration(dates.priorStart, dates.priorEnd, member))
      parts.push(makeInstant(dates.currentEnd, member))
      parts.push(makeInstant(dates.priorEnd, member))
      parts.push(makeInstant(dates.openingBalanceDate, member))
    }

    return parts.join("")
  }

  private buildEquityRowFacts(
    prefix: string,
    tagName: string,
    baseContextId: string,
    currency: string,
    decimals: string,
    values: EquityColumnValues
  ): string {
    const memberFacts = EQUITY_MEMBERS.map((m) => {
      const ctx = `${baseContextId}_${m.id}`
      const val = values[m.key] ?? 0
      return `  <${prefix}:${tagName} contextRef="${ctx}" unitRef="${currency}" decimals="${decimals}">${val}</${prefix}:${tagName}>`
    })

    memberFacts.push(
      `  <${prefix}:${tagName} contextRef="${baseContextId}" unitRef="${currency}" decimals="${decimals}">${values.totalEquity ?? 0}</${prefix}:${tagName}>`
    )

    return memberFacts.join("\n")
  }

  private resolveMemberQName(member: EquityMemberDef, standard: AccountingStandard): string {
    const ifrsPrefix = standard === "MPERS" ? "ifrs-smes" : "ifrs-full"
    const corPrefix = standard === "MPERS" ? "ssmt-mpers" : "ssmt-mfrs"
    if (member.prefix === "ifrs") return `${ifrsPrefix}:${member.id}`
    if (member.prefix === "cor") return `${corPrefix}:${member.id}`
    return `ssmt:${member.id}`
  }
}
