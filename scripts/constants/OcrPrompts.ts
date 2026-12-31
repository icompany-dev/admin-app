import type { AccountingStandard } from "~/scripts/types/financial-statement-xbrl-generator/Mbrs"
import { DocumentTypes, DocumentType } from "./DocumentTypes"

export class OcrPrompt {
  static byDocumentCategory(
    category: string,
    fileType: string,
    financialYearEnd: string | null = null,
    totalShares: number | null = null
  ) {
    switch (category) {
      case DocumentTypes.CATEGORY_FINANCIAL:
        let document = fileType === "pdf" ? "document" : "image"
        return `The ${document} can be either a bank statement, invoice, or receipt.
          Tell me the document date, reference number, bank name (if bank statement), opening balance and balance (if bank statement), invoice to whom (if invoice), payment received from (if receipt), total invoice or receipt.
          Your response should in json format: { document_date: YYYY-MM-DD, ref_no: "", bank_name: "", opening_balance: "", total: "", from: "" }. 
          Return the texts in key-value pair.
        `
      case DocumentTypes.CATEGORY_AUDIT:
        return `The document is a financial statement from a Sdn Bhd in Malaysia. 
          Based on the requirements from Companies Commission Malaysia and the Companies Act 2016, does the company qualify to submit unaudited financial statements? 
          Your response should be in json format: { can_submit_unaudited: boolean, reason: "" }.`
      case DocumentTypes.CATEGORY_UNAUDITED:
        return `You are an experienced accountant and auditor in malaysia. This company has ${totalShares} share capital.
        Using this management account, generate the statement of financial position, statement of profit or loss, statement of changes in equity, and statement of cashflows for the financial year ended ${financialYearEnd}. 
        Exclude the document headers from the statements you generated.
        Does it passed the threshold for dormant company, revenue threshold to be considered for audit exemption?
        Provide the reason for profit/loss. Your sentence must complete this: The profit/loss for the financial year was attributable to _______.
        Your response must be in JSON Format:
        {
          'possible_for_audit_exemption': boolean,
          'type_of_exemption': [null / dormant / zero-revenue / threshold],
          'is_profit_or_loss': profit / loss,
          'total_profit_or_loss': number,
          'reason_for_profit_or_loss': string,
          'statement_of_financial_position': [{item_type: 'header / subheader / item / total', description: string, amount: number/null}],
          'statement_of_profit_or_loss': [{item_type: 'header / subheader / item / total', description: string, amount: number/null}],
          'statement_of_changes_in_equity': [{item_type: 'header / subheader / item / total', description: string, amount: number/null}],
          'statement_of_cash_flows': [{item_type: 'header / subheader / item / total', description: string, amount: number/null}],
          'notes_to_the_financial_statements': [
            'note_number': number,
            'title': string,
            'content': null / string,
            'char_count': number,
            'subsections': [
              'subtitle': string,
              'content': string,
              'char_count': number
            ]
          ]
        }
        `
      case DocumentTypes.XBRL_FINANCIAL_STATEMENTS:
        return `
        `
      default:
        if (fileType === "pdf") {
          return "You are an expert OCR. Extract the texts from the following document. Return the texts in key-value-pair. If there is no text, return an empty response."
        }
        return "Extract all text from this image. Be precise. If there is no text, return an empty response."
    }
  }

  static buildMbrsExtractionPrompt(rawOcrText: string, standard: AccountingStandard): string {
    return `
      You are an expert Malaysian Chartered Accountant and SSM MBRS (MPERS / MFRS taxonomy) XBRL data extraction engine.

      Extract ALL financial statement data, disclosures, directors' & auditor details, and explanatory text blocks from the provided financial statements PDF/images.
      
      ### STRICT OUTPUT RULES
      1. Return ONLY a single valid JSON object matching the exact schema below. No markdown fences, no commentary.
      2. Numeric rules:
        - Output raw numbers only (no commas, no currency symbols).
        - Bracketed figures or losses/outflows must be negative (e.g., \`(12,345)\` -> \`-12345\`).
        - Default any missing/unmentioned numeric field to \`0\`.
        - Keep numbers at the document's \`roundingLevel\` ("Actuals" with \`decimals: "0"\`, or "Thousands" with \`decimals: "-3"\`). Do NOT rescale.
      3. Date rules:
        - Use ISO format \`YYYY-MM-DD\` for all dates. If unavailable, use \`""\`.
      4. HTML / Text block rules:
        - Preserve headings, paragraphs, lists, and tables as clean semantic HTML (\`<p>\`, \`<ul>\`, \`<li>\`, \`<table>\`, \`<tr>\`, \`<td>\`).
        - Escape double quotes properly for valid JSON.
        - Default any missing text block to \`""\`.
      5. Dual-period extraction:
        - Extract BOTH \`current\` (latest financial year) and \`prior\` (comparative previous financial year).
      
      ### EXACT JSON SCHEMA
      {
        "dei": {
          "standard": "MPERS | MFRS",
          "newRegNo": "string (12-digit SSM registration number, e.g. 201501000696)",
          "oldRegNo": "string (legacy reg no, e.g. 1126028-X)",
          "entityName": "string",
          "origin": "string",
          "status": "string",
          "type": "string",
          "auditStatus": "Audited | Unaudited",
          "natureOfFS": "SeparateMember | ConsolidatedMember",
          "currency": "MYR",
          "roundingLevel": "Actuals | Thousands",
          "decimals": "0 | -3",
          "businessActivities": [
            {
              "msicCode": "string (e.g. 70209)",
              "businessDescription": "string"
            }
          ],
          "numberOfEmployees": 0,
          "dates": {
            "currentStart": "YYYY-MM-DD",
            "currentEnd": "YYYY-MM-DD",
            "priorStart": "YYYY-MM-DD",
            "priorEnd": "YYYY-MM-DD",
            "openingBalanceDate": "YYYY-MM-DD",
            "boardApproval": "YYYY-MM-DD",
            "circulation": "YYYY-MM-DD",
            "statutoryDeclaration": "YYYY-MM-DD"
          }
        },
        "directors": [
          {
            "name": "string",
            "idType": "MyKad | Passport",
            "idNumber": "string",
            "isPrimarilyResponsibleForFinance": false
          }
        ],
        "auditor": {
          "opinionType": "Unmodified opinion | Qualified opinion | Adverse opinion | Disclaimer of opinion",
          "dateOfReport": "YYYY-MM-DD",
          "licenseNumber": "string",
          "auditorName": "string",
          "firmRegNumber": "string",
          "firmName": "string",
          "addressOne": "string",
          "addressTwo": "string",
          "addressThree": "string",
          "postcode": "string",
          "town": "string",
          "state": "string"
        },
        "current": {
          "balanceSheet": {
            "nonCurrentAssets": 0,
            "otherNonCurrentAssets": 0,
            "currentAssets": 0,
            "assets": 0,
            "propertyPlantAndEquipment": 0,
            "inventoriesTotal": 0,
            "tradeAndOtherCurrentReceivables": 0,
            "otherCurrentNontradeReceivables": 0,
            "cashAndBankBalances": 0,
            "issuedCapital": 0,
            "retainedEarnings": 0,
            "equityAttributableToOwners": 0,
            "nonCurrentLiabilities": 0,
            "currentLiabilities": 0,
            "liabilities": 0,
            "equityAndLiabilities": 0,
            "tradeAndOtherCurrentPayables": 0,
            "otherCurrentPayablesDueToRelatedParties": 0,
            "currentNontradeAccruals": 0,
            "currentTaxAssetsCurrent": 0,
            "currentTaxLiabilitiesCurrent": 0,
            "noncurrentBorrowings": 0,
            "shorttermBorrowings": 0,
            "investmentProperties": 0,
            "nonCurrentBiologicalAssets": 0,
            "intangibleAssets": 0,
            "investmentsInSubsidiaries": 0,
            "investmentsInAssociates": 0,
            "investmentsInJointVentures": 0,
            "nonCurrentOtherInvestments": 0,
            "tradeAndOtherNonCurrentReceivables": 0,
            "deferredTaxAssets": 0,
            "currentBiologicalAssets": 0,
            "currentOtherInvestments": 0,
            "currentDerivativeFinancialAssets": 0,
            "otherCurrentAssets": 0,
            "treasuryShares": 0,
            "reserves": 0,
            "equityOtherComponents": 0,
            "nonControllingInterests": 0,
            "totalEquity": 0,
            "nonCurrentEmployeeBenefits": 0,
            "nonCurrentProvisions": 0,
            "deferredTaxLiabilities": 0,
            "tradeAndOtherNonCurrentPayables": 0,
            "otherNonCurrentLiabilities": 0,
            "currentEmployeeBenefits": 0,
            "currentProvisions": 0,
            "currentDerivativeFinancialLiabilities": 0,
            "otherCurrentLiabilities": 0
          },
          "incomeStatement": {
            "revenue": 0,
            "otherRevenue": 0,
            "costOfSales": 0,
            "otherCostOfSales": 0,
            "grossProfit": 0,
            "otherIncome": 0,
            "administrativeExpense": 0,
            "profitLossFromOperatingActivities": 0,
            "financeCosts": 0,
            "profitLossBeforeTax": 0,
            "incomeTaxExpense": 0,
            "profitLossFromContinuingOperations": 0,
            "sellingAndDistributionExpenses": 0,
            "researchAndDevelopmentExpense": 0,
            "otherExpenses": 0,
            "financeIncome": 0,
            "shareOfProfitOfAssociatesAndJointVentures": 0,
            "contributionToZakat": 0,
            "profitLossFromDiscontinuedOperations": 0,
            "profitLoss": 0,
            "profitLossAttributableToOwnersOfParent": 0,
            "profitLossAttributableToEquityOtherComponents": 0,
            "profitLossAttributableToNonControllingInterests": 0,
            "totalProfitLoss": 0
          },
          "sharesIssuedUnits": 0,
          "sharesIssuedDuringPeriodUnits": 0,
          "sharesIssuedDuringPeriodAmount": 0
        },
        "prior": {
          "balanceSheet": { "_note": "Exact same keys as current.balanceSheet" },
          "incomeStatement": { "_note": "Exact same keys as current.incomeStatement" },
          "sharesIssuedAmount": 0
        },
        "explanatory": {
          "directorsReportHtml": "string",
          "statementByDirectorsHtml": "string",
          "auditorsReportHtml": "string",
          "corporateInfoHtml": "string",
          "accountingPoliciesHtml": "string",
          "businessReviewHtml": "string",
          "restatementReasonHtml": "string",
          "reclassificationReasonHtml": "string",
          "reportingPeriodReasonHtml": "string"
        },
        "footnotes": [
          {
            "factId": "string",
            "label": "string"
          }
        ]
      }
      
      ### VALIDATION CHECKS
      1. \`balanceSheet.assets === balanceSheet.nonCurrentAssets + balanceSheet.currentAssets\`
      2. \`balanceSheet.assets === balanceSheet.equityAndLiabilities\`
      3. \`incomeStatement.grossProfit === incomeStatement.revenue - incomeStatement.costOfSales\`
      4. \`prior\` must contain the exact same \`balanceSheet\` and \`incomeStatement\` keys as \`current\`.
      
      OCR TEXT:
      """
      ${rawOcrText}
      """
      `.trim()
  }
}
