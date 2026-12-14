export class StrikingOffPreparation {
  hasCeasedOrNeverCommenceBusinessAndOperations: boolean = false
  hasNoAssetsAndLiabilities: boolean = false
  hasNoOutstandingChargesWithAnyFinancialInstitution: boolean = false
  hasNoOutstandingTaxLiabilities: boolean = false
  hasNotBeenInvolvedInAnyPendingLegalProceedings: boolean = false
  hasObtainedTheConsentOfShareholdersAndDirectors: boolean = false
  hasNoOutstandingStatutoryComplianceIssuesWhichMayPreventStrikingOff: boolean = false

  hasPreparedManagementAccounts: boolean = false
  hasClosedAllBankAccounts: boolean = false
  hasClearedAssets: boolean = false
  hasClearedLiabilities: boolean = false
  hasUpdatedStatutoryRecords: boolean = false

  constructor(data: any | null = null) {
    if (!data) {
      return
    }

    Object.assign(this, data)
  }
}
