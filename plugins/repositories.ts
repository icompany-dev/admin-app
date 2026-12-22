import { AccessRoleRuleRepository } from "~/scripts/repositories/AccessRoleRuleRepository"
import { AccessRoleRepository } from "~/scripts/repositories/AccessRoleRepository"
import { AccessRuleRepository } from "~/scripts/repositories/AccessRuleRepository"
import { ActivityRegisterRepository } from "~/scripts/repositories/ActivityRegisterRepository"
import { AdminCalendarEventRepository } from "~/scripts/repositories/AdminCalendarEventRepository"
import { AdminEmailRepository } from "~/scripts/repositories/AdminEmailRepository"
import { AdminNoteRepository } from "~/scripts/repositories/AdminNoteRepository"
import { AdminPaymentReceivedRepository } from "~/scripts/repositories/AdminPaymentReceivedRepository"
import { AdminReminderRepository } from "~/scripts/repositories/AdminReminderRepository"
import { AdminSettingRepository } from "~/scripts/repositories/AdminSettingRepository"
import { AdminToDoRepository } from "~/scripts/repositories/AdminToDoRepository"
import { AnalyticsRepository } from "~/scripts/repositories/AnalyticsRepository"
import { ApplicationIncorporateRepository } from "~/scripts/repositories/ApplicationIncorporateRepository"
import { ApplicationNameReservationRepository } from "~/scripts/repositories/ApplicationNameReservationRepository"
import { ApplicationSwitchRepository } from "~/scripts/repositories/ApplicationSwitchRepository"
import { AppointedAuditorRepository } from "~/scripts/repositories/AppointedAuditorRepository"
import { AskSairaRepository } from "~/scripts/repositories/AskSairaRepository"
import { AuditorInvitationRepository } from "~/scripts/repositories/AuditorInvitationRepository"
import { AuditorPartnerRepository } from "~/scripts/repositories/AuditorPartnerRepository"
import { AuthRepository } from "~/scripts/repositories/AuthRepository"
import { BankRepository } from "~/scripts/repositories/BankRepository"
import { BillplzPaymentGatewayRepository } from "~/scripts/repositories/BillplzPaymentGatewayRepository"
import { CartItemRepository } from "~/scripts/repositories/CartItemRepository"
import { CartRepository } from "~/scripts/repositories/CartRepository"
import { CityRepository } from "~/scripts/repositories/CityRepository"
import { CompanyRepository } from "~/scripts/repositories/CompanyRepository"
import { CompanyAddressSubscriptionRepository } from "~/scripts/repositories/CompanyAddressSubscriptionRepository"
import { CompanyAmendmentAddressRepository } from "~/scripts/repositories/CompanyAmendmentAddressRepository"
import { CompanyAmendmentBranchRepository } from "~/scripts/repositories/CompanyAmendmentBranchRepository"
import { CompanyAmendmentConstitutionRepository } from "~/scripts/repositories/CompanyAmendmentConstitutionRepository"
import { CompanyAmendmentDescriptionRepository } from "~/scripts/repositories/CompanyAmendmentDescriptionRepository"
import { CompanyAmendmentNameRepository } from "~/scripts/repositories/CompanyAmendmentNameRepository"
import { CompanyAmendmentRegisteredAddressRepository } from "~/scripts/repositories/CompanyAmendmentRegisteredAddressRepository"
import { CompanyAnnualReturnRequestRepository } from "~/scripts/repositories/CompanyAnnualReturnRequestRepository"
import { CompanyAnnualReturnRepository } from "~/scripts/repositories/CompanyAnnualReturnRepository"
import { CompanyAppointmentOfTaxAgentRepository } from "~/scripts/repositories/CompanyAppointmentOfTaxAgentRepository"
import { CompanyAssetPurchaseRepository } from "~/scripts/repositories/CompanyAssetPurchaseRepository"
import { CompanyAssignedSecretaryRepository } from "~/scripts/repositories/CompanyAssignedSecretaryRepository"
import { CompanyAuditCirculationRepository } from "~/scripts/repositories/CompanyAuditCirculationRepository"
import { CompanyAuditCycleRepository } from "~/scripts/repositories/CompanyAuditCycleRepository"
import { CompanyAuditExtensionOfTimeRepository } from "~/scripts/repositories/CompanyAuditExtensionOfTimeRepository"
import { CompanyAuditorAppointmentRepository } from "~/scripts/repositories/CompanyAuditorAppointmentRepository"
import { CompanyAuditorRepository } from "~/scripts/repositories/CompanyAuditorRepository"
import { CompanyBankAccountClosureRepository } from "~/scripts/repositories/CompanyBankAccountClosureRepository"
import { CompanyBankAccountOpeningRepository } from "~/scripts/repositories/CompanyBankAccountOpeningRepository"
import { CompanyBankRepository } from "~/scripts/repositories/CompanyBankRepository"
import { CompanyBODeclarationRepository } from "~/scripts/repositories/CompanyBODeclarationRepository"
import { CompanyBranchRepository } from "~/scripts/repositories/CompanyBranchRepository"
import { CompanyChangeBankSignatoryRepository } from "~/scripts/repositories/CompanyChangeBankSignatoryRepository"
import { CompanyCommonSealRegisterRepository } from "~/scripts/repositories/CompanyCommonSealRegisterRepository"
import { CompanyCommonSealReplacementRepository } from "~/scripts/repositories/CompanyCommonSealReplacementRepository"
import { CompanyCommonSealRepository } from "~/scripts/repositories/CompanyCommonSealRepository"
import { CompanyConstitutionRepository } from "~/scripts/repositories/CompanyConstitutionRepository"
import { CompanyConstitutionSettingAllotmentAndPRNRepository } from "~/scripts/repositories/CompanyConstitutionSettingAllotmentAndPRNRepository"
import { CompanyConstitutionSettingBusinessGeneralMeetingRepository } from "~/scripts/repositories/CompanyConstitutionSettingBusinessGeneralMeetingRepository"
import { CompanyConstitutionSettingCapitalisationOfProfitRepository } from "~/scripts/repositories/CompanyConstitutionSettingCapitalisationOfProfitRepository"
import { CompanyConstitutionSettingCasualVacanciesOfDirectorRepository } from "~/scripts/repositories/CompanyConstitutionSettingCasualVacanciesOfDirectorRepository"
import { CompanyConstitutionSettingCeoDutyRepository } from "~/scripts/repositories/CompanyConstitutionSettingCeoDutyRepository"
import { CompanyConstitutionSettingCeoRevocationRepository } from "~/scripts/repositories/CompanyConstitutionSettingCeoRevocationRepository"
import { CompanyConstitutionSettingCeoRepository } from "~/scripts/repositories/CompanyConstitutionSettingCeoRepository"
import { CompanyConstitutionSettingChairmanRepository } from "~/scripts/repositories/CompanyConstitutionSettingChairmanRepository"
import { CompanyConstitutionSettingConveningMeetingRepository } from "~/scripts/repositories/CompanyConstitutionSettingConveningMeetingRepository"
import { CompanyConstitutionSettingDirectorMeetingRepository } from "~/scripts/repositories/CompanyConstitutionSettingDirectorMeetingRepository"
import { CompanyConstitutionSettingDirectorPowersAndDutyRepository } from "~/scripts/repositories/CompanyConstitutionSettingDirectorPowersAndDutyRepository"
import { CompanyConstitutionSettingDividendRestrictionRepository } from "~/scripts/repositories/CompanyConstitutionSettingDividendRestrictionRepository"
import { CompanyConstitutionSettingDividendRepository } from "~/scripts/repositories/CompanyConstitutionSettingDividendRepository"
import { CompanyConstitutionSettingElectronicParticipationRepository } from "~/scripts/repositories/CompanyConstitutionSettingElectronicParticipationRepository"
import { CompanyConstitutionSettingEvidenceOfTitleRepository } from "~/scripts/repositories/CompanyConstitutionSettingEvidenceOfTitleRepository"
import { CompanyConstitutionSettingFailToMeetQuorumRepository } from "~/scripts/repositories/CompanyConstitutionSettingFailToMeetQuorumRepository"
import { CompanyConstitutionSettingInstrumentOfTransferRepository } from "~/scripts/repositories/CompanyConstitutionSettingInstrumentOfTransferRepository"
import { CompanyConstitutionSettingManagingDirectorRepository } from "~/scripts/repositories/CompanyConstitutionSettingManagingDirectorRepository"
import { CompanyConstitutionSettingMethodToAppointDirectorRepository } from "~/scripts/repositories/CompanyConstitutionSettingMethodToAppointDirectorRepository"
import { CompanyConstitutionSettingNoticeOfMeetingRepository } from "~/scripts/repositories/CompanyConstitutionSettingNoticeOfMeetingRepository"
import { CompanyConstitutionSettingProxyCorporateRepresentativeRepository } from "~/scripts/repositories/CompanyConstitutionSettingProxyCorporateRepresentativeRepository"
import { CompanyConstitutionSettingPurposeOfCompanyRepository } from "~/scripts/repositories/CompanyConstitutionSettingPurposeOfCompanyRepository"
import { CompanyConstitutionSettingQuorumForBoardRepository } from "~/scripts/repositories/CompanyConstitutionSettingQuorumForBoardRepository"
import { CompanyConstitutionSettingQuorumRequirementRepository } from "~/scripts/repositories/CompanyConstitutionSettingQuorumRequirementRepository"
import { CompanyConstitutionSettingReductionOfSharesRepository } from "~/scripts/repositories/CompanyConstitutionSettingReductionOfSharesRepository"
import { CompanyConstitutionSettingRegisterTransferRepository } from "~/scripts/repositories/CompanyConstitutionSettingRegisterTransferRepository"
import { CompanyConstitutionSettingRemovalOfDirectorRepository } from "~/scripts/repositories/CompanyConstitutionSettingRemovalOfDirectorRepository"
import { CompanyConstitutionSettingRevocationRepository } from "~/scripts/repositories/CompanyConstitutionSettingRevocationRepository"
import { CompanyConstitutionSettingRepository } from "~/scripts/repositories/CompanyConstitutionSettingRepository"
import { CompanyConstitutionSettingScopeDutiesAuthorityRepository } from "~/scripts/repositories/CompanyConstitutionSettingScopeDutiesAuthorityRepository"
import { CompanyConstitutionSettingSealAuthorityRepository } from "~/scripts/repositories/CompanyConstitutionSettingSealAuthorityRepository"
import { CompanyConstitutionSettingSealCustodyRepository } from "~/scripts/repositories/CompanyConstitutionSettingSealCustodyRepository"
import { CompanyConstitutionSettingSealDispenseUseRepository } from "~/scripts/repositories/CompanyConstitutionSettingSealDispenseUseRepository"
import { CompanyConstitutionSettingSealSignRepository } from "~/scripts/repositories/CompanyConstitutionSettingSealSignRepository"
import { CompanyConstitutionSettingTransmissionOfSharesByLawRepository } from "~/scripts/repositories/CompanyConstitutionSettingTransmissionOfSharesByLawRepository"
import { CompanyConstitutionSettingTypesAndClassOfShareRepository } from "~/scripts/repositories/CompanyConstitutionSettingTypesAndClassOfShareRepository"
import { CompanyConstitutionSettingVenueFormatMeetingRepository } from "~/scripts/repositories/CompanyConstitutionSettingVenueFormatMeetingRepository"
import { CompanyConstitutionSettingVotingAtBoardRepository } from "~/scripts/repositories/CompanyConstitutionSettingVotingAtBoardRepository"
import { CompanyConstitutionSettingVotingAtMeetingRepository } from "~/scripts/repositories/CompanyConstitutionSettingVotingAtMeetingRepository"
import { CompanyConstitutionSettingWindingUpRepository } from "~/scripts/repositories/CompanyConstitutionSettingWindingUpRepository"
import { CompanyConstitutionSettingWrittenDcrRepository } from "~/scripts/repositories/CompanyConstitutionSettingWrittenDcrRepository"
import { CompanyConstitutionSettingWrittenResolutionRepository } from "~/scripts/repositories/CompanyConstitutionSettingWrittenResolutionRepository"
import { CompanyContractEnterRepository } from "~/scripts/repositories/CompanyContractEnterRepository"
import { CompanyCustomResolutionRepository } from "~/scripts/repositories/CompanyCustomResolutionRepository"
import { CompanyDelegationOfAuthorityRepository } from "~/scripts/repositories/CompanyDelegationOfAuthorityRepository"
import { CompanyDirectorAppointmentRepository } from "~/scripts/repositories/CompanyDirectorAppointmentRepository"
import { CompanyDirectorLoanRepository } from "~/scripts/repositories/CompanyDirectorLoanRepository"
import { CompanyDirectorManagerAppointmentRepository } from "~/scripts/repositories/CompanyDirectorManagerAppointmentRepository"
import { CompanyDirectorPaymentRepository } from "~/scripts/repositories/CompanyDirectorPaymentRepository"
import { CompanyDirectorRemovalRepository } from "~/scripts/repositories/CompanyDirectorRemovalRepository"
import { CompanyDirectorResignationRepository } from "~/scripts/repositories/CompanyDirectorResignationRepository"
import { CompanyDividendDeclarationRepository } from "~/scripts/repositories/CompanyDividendDeclarationRepository"
import { CompanyDocumentRequestRepository } from "~/scripts/repositories/CompanyDocumentRequestRepository"
import { CompanyFinancialPeriodRepository } from "~/scripts/repositories/CompanyFinancialPeriodRepository"
import { CompanyFinancialStatementAuthorisedPersonRepository } from "~/scripts/repositories/CompanyFinancialStatementAuthorisedPersonRepository"
import { CompanyFinancialStatementRepository } from "~/scripts/repositories/CompanyFinancialStatementRepository"
import { CompanyFinancialStatementSetupRepository } from "~/scripts/repositories/CompanyFinancialStatementSetupRepository"
import { CompanyFundSourceDeclarationRepository } from "~/scripts/repositories/CompanyFundSourceDeclarationRepository"
import { CompanyLoanApplicationRepository } from "~/scripts/repositories/CompanyLoanApplicationRepository"
import { CompanyMailroomServiceRepository } from "~/scripts/repositories/CompanyMailroomServiceRepository"
import { CompanyManagementAccountRepository } from "~/scripts/repositories/CompanyManagementAccountRepository"
import { CompanyMaterialRepository } from "~/scripts/repositories/CompanyMaterialRepository"
import { CompanyMeetingAcknowledgementRepository } from "~/scripts/repositories/CompanyMeetingAcknowledgementRepository"
import { CompanyMeetingRepository } from "~/scripts/repositories/CompanyMeetingRepository"
import { CompanyNameFilterRepository } from "~/scripts/repositories/CompanyNameFilterRepository"
import { CompanyNameRegisterRepository } from "~/scripts/repositories/CompanyNameRegisterRepository"
import { CompanyNameReservationRepository } from "~/scripts/repositories/CompanyNameReservationRepository"
import { CompanyNoConstitutionDeclarationRepository } from "~/scripts/repositories/CompanyNoConstitutionDeclarationRepository"
import { CompanyNotifyChangeOfNameRepository } from "~/scripts/repositories/CompanyNotifyChangeOfNameRepository"
import { CompanyOfficialSealRepository } from "~/scripts/repositories/CompanyOfficialSealRepository"
import { CompanyOutstandingRepository } from "~/scripts/repositories/CompanyOutstandingRepository"
import { CompanyPostShareTransferRepository } from "~/scripts/repositories/CompanyPostShareTransferRepository"
import { CompanyPreferenceShareRightRepository } from "~/scripts/repositories/CompanyPreferenceShareRightRepository"
import { CompanyPreferenceShareTermChecklistRepository } from "~/scripts/repositories/CompanyPreferenceShareTermChecklistRepository"
import { CompanyPreferenceShareTermFinancialRepository } from "~/scripts/repositories/CompanyPreferenceShareTermFinancialRepository"
import { CompanyPreferenceShareTermGovernanceRepository } from "~/scripts/repositories/CompanyPreferenceShareTermGovernanceRepository"
import { CompanyPreferenceShareTermRepository } from "~/scripts/repositories/CompanyPreferenceShareTermRepository"
import { CompanySecretaryRepository } from "~/scripts/repositories/CompanySecretaryRepository"
import { CompanySection47Repository } from "~/scripts/repositories/CompanySection47Repository"
import { CompanySetFinancialYearEndRepository } from "~/scripts/repositories/CompanySetFinancialYearEndRepository"
import { CompanySettingRepository } from "~/scripts/repositories/CompanySettingRepository"
import { CompanyShareAuthorizationRepository } from "~/scripts/repositories/CompanyShareAuthorizationRepository"
import { CompanyShareholderAllotmentRepository } from "~/scripts/repositories/CompanyShareholderAllotmentRepository"
import { CompanyShareholderTransferNoticeRepository } from "~/scripts/repositories/CompanyShareholderTransferNoticeRepository"
import { CompanyShareholderTransferRepository } from "~/scripts/repositories/CompanyShareholderTransferRepository"
import { CompanyShareIssuanceRepository } from "~/scripts/repositories/CompanyShareIssuanceRepository"
import { CompanyStrikingOffApplicationRepository } from "~/scripts/repositories/CompanyStrikingOffApplicationRepository"
import { CompanyStrikingOffChecklistRepository } from "~/scripts/repositories/CompanyStrikingOffChecklistRepository"
import { CompanyStrikingOffClearanceRepository } from "~/scripts/repositories/CompanyStrikingOffClearanceRepository"
import { CompanyStrikingOffRegistrarLetterRepository } from "~/scripts/repositories/CompanyStrikingOffRegistrarLetterRepository"
import { CompanyStrikingOffRequirementRepository } from "~/scripts/repositories/CompanyStrikingOffRequirementRepository"
import { CompanyStrikingOffResolutionRepository } from "~/scripts/repositories/CompanyStrikingOffResolutionRepository"
import { CompanyStrikingOffWaiverRepository } from "~/scripts/repositories/CompanyStrikingOffWaiverRepository"
import { CompanySubscriptionRepository } from "~/scripts/repositories/CompanySubscriptionRepository"
import { CompanySwitchOutRepository } from "~/scripts/repositories/CompanySwitchOutRepository"
import { CompanyTermOfReferenceRepository } from "~/scripts/repositories/CompanyTermOfReferenceRepository"
import { CountryRepository } from "~/scripts/repositories/CountryRepository"
import { DirectorDeclarationConflictOfInterestRepository } from "~/scripts/repositories/DirectorDeclarationConflictOfInterestRepository"
import { DirectorInvitationRepository } from "~/scripts/repositories/DirectorInvitationRepository"
import { DirectorRepository } from "~/scripts/repositories/DirectorRepository"
import { DocumentHandoverRepository } from "~/scripts/repositories/DocumentHandoverRepository"
import { DocumentTemplateRepository } from "~/scripts/repositories/DocumentTemplateRepository"
import { FileRepository } from "~/scripts/repositories/FileRepository"
import { FormRepository } from "~/scripts/repositories/FormRepository"
import { FormTypeRepository } from "~/scripts/repositories/FormTypeRepository"
import { GeminiAiRepository } from "~/scripts/repositories/GeminiAiRepository"
import { GeminiAiSessionRepository } from "~/scripts/repositories/GeminiAiSessionRepository"
import { HolidayNotificationRepository } from "~/scripts/repositories/HolidayNotificationRepository"
import { LabelRepository } from "~/scripts/repositories/LabelRepository"
import { LalamoveRepository } from "~/scripts/repositories/LalamoveRepository"
import { LogRepository } from "~/scripts/repositories/LogRepository"
import { MagicLinkRepository } from "~/scripts/repositories/MagicLinkRepository"
import { MerchandisePurchaseRepository } from "~/scripts/repositories/MerchandisePurchaseRepository"
import { MerchandiseRepository } from "~/scripts/repositories/MerchandiseRepository"
import { MsicCodeAssignRepository } from "~/scripts/repositories/MsicCodeAssignRepository"
import { MsicCodeRepository } from "~/scripts/repositories/MsicCodeRepository"
import { MyDataRepository } from "~/scripts/repositories/MyDataRepository"
import { MyDataNameSearchRepository } from "~/scripts/repositories/MyDataNameSearchRepository"
import { NotificationRepository } from "~/scripts/repositories/NotificationRepository"
import { OrderRepository } from "~/scripts/repositories/OrderRepository"
import { PaymentCartRepository } from "~/scripts/repositories/PaymentCartRepository"
import { PaymentNoticeRepository } from "~/scripts/repositories/PaymentNoticeRepository"
import { PaymentOrderRepository } from "~/scripts/repositories/PaymentOrderRepository"
import { PostcodeRepository } from "~/scripts/repositories/PostcodeRepository"
import { ProductRepository } from "~/scripts/repositories/ProductRepository"
import { ProgressRepository } from "~/scripts/repositories/ProgressRepository"
import { PublicRepository } from "~/scripts/repositories/PublicRepository"
import { PublicServiceAnnouncementRepository } from "~/scripts/repositories/PublicServiceAnnouncementRepository"
import { PurchasedDocumentTemplateRepository } from "~/scripts/repositories/PurchasedDocumentTemplateRepository"
import { PurchasedItemTrackerRepository } from "~/scripts/repositories/PurchasedItemTrackerRepository"
import { SearchComplianceRepository } from "~/scripts/repositories/SearchComplianceRepository"
import { ServicePricingRepository } from "~/scripts/repositories/ServicePricingRepository"
import { ServiceToPayRepository } from "~/scripts/repositories/ServiceToPayRepository"
import { ShareholderInvitationRepository } from "~/scripts/repositories/ShareholderInvitationRepository"
import { ShareholderRepository } from "~/scripts/repositories/ShareholderRepository"
import { SignatureRepository } from "~/scripts/repositories/SignatureRepository"
import { StateRepository } from "~/scripts/repositories/StateRepository"
import { TagRepository } from "~/scripts/repositories/TagRepository"
import { ToDoRepository } from "~/scripts/repositories/ToDoRepository"
import { TransactionRepository } from "~/scripts/repositories/TransactionRepository"
import { UserAccessRoleRepository } from "~/scripts/repositories/UserAccessRoleRepository"
import { UserAccessRuleRepository } from "~/scripts/repositories/UserAccessRuleRepository"
import { UserArchiveAccessRepository } from "~/scripts/repositories/UserArchiveAccessRepository"
import { UserInvitationRepository } from "~/scripts/repositories/UserInvitationRepository"
import { UserPaymentTokenRepository } from "~/scripts/repositories/UserPaymentTokenRepository"
import { UserRepository } from "~/scripts/repositories/UserRepository"
import { WiseAiRepository } from "~/scripts/repositories/WiseAiRepository"
import { useCookie } from "#app"

interface Repositories {
  accessRoleRules: AccessRoleRuleRepository
  accessRoles: AccessRoleRepository
  accessRules: AccessRuleRepository
  activityRegisters: ActivityRegisterRepository
  adminCalendarEvents: AdminCalendarEventRepository
  adminEmails: AdminEmailRepository
  adminNotes: AdminNoteRepository
  adminPaymentReceiveds: AdminPaymentReceivedRepository
  adminReminders: AdminReminderRepository
  adminSettings: AdminSettingRepository
  adminToDos: AdminToDoRepository
  analytics: AnalyticsRepository
  applicationIncorporates: ApplicationIncorporateRepository
  applicationNameReservations: ApplicationNameReservationRepository
  applicationSwitches: ApplicationSwitchRepository
  appointedAuditors: AppointedAuditorRepository
  askSaira: AskSairaRepository
  auditorInvitations: AuditorInvitationRepository
  auditorPartners: AuditorPartnerRepository
  auth: AuthRepository
  banks: BankRepository
  billplzPaymentGateways: BillplzPaymentGatewayRepository
  cartItems: CartItemRepository
  carts: CartRepository
  cities: CityRepository
  companies: CompanyRepository
  companyAddressSubscriptions: CompanyAddressSubscriptionRepository
  companyAmendmentAddresses: CompanyAmendmentAddressRepository
  companyAmendmentBranches: CompanyAmendmentBranchRepository
  companyAmendmentConstitutions: CompanyAmendmentConstitutionRepository
  companyAmendmentDescriptions: CompanyAmendmentDescriptionRepository
  companyAmendmentNames: CompanyAmendmentNameRepository
  companyAmendmentRegisteredAddresses: CompanyAmendmentRegisteredAddressRepository
  companyAnnualReturnRequests: CompanyAnnualReturnRequestRepository
  companyAnnualReturns: CompanyAnnualReturnRepository
  companyAppointmentOfTaxAgents: CompanyAppointmentOfTaxAgentRepository
  companyAssetPurchases: CompanyAssetPurchaseRepository
  companyAssignedSecretaries: CompanyAssignedSecretaryRepository
  companyAuditCirculations: CompanyAuditCirculationRepository
  companyAuditCycles: CompanyAuditCycleRepository
  companyAuditExtensionOfTimes: CompanyAuditExtensionOfTimeRepository
  companyAuditorAppointments: CompanyAuditorAppointmentRepository
  companyAuditors: CompanyAuditorRepository
  companyBankAccountClosures: CompanyBankAccountClosureRepository
  companyBankAccountOpenings: CompanyBankAccountOpeningRepository
  companyBanks: CompanyBankRepository
  companyBODeclarations: CompanyBODeclarationRepository
  companyBranches: CompanyBranchRepository
  companyChangeBankSignatories: CompanyChangeBankSignatoryRepository
  companyCommonSealRegisters: CompanyCommonSealRegisterRepository
  companyCommonSealReplacements: CompanyCommonSealReplacementRepository
  companyCommonSeals: CompanyCommonSealRepository
  companyConstitutions: CompanyConstitutionRepository
  companyConstitutionSettingAllotmentAndPRNs: CompanyConstitutionSettingAllotmentAndPRNRepository
  companyConstitutionSettingBusinessGeneralMeetings: CompanyConstitutionSettingBusinessGeneralMeetingRepository
  companyConstitutionSettingCapitalisationOfProfits: CompanyConstitutionSettingCapitalisationOfProfitRepository
  companyConstitutionSettingCasualVacanciesOfDirectors: CompanyConstitutionSettingCasualVacanciesOfDirectorRepository
  companyConstitutionSettingCeoDuties: CompanyConstitutionSettingCeoDutyRepository
  companyConstitutionSettingCeoRevocations: CompanyConstitutionSettingCeoRevocationRepository
  companyConstitutionSettingCeos: CompanyConstitutionSettingCeoRepository
  companyConstitutionSettingChairmans: CompanyConstitutionSettingChairmanRepository
  companyConstitutionSettingConveningMeetings: CompanyConstitutionSettingConveningMeetingRepository
  companyConstitutionSettingDirectorMeetings: CompanyConstitutionSettingDirectorMeetingRepository
  companyConstitutionSettingDirectorPowersAndDuties: CompanyConstitutionSettingDirectorPowersAndDutyRepository
  companyConstitutionSettingDividendRestrictions: CompanyConstitutionSettingDividendRestrictionRepository
  companyConstitutionSettingDividends: CompanyConstitutionSettingDividendRepository
  companyConstitutionSettingElectronicParticipations: CompanyConstitutionSettingElectronicParticipationRepository
  companyConstitutionSettingEvidenceOfTitles: CompanyConstitutionSettingEvidenceOfTitleRepository
  companyConstitutionSettingFailToMeetQuorums: CompanyConstitutionSettingFailToMeetQuorumRepository
  companyConstitutionSettingInstrumentOfTransfers: CompanyConstitutionSettingInstrumentOfTransferRepository
  companyConstitutionSettingManagingDirectors: CompanyConstitutionSettingManagingDirectorRepository
  companyConstitutionSettingMethodToAppointDirectors: CompanyConstitutionSettingMethodToAppointDirectorRepository
  companyConstitutionSettingNoticeOfMeetings: CompanyConstitutionSettingNoticeOfMeetingRepository
  companyConstitutionSettingProxyCorporateRepresentatives: CompanyConstitutionSettingProxyCorporateRepresentativeRepository
  companyConstitutionSettingPurposeOfCompanies: CompanyConstitutionSettingPurposeOfCompanyRepository
  companyConstitutionSettingQuorumForBoards: CompanyConstitutionSettingQuorumForBoardRepository
  companyConstitutionSettingQuorumRequirements: CompanyConstitutionSettingQuorumRequirementRepository
  companyConstitutionSettingReductionOfShares: CompanyConstitutionSettingReductionOfSharesRepository
  companyConstitutionSettingRegisterTransfers: CompanyConstitutionSettingRegisterTransferRepository
  companyConstitutionSettingRemovalOfDirectors: CompanyConstitutionSettingRemovalOfDirectorRepository
  companyConstitutionSettingRevocations: CompanyConstitutionSettingRevocationRepository
  companyConstitutionSettings: CompanyConstitutionSettingRepository
  companyConstitutionSettingScopeDutiesAuthorities: CompanyConstitutionSettingScopeDutiesAuthorityRepository
  companyConstitutionSettingSealAuthorities: CompanyConstitutionSettingSealAuthorityRepository
  companyConstitutionSettingSealCustodies: CompanyConstitutionSettingSealCustodyRepository
  companyConstitutionSettingSealDispenseUses: CompanyConstitutionSettingSealDispenseUseRepository
  companyConstitutionSettingSealSigns: CompanyConstitutionSettingSealSignRepository
  companyConstitutionSettingTransmissionOfSharesByLaws: CompanyConstitutionSettingTransmissionOfSharesByLawRepository
  companyConstitutionSettingTypesAndClassOfShares: CompanyConstitutionSettingTypesAndClassOfShareRepository
  companyConstitutionSettingVenueFormatMeetings: CompanyConstitutionSettingVenueFormatMeetingRepository
  companyConstitutionSettingVotingAtBoards: CompanyConstitutionSettingVotingAtBoardRepository
  companyConstitutionSettingVotingAtMeetings: CompanyConstitutionSettingVotingAtMeetingRepository
  companyConstitutionSettingWindingUps: CompanyConstitutionSettingWindingUpRepository
  companyConstitutionSettingWrittenDcrs: CompanyConstitutionSettingWrittenDcrRepository
  companyConstitutionSettingWrittenResolutions: CompanyConstitutionSettingWrittenResolutionRepository
  companyContractEnters: CompanyContractEnterRepository
  companyCustomResolutions: CompanyCustomResolutionRepository
  companyDelegationOfAuthorities: CompanyDelegationOfAuthorityRepository
  companyDirectorAppointments: CompanyDirectorAppointmentRepository
  companyDirectorLoans: CompanyDirectorLoanRepository
  companyDirectorManagerAppointments: CompanyDirectorManagerAppointmentRepository
  companyDirectorPayments: CompanyDirectorPaymentRepository
  companyDirectorRemovals: CompanyDirectorRemovalRepository
  companyDirectorResignations: CompanyDirectorResignationRepository
  companyDividendDeclarations: CompanyDividendDeclarationRepository
  companyDocumentRequests: CompanyDocumentRequestRepository
  companyFinancialPeriods: CompanyFinancialPeriodRepository
  companyFinancialStatementAuthorisedPersons: CompanyFinancialStatementAuthorisedPersonRepository
  companyFinancialStatements: CompanyFinancialStatementRepository
  companyFinancialStatementSetups: CompanyFinancialStatementSetupRepository
  companyFundSourceDeclarations: CompanyFundSourceDeclarationRepository
  companyLoanApplications: CompanyLoanApplicationRepository
  companyMailroomServices: CompanyMailroomServiceRepository
  companyManagementAccounts: CompanyManagementAccountRepository
  companyMaterials: CompanyMaterialRepository
  companyMeetingAcknowledgements: CompanyMeetingAcknowledgementRepository
  companyMeetings: CompanyMeetingRepository
  companyNameFilters: CompanyNameFilterRepository
  companyNameRegisters: CompanyNameRegisterRepository
  companyNameReservations: CompanyNameReservationRepository
  companyNoConstitutionDeclarations: CompanyNoConstitutionDeclarationRepository
  companyNotifyChangeOfNames: CompanyNotifyChangeOfNameRepository
  companyOfficialSeals: CompanyOfficialSealRepository
  companyOutstandings: CompanyOutstandingRepository
  companyPostShareTransfers: CompanyPostShareTransferRepository
  companyPreferenceShareRights: CompanyPreferenceShareRightRepository
  companyPreferenceShareTermChecklists: CompanyPreferenceShareTermChecklistRepository
  companyPreferenceShareTermFinancials: CompanyPreferenceShareTermFinancialRepository
  companyPreferenceShareTermGovernances: CompanyPreferenceShareTermGovernanceRepository
  companyPreferenceShareTerms: CompanyPreferenceShareTermRepository
  companySecretaries: CompanySecretaryRepository
  companySection47s: CompanySection47Repository
  companySetFinancialYearEnds: CompanySetFinancialYearEndRepository
  companySettings: CompanySettingRepository
  companyShareAuthorizations: CompanyShareAuthorizationRepository
  companyShareholderAllotments: CompanyShareholderAllotmentRepository
  companyShareholderTransferNotices: CompanyShareholderTransferNoticeRepository
  companyShareholderTransfers: CompanyShareholderTransferRepository
  companyShareIssuances: CompanyShareIssuanceRepository
  companyStrikingOffApplications: CompanyStrikingOffApplicationRepository
  companyStrikingOffChecklists: CompanyStrikingOffChecklistRepository
  companyStrikingOffClearances: CompanyStrikingOffClearanceRepository
  companyStrikingOffRegistrarLetters: CompanyStrikingOffRegistrarLetterRepository
  companyStrikingOffRequirements: CompanyStrikingOffRequirementRepository
  companyStrikingOffResolutions: CompanyStrikingOffResolutionRepository
  companyStrikingOffWaivers: CompanyStrikingOffWaiverRepository
  companySubscriptions: CompanySubscriptionRepository
  companySwitchOuts: CompanySwitchOutRepository
  companyTermOfReferences: CompanyTermOfReferenceRepository
  countries: CountryRepository
  directorDeclarationConflictOfInterests: DirectorDeclarationConflictOfInterestRepository
  directorInvitations: DirectorInvitationRepository
  directors: DirectorRepository
  documentHandovers: DocumentHandoverRepository
  documentTemplates: DocumentTemplateRepository
  files: FileRepository
  forms: FormRepository
  formTypes: FormTypeRepository
  geminiAi: GeminiAiRepository
  geminiAiSessions: GeminiAiSessionRepository
  holidayNotifications: HolidayNotificationRepository
  labels: LabelRepository
  lalamove: LalamoveRepository
  logs: LogRepository
  magicLinks: MagicLinkRepository
  merchandisePurchases: MerchandisePurchaseRepository
  merchandises: MerchandiseRepository
  msicCodeAssigns: MsicCodeAssignRepository
  msicCodes: MsicCodeRepository
  myData: MyDataRepository
  myDataNameSearch: MyDataNameSearchRepository
  notifications: NotificationRepository
  orders: OrderRepository
  paymentCarts: PaymentCartRepository
  paymentNotices: PaymentNoticeRepository
  paymentOrders: PaymentOrderRepository
  postcodes: PostcodeRepository
  products: ProductRepository
  progresses: ProgressRepository
  publics: PublicRepository
  publicServiceAnnouncements: PublicServiceAnnouncementRepository
  purchasedDocumentTemplates: PurchasedDocumentTemplateRepository
  purchasedItemTrackers: PurchasedItemTrackerRepository
  searchCompliance: SearchComplianceRepository
  servicePricings: ServicePricingRepository
  servicesToPay: ServiceToPayRepository
  shareholderInvitations: ShareholderInvitationRepository
  shareholders: ShareholderRepository
  signatures: SignatureRepository
  states: StateRepository
  tags: TagRepository
  toDos: ToDoRepository
  transactions: TransactionRepository
  userAccessRoles: UserAccessRoleRepository
  userAccessRules: UserAccessRuleRepository
  userArchiveAccesses: UserArchiveAccessRepository
  userInvitations: UserInvitationRepository
  userPaymentTokens: UserPaymentTokenRepository
  users: UserRepository
  wiseAi: WiseAiRepository
}

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()
  const authTokenCookie = useCookie(`auth.${config.public.appName}_${config.public.appEnv}__token`)
  const getAuthToken = () => authTokenCookie.value

  const repositories: Repositories = {
    accessRoleRules: new AccessRoleRuleRepository("access/access-role-rules",
      "access/access-role-rule",
      config.public.apiBaseUrl,
      getAuthToken),
    accessRoles: new AccessRoleRepository("access/access-roles",
      "access/access-roles",
      config.public.apiBaseUrl,
      getAuthToken),
    accessRules: new AccessRuleRepository("access/access-rules",
      "access/access-rule",
      config.public.apiBaseUrl,
      getAuthToken),
    activityRegisters: new ActivityRegisterRepository("audit-trails",
      "audit-trail",
      config.public.apiBaseUrl,
      getAuthToken),
    adminCalendarEvents: new AdminCalendarEventRepository("admin/calendar-events",
      "admin/calendar-events",
      config.public.apiBaseUrl,
      getAuthToken),
    adminEmails: new AdminEmailRepository("admin/message/email",
      "admin/message/email",
      config.public.apiBaseUrl,
      getAuthToken),
    adminNotes: new AdminNoteRepository("admin/memo-notes",
      "admin/memo-note",
      config.public.apiBaseUrl,
      getAuthToken),
    adminPaymentReceiveds: new AdminPaymentReceivedRepository("admin/payments-received",
      "admin/payment-received",
      config.public.apiBaseUrl,
      getAuthToken),
    adminReminders: new AdminReminderRepository("admin/reminders",
      "admin/reminder",
      config.public.apiBaseUrl,
      getAuthToken),
    adminSettings: new AdminSettingRepository("admin/settings",
      "admin/setting",
      config.public.apiBaseUrl,
      getAuthToken),
    adminToDos: new AdminToDoRepository("admin/to-dos",
      "admin/to-do",
      config.public.apiBaseUrl,
      getAuthToken),
    analytics: new AnalyticsRepository("analytics",
      "analytic",
      config.public.apiBaseUrl,
      getAuthToken),
    applicationIncorporates: new ApplicationIncorporateRepository("application/incorporates",
      "application/incorporate",
      config.public.apiBaseUrl,
      getAuthToken),
    applicationNameReservations: new ApplicationNameReservationRepository("application/incorporate/name-reservations",
      "application/incorporate/name-reservation",
      config.public.apiBaseUrl,
      getAuthToken),
    applicationSwitches: new ApplicationSwitchRepository("application/switches",
      "application/switch",
      config.public.apiBaseUrl,
      getAuthToken),
    appointedAuditors: new AppointedAuditorRepository("company/appointed/auditors",
      "company/appointed/auditor",
      config.public.apiBaseUrl,
      getAuthToken),
    askSaira: new AskSairaRepository("ask-saira",
      "ask-saira",
      config.public.apiBaseUrl,
      getAuthToken,
      config.public.systemApiKey),
    auditorInvitations: new AuditorInvitationRepository("invitation/auditors",
      "invitation/auditor",
      config.public.apiBaseUrl,
      getAuthToken),
    auditorPartners: new AuditorPartnerRepository("auditor/partners",
      "auditor/partner",
      config.public.apiBaseUrl,
      getAuthToken),
    auth: new AuthRepository("auth",
      "auth",
      config.public.apiBaseUrl,
      getAuthToken),
    banks: new BankRepository("banks",
      "bank",
      config.public.apiBaseUrl,
      getAuthToken),
    billplzPaymentGateways: new BillplzPaymentGatewayRepository("payment/gateways",
      "payment/gateway",
      config.public.apiBaseUrl,
      getAuthToken,
      config.public.systemApiKey),
    cartItems: new CartItemRepository("cart/items",
      "cart/item",
      config.public.apiBaseUrl,
      getAuthToken),
    carts: new CartRepository("carts",
      "cart",
      config.public.apiBaseUrl,
      getAuthToken),
    cities: new CityRepository("cities",
      "city",
      config.public.apiBaseUrl,
      getAuthToken),
    companies: new CompanyRepository("companies",
      "company",
      config.public.apiBaseUrl,
      getAuthToken,
      config.public.systemApiKey),
    companyAddressSubscriptions: new CompanyAddressSubscriptionRepository("company/business-address-subscriptions",
      "company/business-address-subscription",
      config.public.apiBaseUrl,
      getAuthToken),
    companyAmendmentAddresses: new CompanyAmendmentAddressRepository("company/amendment/addresses",
      "company/amendment/address",
      config.public.apiBaseUrl,
      getAuthToken),
    companyAmendmentBranches: new CompanyAmendmentBranchRepository("company/amendment/branches",
      "company/amendment/branch",
      config.public.apiBaseUrl,
      getAuthToken),
    companyAmendmentConstitutions: new CompanyAmendmentConstitutionRepository("company/amendment/constitutions",
      "company/amendment/constitution",
      config.public.apiBaseUrl,
      getAuthToken),
    companyAmendmentDescriptions: new CompanyAmendmentDescriptionRepository("company/amendment/descriptions",
      "company/amendment/description",
      config.public.apiBaseUrl,
      getAuthToken),
    companyAmendmentNames: new CompanyAmendmentNameRepository("company/names/changes",
      "company/names/change",
      config.public.apiBaseUrl,
      getAuthToken),
    companyAmendmentRegisteredAddresses: new CompanyAmendmentRegisteredAddressRepository("company/amendment/registered-addresses",
      "company/amendment/registered-address",
      config.public.apiBaseUrl,
      getAuthToken),
    companyAnnualReturnRequests: new CompanyAnnualReturnRequestRepository("company/annual-return/requests",
      "company/annual-return/request",
      config.public.apiBaseUrl,
      getAuthToken),
    companyAnnualReturns: new CompanyAnnualReturnRepository("company/annual-returns",
      "company/annual-return",
      config.public.apiBaseUrl,
      getAuthToken),
    companyAppointmentOfTaxAgents: new CompanyAppointmentOfTaxAgentRepository("company/appoint-tax-agents",
      "company/appoint-tax-agent",
      config.public.apiBaseUrl,
      getAuthToken),
    companyAssetPurchases: new CompanyAssetPurchaseRepository("company/asset-purchases",
      "company/asset-purchase",
      config.public.apiBaseUrl,
      getAuthToken),
    companyAssignedSecretaries: new CompanyAssignedSecretaryRepository(
      "company/assigned-secretaries",
      "company/assigned-secretary",
      config.public.apiBaseUrl,
      getAuthToken
    ),
    companyAuditCirculations: new CompanyAuditCirculationRepository("company/audit/circulations",
      "company/audit/circulation",
      config.public.apiBaseUrl,
      getAuthToken),
    companyAuditCycles: new CompanyAuditCycleRepository("company/audit/audit-cycles",
      "company/audit/audit-cycle",
      config.public.apiBaseUrl,
      getAuthToken),
    companyAuditExtensionOfTimes: new CompanyAuditExtensionOfTimeRepository("company/audit/extension-of-times",
      "company/audit/extension-of-time",
      config.public.apiBaseUrl,
      getAuthToken),
    companyAuditorAppointments: new CompanyAuditorAppointmentRepository("company/auditor/appointments",
      "company/auditor/appointment",
      config.public.apiBaseUrl,
      getAuthToken),
    companyAuditors: new CompanyAuditorRepository("company/appointed/auditors",
      "company/appointed/auditor",
      config.public.apiBaseUrl,
      getAuthToken),
    companyBankAccountClosures: new CompanyBankAccountClosureRepository("company/bank/account-closures",
      "company/bank/account-closure",
      config.public.apiBaseUrl,
      getAuthToken),
    companyBankAccountOpenings: new CompanyBankAccountOpeningRepository("company/bank/account/openings",
      "company/bank/account/opening",
      config.public.apiBaseUrl,
      getAuthToken),
    companyBanks: new CompanyBankRepository("company/banks",
      "company/bank",
      config.public.apiBaseUrl,
      getAuthToken),
    companyBODeclarations: new CompanyBODeclarationRepository("company/shareholder/bo-declarations",
      "company/shareholder/bo-declaration",
      config.public.apiBaseUrl,
      getAuthToken),
    companyBranches: new CompanyBranchRepository("company/branches",
      "company/branch",
      config.public.apiBaseUrl,
      getAuthToken),
    companyChangeBankSignatories: new CompanyChangeBankSignatoryRepository("company/bank/account/change-signatories",
      "company/bank/account/change-signatory",
      config.public.apiBaseUrl,
      getAuthToken),
    companyCommonSealRegisters: new CompanyCommonSealRegisterRepository("company/common-seals/registers",
      "company/common-seals/register",
      config.public.apiBaseUrl,
      getAuthToken),
    companyCommonSealReplacements: new CompanyCommonSealReplacementRepository("company/common-seals/replacements",
      "company/common-seals/replacement",
      config.public.apiBaseUrl,
      getAuthToken),
    companyCommonSeals: new CompanyCommonSealRepository("company/common-seals/adoptions",
      "company/common-seals/adoption",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutions: new CompanyConstitutionRepository("company/constitutions",
      "company/constitution",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingAllotmentAndPRNs: new CompanyConstitutionSettingAllotmentAndPRNRepository("company/constitution/setting/allotments",
      "company/constitution/setting/allotment",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingBusinessGeneralMeetings: new CompanyConstitutionSettingBusinessGeneralMeetingRepository("company/constitution/setting/general-meetings",
      "company/constitution/setting/general-meeting",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingCapitalisationOfProfits: new CompanyConstitutionSettingCapitalisationOfProfitRepository("company/constitution/setting/profits",
      "company/constitution/setting/profit",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingCasualVacanciesOfDirectors: new CompanyConstitutionSettingCasualVacanciesOfDirectorRepository("company/constitution/setting/casual-vacancies",
        "company/constitution/setting/casual-vacancy",
        config.public.apiBaseUrl,
        getAuthToken),
    companyConstitutionSettingCeoDuties: new CompanyConstitutionSettingCeoDutyRepository("company/constitution/setting/ceo-duties",
      "company/constitution/setting/ceo-duty",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingCeoRevocations: new CompanyConstitutionSettingCeoRevocationRepository("company/constitution/setting/ceo-revocations",
      "company/constitution/setting/ceo-revocation",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingCeos: new CompanyConstitutionSettingCeoRepository("company/constitution/setting/ceos",
      "company/constitution/setting/ceo",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingChairmans: new CompanyConstitutionSettingChairmanRepository("company/constitution/setting/chairmans",
      "company/constitution/setting/chairman",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingConveningMeetings: new CompanyConstitutionSettingConveningMeetingRepository("company/constitution/setting/convene-meetings",
      "company/constitution/setting/convene-meeting",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingDirectorMeetings: new CompanyConstitutionSettingDirectorMeetingRepository("company/constitution/setting/director-meetings",
      "company/constitution/setting/director-meeting",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingDirectorPowersAndDuties: new CompanyConstitutionSettingDirectorPowersAndDutyRepository("company/constitution/setting/director-powers",
      "company/constitution/setting/director-power",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingDividendRestrictions: new CompanyConstitutionSettingDividendRestrictionRepository("company/constitution/setting/restrictions",
      "company/constitution/setting/restriction",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingDividends: new CompanyConstitutionSettingDividendRepository("company/constitution/setting/dividends",
      "company/constitution/setting/dividend",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingElectronicParticipations: new CompanyConstitutionSettingElectronicParticipationRepository("company/constitution/setting/electronics",
      "company/constitution/setting/electronic",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingEvidenceOfTitles: new CompanyConstitutionSettingEvidenceOfTitleRepository("company/constitution/setting/title-evidences",
      "company/constitution/setting/title-evidence",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingFailToMeetQuorums: new CompanyConstitutionSettingFailToMeetQuorumRepository("company/constitution/setting/quorum-fails",
      "company/constitution/setting/quorum-fail",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingInstrumentOfTransfers: new CompanyConstitutionSettingInstrumentOfTransferRepository("company/constitution/setting/transfers",
      "company/constitution/setting/transfer",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingManagingDirectors: new CompanyConstitutionSettingManagingDirectorRepository("company/constitution/setting/managing-directors",
      "company/constitution/setting/managing-director",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingMethodToAppointDirectors: new CompanyConstitutionSettingMethodToAppointDirectorRepository("company/constitution/setting/appointment-methods",
      "company/constitution/setting/appointment-method",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingNoticeOfMeetings: new CompanyConstitutionSettingNoticeOfMeetingRepository("company/constitution/setting/meeting-notices",
      "company/constitution/setting/meeting-notice",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingProxyCorporateRepresentatives: new CompanyConstitutionSettingProxyCorporateRepresentativeRepository("company/constitution/setting/proxies",
        "company/constitution/setting/proxy",
        config.public.apiBaseUrl,
        getAuthToken),
    companyConstitutionSettingPurposeOfCompanies: new CompanyConstitutionSettingPurposeOfCompanyRepository("company/constitution/setting/purposes",
      "company/constitution/setting/purpose",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingQuorumForBoards: new CompanyConstitutionSettingQuorumForBoardRepository("company/constitution/setting/director-quorums",
      "company/constitution/setting/director-quorum",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingQuorumRequirements: new CompanyConstitutionSettingQuorumRequirementRepository("company/constitution/setting/quorum-requirements",
      "company/constitution/setting/quorum-requirement",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingReductionOfShares: new CompanyConstitutionSettingReductionOfSharesRepository("company/constitution/setting/reductions",
      "company/constitution/setting/reduction",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingRegisterTransfers: new CompanyConstitutionSettingRegisterTransferRepository("company/constitution/setting/registers",
      "company/constitution/setting/register",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingRemovalOfDirectors: new CompanyConstitutionSettingRemovalOfDirectorRepository("company/constitution/setting/director-removals",
      "company/constitution/setting/director-removal",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingRevocations: new CompanyConstitutionSettingRevocationRepository("company/constitution/setting/revocations",
      "company/constitution/setting/revocation",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettings: new CompanyConstitutionSettingRepository("company/constitution/settings",
      "company/constitution/setting",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingScopeDutiesAuthorities: new CompanyConstitutionSettingScopeDutiesAuthorityRepository("company/constitution/setting/duties-scopes",
      "company/constitution/setting/duties-scope",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingSealAuthorities: new CompanyConstitutionSettingSealAuthorityRepository("company/constitution/setting/seal-authorities",
      "company/constitution/setting/seal-authority",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingSealCustodies: new CompanyConstitutionSettingSealCustodyRepository("company/constitution/setting/seal-custodies",
      "company/constitution/setting/seal-custody",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingSealDispenseUses: new CompanyConstitutionSettingSealDispenseUseRepository("company/constitution/setting/seal-dispenses",
      "company/constitution/setting/seal-dispense",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingSealSigns: new CompanyConstitutionSettingSealSignRepository("company/constitution/setting/seal-signs",
      "company/constitution/setting/seal-sign",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingTransmissionOfSharesByLaws: new CompanyConstitutionSettingTransmissionOfSharesByLawRepository("company/constitution/setting/transmissions",
        "company/constitution/setting/transmission",
        config.public.apiBaseUrl,
        getAuthToken),
    companyConstitutionSettingTypesAndClassOfShares: new CompanyConstitutionSettingTypesAndClassOfShareRepository("company/constitution/setting/shares",
      "company/constitution/setting/share",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingVenueFormatMeetings: new CompanyConstitutionSettingVenueFormatMeetingRepository("company/constitution/setting/meeting-venues",
      "company/constitution/setting/meeting-venu",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingVotingAtBoards: new CompanyConstitutionSettingVotingAtBoardRepository("company/constitution/setting/board-votings",
      "company/constitution/setting/board-voting",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingVotingAtMeetings: new CompanyConstitutionSettingVotingAtMeetingRepository("company/constitution/setting/votings",
      "company/constitution/setting/voting",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingWindingUps: new CompanyConstitutionSettingWindingUpRepository("company/constitution/setting/winding-ups",
      "company/constitution/setting/winding-up",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingWrittenDcrs: new CompanyConstitutionSettingWrittenDcrRepository("company/constitution/setting/written-dcrs",
      "company/constitution/setting/written-dcr",
      config.public.apiBaseUrl,
      getAuthToken),
    companyConstitutionSettingWrittenResolutions: new CompanyConstitutionSettingWrittenResolutionRepository("company/constitution/setting/written-resolutions",
      "company/constitution/setting/written-resolution",
      config.public.apiBaseUrl,
      getAuthToken),
    companyContractEnters: new CompanyContractEnterRepository("company/contracts/enters",
      "company/contracts/enter",
      config.public.apiBaseUrl,
      getAuthToken),
    companyCustomResolutions: new CompanyCustomResolutionRepository("company/custom-resolutions",
      "company/custom-resolution",
      config.public.apiBaseUrl,
      getAuthToken),
    companyDelegationOfAuthorities: new CompanyDelegationOfAuthorityRepository("company/director/delegation-of-authorities",
      "company/director/delegation-of-authority",
      config.public.apiBaseUrl,
      getAuthToken),
    companyDirectorAppointments: new CompanyDirectorAppointmentRepository("company/director/appointments",
      "company/director/appointment",
      config.public.apiBaseUrl,
      getAuthToken),
    companyDirectorLoans: new CompanyDirectorLoanRepository("company/director/loans",
      "company/director/loan",
      config.public.apiBaseUrl,
      getAuthToken),
    companyDirectorManagerAppointments: new CompanyDirectorManagerAppointmentRepository("company/director/manager/appointments",
      "company/director/manager/appointment",
      config.public.apiBaseUrl,
      getAuthToken),
    companyDirectorPayments: new CompanyDirectorPaymentRepository("company/director/payments",
      "company/director/payment",
      config.public.apiBaseUrl,
      getAuthToken),
    companyDirectorRemovals: new CompanyDirectorRemovalRepository("company/director/removals",
      "company/director/removal",
      config.public.apiBaseUrl,
      getAuthToken),
    companyDirectorResignations: new CompanyDirectorResignationRepository("company/director/resignations",
      "company/director/resignation",
      config.public.apiBaseUrl,
      getAuthToken),
    companyDividendDeclarations: new CompanyDividendDeclarationRepository("company/dividends/declarations",
      "company/dividends/declaration",
      config.public.apiBaseUrl,
      getAuthToken),
    companyDocumentRequests: new CompanyDocumentRequestRepository("company/documents/requests",
      "company/documents/request",
      config.public.apiBaseUrl,
      getAuthToken),
    companyFinancialPeriods: new CompanyFinancialPeriodRepository("company/financial-periods",
      "company/financial-period",
      config.public.apiBaseUrl,
      getAuthToken),
    companyFinancialStatementAuthorisedPersons: new CompanyFinancialStatementAuthorisedPersonRepository("company/financial-statements/authorised-persons",
      "company/financial-statements/authorised-person",
      config.public.apiBaseUrl,
      getAuthToken),
    companyFinancialStatements: new CompanyFinancialStatementRepository("company/financial-statements/documents",
      "company/financial-statements/document",
      config.public.apiBaseUrl,
      getAuthToken),
    companyFinancialStatementSetups: new CompanyFinancialStatementSetupRepository("company/financial-statements/setups",
      "company/financial-statements/setup",
      config.public.apiBaseUrl,
      getAuthToken),
    companyFundSourceDeclarations: new CompanyFundSourceDeclarationRepository("company/funds-source-declarations",
      "company/funds-source-declaration",
      config.public.apiBaseUrl,
      getAuthToken),
    companyLoanApplications: new CompanyLoanApplicationRepository("company/loans",
      "company/loan",
      config.public.apiBaseUrl,
      getAuthToken),
    companyMailroomServices: new CompanyMailroomServiceRepository("company/mailroom-services",
      "company/mailroom-service",
      config.public.apiBaseUrl,
      getAuthToken),
    companyManagementAccounts: new CompanyManagementAccountRepository("company/management-accounts",
      "company/management-account",
      config.public.apiBaseUrl,
      getAuthToken),
    companyMaterials: new CompanyMaterialRepository("company/materials/",
      "company/materials/",
      config.public.apiBaseUrl,
      getAuthToken),
    companyMeetingAcknowledgements: new CompanyMeetingAcknowledgementRepository("company/meeting/acknowledgements",
      "company/meeting/acknowledgement",
      config.public.apiBaseUrl,
      getAuthToken),
    companyMeetings: new CompanyMeetingRepository("company/meetings",
      "company/meeting",
      config.public.apiBaseUrl,
      getAuthToken),
    companyNameFilters: new CompanyNameFilterRepository("company/name/filters",
      "company/name/filter",
      config.public.apiBaseUrl,
      getAuthToken),
    companyNameRegisters: new CompanyNameRegisterRepository("company/name/registers",
      "company/name/register",
      config.public.apiBaseUrl,
      getAuthToken),
    companyNameReservations: new CompanyNameReservationRepository("company/amendment/name/reservations",
      "company/amendment/name/reservation",
      config.public.apiBaseUrl,
      getAuthToken),
    companyNoConstitutionDeclarations: new CompanyNoConstitutionDeclarationRepository("company/no-constitution-declarations",
      "company/no-constitution-declaration",
      config.public.apiBaseUrl,
      getAuthToken),
    companyNotifyChangeOfNames: new CompanyNotifyChangeOfNameRepository("company/notifications/amendments/names",
      "company/notifications/amendments/name",
      config.public.apiBaseUrl,
      getAuthToken),
    companyOfficialSeals: new CompanyOfficialSealRepository("company/common-seals/officials",
      "company/common-seals/official",
      config.public.apiBaseUrl,
      getAuthToken),
    companyOutstandings: new CompanyOutstandingRepository("company/outstandings",
      "company/outstanding",
      config.public.apiBaseUrl,
      getAuthToken),
    companyPostShareTransfers: new CompanyPostShareTransferRepository("company/shareholder/transfer/section-106s",
      "company/shareholder/transfer/section-106",
      config.public.apiBaseUrl,
      getAuthToken),
    companyPreferenceShareRights: new CompanyPreferenceShareRightRepository("company/preference-share/rights",
      "company/preference-share/right",
      config.public.apiBaseUrl,
      getAuthToken),
    companyPreferenceShareTermChecklists: new CompanyPreferenceShareTermChecklistRepository("company/preference-share/term/checklists",
      "company/preference-share/term/checklist",
      config.public.apiBaseUrl,
      getAuthToken),
    companyPreferenceShareTermFinancials: new CompanyPreferenceShareTermFinancialRepository("company/preference-share/term/financials",
      "company/preference-share/term/financial",
      config.public.apiBaseUrl,
      getAuthToken),
    companyPreferenceShareTermGovernances: new CompanyPreferenceShareTermGovernanceRepository("company/preference-share/term/governances",
      "company/preference-share/term/governance",
      config.public.apiBaseUrl,
      getAuthToken),
    companyPreferenceShareTerms: new CompanyPreferenceShareTermRepository("company/preference-share/terms",
      "company/preference-share/term",
      config.public.apiBaseUrl,
      getAuthToken),
    companySecretaries: new CompanySecretaryRepository("master/secretaries",
      "master/secretary",
      config.public.apiBaseUrl,
      getAuthToken),
    companySection47s: new CompanySection47Repository("company/section-47s",
      "company/section-47",
      config.public.apiBaseUrl,
      getAuthToken),
    companySetFinancialYearEnds: new CompanySetFinancialYearEndRepository("company/set-financial-year-ends",
      "company/set-financial-year-end",
      config.public.apiBaseUrl,
      getAuthToken),
    companySettings: new CompanySettingRepository("company/settings",
      "company/setting",
      config.public.apiBaseUrl,
      getAuthToken),
    companyShareAuthorizations: new CompanyShareAuthorizationRepository("company/shares/authorizations",
      "company/shares/authorization",
      config.public.apiBaseUrl,
      getAuthToken),
    companyShareholderAllotments: new CompanyShareholderAllotmentRepository("company/shareholder/allotments",
      "company/shareholder/allotment",
      config.public.apiBaseUrl,
      getAuthToken),
    companyShareholderTransferNotices: new CompanyShareholderTransferNoticeRepository("company/shareholder/transfer/notices",
      "company/shareholder/transfer/notice",
      config.public.apiBaseUrl,
      getAuthToken),
    companyShareholderTransfers: new CompanyShareholderTransferRepository("company/shares/transfers",
      "company/shares/transfer",
      config.public.apiBaseUrl,
      getAuthToken),
    companyShareIssuances: new CompanyShareIssuanceRepository("company/shares/issuances",
      "company/shares/issuance",
      config.public.apiBaseUrl,
      getAuthToken),
    companyStrikingOffApplications: new CompanyStrikingOffApplicationRepository("company/striking-off/applications",
      "company/striking-off/application",
      config.public.apiBaseUrl,
      getAuthToken),
    companyStrikingOffChecklists: new CompanyStrikingOffChecklistRepository("company/striking-off/checklists",
      "company/striking-off/checklist",
      config.public.apiBaseUrl,
      getAuthToken),
    companyStrikingOffClearances: new CompanyStrikingOffClearanceRepository("company/striking-off/clearance-disclaimer-letters",
      "company/striking-off/clearance-disclaimer-letter",
      config.public.apiBaseUrl,
      getAuthToken),
    companyStrikingOffRegistrarLetters: new CompanyStrikingOffRegistrarLetterRepository("company/striking-off/registrar-letters",
      "company/striking-off/registrar-letter",
      config.public.apiBaseUrl,
      getAuthToken),
    companyStrikingOffRequirements: new CompanyStrikingOffRequirementRepository("company/strikingoffs",
      "company/strikingoff",
      config.public.apiBaseUrl,
      getAuthToken),
    companyStrikingOffResolutions: new CompanyStrikingOffResolutionRepository("company/striking-offs",
      "company/striking-off",
      config.public.apiBaseUrl,
      getAuthToken),
    companyStrikingOffWaivers: new CompanyStrikingOffWaiverRepository("company/striking-off/waivers",
      "company/striking-off/waiver",
      config.public.apiBaseUrl,
      getAuthToken),
    companySubscriptions: new CompanySubscriptionRepository("company/subscriptions",
      "company/subscription",
      config.public.apiBaseUrl,
      getAuthToken),
    companySwitchOuts: new CompanySwitchOutRepository("company/switch-outs",
      "company/switch-out",
      config.public.apiBaseUrl,
      getAuthToken),
    companyTermOfReferences: new CompanyTermOfReferenceRepository("company/terms-of-references",
      "company/terms-of-reference",
      config.public.apiBaseUrl,
      getAuthToken),
    countries: new CountryRepository("countries",
      "country",
      config.public.apiBaseUrl,
      getAuthToken),
    directorDeclarationConflictOfInterests: new DirectorDeclarationConflictOfInterestRepository("director/declarations/conflicts-of-interests",
      "director/declarations/conflicts-of-interest",
      config.public.apiBaseUrl,
      getAuthToken),
    directorInvitations: new DirectorInvitationRepository("invitation/directors",
      "invitation/director",
      config.public.apiBaseUrl,
      getAuthToken),
    directors: new DirectorRepository("directors",
      "director",
      config.public.apiBaseUrl,
      getAuthToken),
    documentHandovers: new DocumentHandoverRepository("documents/handovers",
      "documents/handover",
      config.public.apiBaseUrl,
      getAuthToken),
    documentTemplates: new DocumentTemplateRepository("resolution-templates",
      "resolution-template",
      config.public.apiBaseUrl,
      getAuthToken),
    files: new FileRepository("files",
      "file",
      config.public.apiBaseUrl,
      getAuthToken),
    forms: new FormRepository("forms",
      "form",
      config.public.apiBaseUrl,
      getAuthToken),
    formTypes: new FormTypeRepository("form/types",
      "form/type",
      config.public.apiBaseUrl,
      getAuthToken),
    geminiAi: new GeminiAiRepository("gemini",
      "gemini",
      config.public.apiBaseUrl,
      getAuthToken),
    geminiAiSessions: new GeminiAiSessionRepository("gemini/sessions",
      "gemini/session",
      config.public.apiBaseUrl,
      getAuthToken),
    holidayNotifications: new HolidayNotificationRepository("holiday/notifications",
      "holiday/notification",
      config.public.apiBaseUrl,
      getAuthToken),
    labels: new LabelRepository("labels",
      "label",
      config.public.apiBaseUrl,
      getAuthToken),
    lalamove: new LalamoveRepository("deliveries",
      "delivery",
      config.public.apiBaseUrl,
      getAuthToken),
    logs: new LogRepository("logs",
      "log",
      config.public.apiBaseUrl,
      getAuthToken),
    magicLinks: new MagicLinkRepository("auth/magiclinks",
      "auth/magiclink",
      config.public.apiBaseUrl,
      getAuthToken),
    merchandisePurchases: new MerchandisePurchaseRepository("purchases",
      "purchase",
      config.public.apiBaseUrl,
      getAuthToken,
      config.public.systemApiKey),
    merchandises: new MerchandiseRepository("merchandises",
      "merchandise",
      config.public.apiBaseUrl,
      getAuthToken,
      config.public.systemApiKey),
    msicCodeAssigns: new MsicCodeAssignRepository("msiccode/assigns",
      "msiccode/assign",
      config.public.apiBaseUrl,
      getAuthToken),
    msicCodes: new MsicCodeRepository("msiccodes",
      "msiccode",
      config.public.apiBaseUrl,
      getAuthToken),
    myData: new MyDataRepository("vendor/mydata",
      "vendor/mydata",
      config.public.apiBaseUrl,
      getAuthToken),
    myDataNameSearch: new MyDataNameSearchRepository("vendor/mydata/namesearch/",
      "vendor/mydata/namesearch",
      config.public.apiBaseUrl,
      getAuthToken),
    notifications: new NotificationRepository("notifications",
      "notification",
      config.public.apiBaseUrl,
      getAuthToken),
    orders: new OrderRepository("orders",
      "order",
      config.public.apiBaseUrl,
      getAuthToken),
    paymentCarts: new PaymentCartRepository("payment/carts",
      "payment/cart",
      config.public.apiBaseUrl,
      getAuthToken),
    paymentNotices: new PaymentNoticeRepository("notices/payments",
      "notices/payment",
      config.public.apiBaseUrl,
      getAuthToken),
    paymentOrders: new PaymentOrderRepository("payment/orders",
      "payment/order",
      config.public.apiBaseUrl,
      getAuthToken),
    postcodes: new PostcodeRepository("postcodes",
      "postcode",
      config.public.apiBaseUrl,
      getAuthToken),
    products: new ProductRepository("products",
      "product",
      config.public.apiBaseUrl,
      getAuthToken),
    progresses: new ProgressRepository("progresses",
      "progress",
      config.public.apiBaseUrl,
      getAuthToken),
    publics: new PublicRepository("public",
      "public",
      config.public.apiBaseUrl,
      getAuthToken),
    publicServiceAnnouncements: new PublicServiceAnnouncementRepository("notices/public-service-announcements",
      "notices/public-service-announcement",
      config.public.apiBaseUrl,
      getAuthToken),
    purchasedDocumentTemplates: new PurchasedDocumentTemplateRepository("company/purchased-document-templates",
      "company/purchased-document-template",
      config.public.apiBaseUrl,
      getAuthToken),
    purchasedItemTrackers: new PurchasedItemTrackerRepository("purchased-items",
      "purchased-item",
      config.public.apiBaseUrl,
      getAuthToken),
    searchCompliance: new SearchComplianceRepository("search/compliance",
      "search/compliance",
      config.public.apiBaseUrl,
      getAuthToken),
    servicePricings: new ServicePricingRepository("pricings",
      "pricing",
      config.public.apiBaseUrl,
      getAuthToken),
    servicesToPay: new ServiceToPayRepository("services/to-pay",
      "services/to-pay",
      config.public.apiBaseUrl,
      getAuthToken),
    shareholderInvitations: new ShareholderInvitationRepository("invitation/shareholders",
      "invitation/shareholder",
      config.public.apiBaseUrl,
      getAuthToken),
    shareholders: new ShareholderRepository("shareholders",
      "shareholder",
      config.public.apiBaseUrl,
      getAuthToken),
    signatures: new SignatureRepository("signatures",
      "signature",
      config.public.apiBaseUrl,
      getAuthToken),
    states: new StateRepository("states",
      "state",
      config.public.apiBaseUrl,
      getAuthToken),
    tags: new TagRepository("tags",
      "tag",
      config.public.apiBaseUrl,
      getAuthToken),
    toDos: new ToDoRepository("services",
      "service",
      config.public.apiBaseUrl,
      getAuthToken),
    transactions: new TransactionRepository("transactions",
      "transaction",
      config.public.apiBaseUrl,
      getAuthToken),
    userAccessRoles: new UserAccessRoleRepository("access/user-access-roles",
      "access/user-access-role",
      config.public.apiBaseUrl,
      getAuthToken),
    userAccessRules: new UserAccessRuleRepository("access/user-access-rules",
      "access/user-access-rule",
      config.public.apiBaseUrl,
      getAuthToken),
    userArchiveAccesses: new UserArchiveAccessRepository("archive-accesses",
      "archive-access",
      config.public.apiBaseUrl,
      getAuthToken),
    userInvitations: new UserInvitationRepository("access/user-invites",
      "access/user-invite",
      config.public.apiBaseUrl,
      getAuthToken),
    userPaymentTokens: new UserPaymentTokenRepository("user/tokens",
      "user/token",
      config.public.apiBaseUrl,
      getAuthToken),
    users: new UserRepository("users",
      "user",
      config.public.apiBaseUrl,
      getAuthToken),
    wiseAi: new WiseAiRepository("vendor/wiseai",
      "vendor/wiseai",
      config.public.apiBaseUrl,
      getAuthToken)
  }

  nuxtApp.provide("repositories", repositories)
})

declare module "#app" {
  interface NuxtApp {
    $repositories: {
      accessRoleRules: import("~/scripts/repositories/AccessRoleRuleRepository").AccessRoleRuleRepository
      accessRoles: import("~/scripts/repositories/AccessRoleRepository").AccessRoleRepository
      accessRules: import("~/scripts/repositories/AccessRuleRepository").AccessRuleRepository
      activityRegisters: import("~/scripts/repositories/ActivityRegisterRepository").ActivityRegisterRepository
      adminCalendarEvents: import("~/scripts/repositories/AdminCalendarEventRepository").AdminCalendarEventRepository
      adminEmails: import("~/scripts/repositories/AdminEmailRepository").AdminEmailRepository
      adminNotes: import("~/scripts/repositories/AdminNoteRepository").AdminNoteRepository
      adminPaymentReceiveds: import("~/scripts/repositories/AdminPaymentReceivedRepository").AdminPaymentReceivedRepository
      adminReminders: import("~/scripts/repositories/AdminReminderRepository").AdminReminderRepository
      adminSettings: import("~/scripts/repositories/AdminSettingRepository").AdminSettingRepository
      adminToDos: import("~/scripts/repositories/AdminToDoRepository").AdminToDoRepository
      analytics: import("~/scripts/repositories/AnalyticsRepository").AnalyticsRepository
      applicationIncorporates: import("~/scripts/repositories/ApplicationIncorporateRepository").ApplicationIncorporateRepository
      applicationNameReservations: import("~/scripts/repositories/ApplicationNameReservationRepository").ApplicationNameReservationRepository
      applicationSwitches: import("~/scripts/repositories/ApplicationSwitchRepository").ApplicationSwitchRepository
      appointedAuditors: import("~/scripts/repositories/AppointedAuditorRepository").AppointedAuditorRepository
      askSaira: import("~/scripts/repositories/AskSairaRepository").AskSairaRepository
      auditorInvitations: import("~/scripts/repositories/AuditorInvitationRepository").AuditorInvitationRepository
      auditorPartners: import("~/scripts/repositories/AuditorPartnerRepository").AuditorPartnerRepository
      auth: import("~/scripts/repositories/AuthRepository").AuthRepository
      banks: import("~/scripts/repositories/BankRepository").BankRepository
      billplzPaymentGateways: import("~/scripts/repositories/BillplzPaymentGatewayRepository").BillplzPaymentGatewayRepository
      cartItems: import("~/scripts/repositories/CartItemRepository").CartItemRepository
      carts: import("~/scripts/repositories/CartRepository").CartRepository
      cities: import("~/scripts/repositories/CityRepository").CityRepository
      companies: import("~/scripts/repositories/CompanyRepository").CompanyRepository
      companyAddressSubscriptions: import("~/scripts/repositories/CompanyAddressSubscriptionRepository").CompanyAddressSubscriptionRepository
      companyAmendmentAddresses: import("~/scripts/repositories/CompanyAmendmentAddressRepository").CompanyAmendmentAddressRepository
      companyAmendmentBranches: import("~/scripts/repositories/CompanyAmendmentBranchRepository").CompanyAmendmentBranchRepository
      companyAmendmentConstitutions: import("~/scripts/repositories/CompanyAmendmentConstitutionRepository").CompanyAmendmentConstitutionRepository
      companyAmendmentDescriptions: import("~/scripts/repositories/CompanyAmendmentDescriptionRepository").CompanyAmendmentDescriptionRepository
      companyAmendmentNames: import("~/scripts/repositories/CompanyAmendmentNameRepository").CompanyAmendmentNameRepository
      companyAmendmentRegisteredAddresses: import("~/scripts/repositories/CompanyAmendmentRegisteredAddressRepository").CompanyAmendmentRegisteredAddressRepository
      companyAnnualReturnRequests: import("~/scripts/repositories/CompanyAnnualReturnRequestRepository").CompanyAnnualReturnRequestRepository
      companyAnnualReturns: import("~/scripts/repositories/CompanyAnnualReturnRepository").CompanyAnnualReturnRepository
      companyAppointmentOfTaxAgents: import("~/scripts/repositories/CompanyAppointmentOfTaxAgentRepository").CompanyAppointmentOfTaxAgentRepository
      companyAssetPurchases: import("~/scripts/repositories/CompanyAssetPurchaseRepository").CompanyAssetPurchaseRepository
      companyAssignedSecretaries: import("~/scripts/repositories/CompanyAssignedSecretaryRepository").CompanyAssignedSecretaryRepository
      companyAuditCirculations: import("~/scripts/repositories/CompanyAuditCirculationRepository").CompanyAuditCirculationRepository
      companyAuditCycles: import("~/scripts/repositories/CompanyAuditCycleRepository").CompanyAuditCycleRepository
      companyAuditExtensionOfTimes: import("~/scripts/repositories/CompanyAuditExtensionOfTimeRepository").CompanyAuditExtensionOfTimeRepository
      companyAuditorAppointments: import("~/scripts/repositories/CompanyAuditorAppointmentRepository").CompanyAuditorAppointmentRepository
      companyAuditors: import("~/scripts/repositories/CompanyAuditorRepository").CompanyAuditorRepository
      companyBankAccountClosures: import("~/scripts/repositories/CompanyBankAccountClosureRepository").CompanyBankAccountClosureRepository
      companyBankAccountOpenings: import("~/scripts/repositories/CompanyBankAccountOpeningRepository").CompanyBankAccountOpeningRepository
      companyBanks: import("~/scripts/repositories/CompanyBankRepository").CompanyBankRepository
      companyBODeclarations: import("~/scripts/repositories/CompanyBODeclarationRepository").CompanyBODeclarationRepository
      companyBranches: import("~/scripts/repositories/CompanyBranchRepository").CompanyBranchRepository
      companyChangeBankSignatories: import("~/scripts/repositories/CompanyChangeBankSignatoryRepository").CompanyChangeBankSignatoryRepository
      companyCommonSealRegisters: import("~/scripts/repositories/CompanyCommonSealRegisterRepository").CompanyCommonSealRegisterRepository
      companyCommonSealReplacements: import("~/scripts/repositories/CompanyCommonSealReplacementRepository").CompanyCommonSealReplacementRepository
      companyCommonSeals: import("~/scripts/repositories/CompanyCommonSealRepository").CompanyCommonSealRepository
      companyConstitutions: import("~/scripts/repositories/CompanyConstitutionRepository").CompanyConstitutionRepository
      companyConstitutionSettingAllotmentAndPRNs: import("~/scripts/repositories/CompanyConstitutionSettingAllotmentAndPRNRepository").CompanyConstitutionSettingAllotmentAndPRNRepository
      companyConstitutionSettingBusinessGeneralMeetings: import("~/scripts/repositories/CompanyConstitutionSettingBusinessGeneralMeetingRepository").CompanyConstitutionSettingBusinessGeneralMeetingRepository
      companyConstitutionSettingCapitalisationOfProfits: import("~/scripts/repositories/CompanyConstitutionSettingCapitalisationOfProfitRepository").CompanyConstitutionSettingCapitalisationOfProfitRepository
      companyConstitutionSettingCasualVacanciesOfDirectors: import("~/scripts/repositories/CompanyConstitutionSettingCasualVacanciesOfDirectorRepository").CompanyConstitutionSettingCasualVacanciesOfDirectorRepository
      companyConstitutionSettingCeoDuties: import("~/scripts/repositories/CompanyConstitutionSettingCeoDutyRepository").CompanyConstitutionSettingCeoDutyRepository
      companyConstitutionSettingCeoRevocations: import("~/scripts/repositories/CompanyConstitutionSettingCeoRevocationRepository").CompanyConstitutionSettingCeoRevocationRepository
      companyConstitutionSettingCeos: import("~/scripts/repositories/CompanyConstitutionSettingCeoRepository").CompanyConstitutionSettingCeoRepository
      companyConstitutionSettingChairmans: import("~/scripts/repositories/CompanyConstitutionSettingChairmanRepository").CompanyConstitutionSettingChairmanRepository
      companyConstitutionSettingConveningMeetings: import("~/scripts/repositories/CompanyConstitutionSettingConveningMeetingRepository").CompanyConstitutionSettingConveningMeetingRepository
      companyConstitutionSettingDirectorMeetings: import("~/scripts/repositories/CompanyConstitutionSettingDirectorMeetingRepository").CompanyConstitutionSettingDirectorMeetingRepository
      companyConstitutionSettingDirectorPowersAndDuties: import("~/scripts/repositories/CompanyConstitutionSettingDirectorPowersAndDutyRepository").CompanyConstitutionSettingDirectorPowersAndDutyRepository
      companyConstitutionSettingDividendRestrictions: import("~/scripts/repositories/CompanyConstitutionSettingDividendRestrictionRepository").CompanyConstitutionSettingDividendRestrictionRepository
      companyConstitutionSettingDividends: import("~/scripts/repositories/CompanyConstitutionSettingDividendRepository").CompanyConstitutionSettingDividendRepository
      companyConstitutionSettingElectronicParticipations: import("~/scripts/repositories/CompanyConstitutionSettingElectronicParticipationRepository").CompanyConstitutionSettingElectronicParticipationRepository
      companyConstitutionSettingEvidenceOfTitles: import("~/scripts/repositories/CompanyConstitutionSettingEvidenceOfTitleRepository").CompanyConstitutionSettingEvidenceOfTitleRepository
      companyConstitutionSettingFailToMeetQuorums: import("~/scripts/repositories/CompanyConstitutionSettingFailToMeetQuorumRepository").CompanyConstitutionSettingFailToMeetQuorumRepository
      companyConstitutionSettingInstrumentOfTransfers: import("~/scripts/repositories/CompanyConstitutionSettingInstrumentOfTransferRepository").CompanyConstitutionSettingInstrumentOfTransferRepository
      companyConstitutionSettingManagingDirectors: import("~/scripts/repositories/CompanyConstitutionSettingManagingDirectorRepository").CompanyConstitutionSettingManagingDirectorRepository
      companyConstitutionSettingMethodToAppointDirectors: import("~/scripts/repositories/CompanyConstitutionSettingMethodToAppointDirectorRepository").CompanyConstitutionSettingMethodToAppointDirectorRepository
      companyConstitutionSettingNoticeOfMeetings: import("~/scripts/repositories/CompanyConstitutionSettingNoticeOfMeetingRepository").CompanyConstitutionSettingNoticeOfMeetingRepository
      companyConstitutionSettingProxyCorporateRepresentatives: import("~/scripts/repositories/CompanyConstitutionSettingProxyCorporateRepresentativeRepository").CompanyConstitutionSettingProxyCorporateRepresentativeRepository
      companyConstitutionSettingPurposeOfCompanies: import("~/scripts/repositories/CompanyConstitutionSettingPurposeOfCompanyRepository").CompanyConstitutionSettingPurposeOfCompanyRepository
      companyConstitutionSettingQuorumForBoards: import("~/scripts/repositories/CompanyConstitutionSettingQuorumForBoardRepository").CompanyConstitutionSettingQuorumForBoardRepository
      companyConstitutionSettingQuorumRequirements: import("~/scripts/repositories/CompanyConstitutionSettingQuorumRequirementRepository").CompanyConstitutionSettingQuorumRequirementRepository
      companyConstitutionSettingReductionOfShares: import("~/scripts/repositories/CompanyConstitutionSettingReductionOfSharesRepository").CompanyConstitutionSettingReductionOfSharesRepository
      companyConstitutionSettingRegisterTransfers: import("~/scripts/repositories/CompanyConstitutionSettingRegisterTransferRepository").CompanyConstitutionSettingRegisterTransferRepository
      companyConstitutionSettingRemovalOfDirectors: import("~/scripts/repositories/CompanyConstitutionSettingRemovalOfDirectorRepository").CompanyConstitutionSettingRemovalOfDirectorRepository
      companyConstitutionSettingRevocations: import("~/scripts/repositories/CompanyConstitutionSettingRevocationRepository").CompanyConstitutionSettingRevocationRepository
      companyConstitutionSettings: import("~/scripts/repositories/CompanyConstitutionSettingRepository").CompanyConstitutionSettingRepository
      companyConstitutionSettingScopeDutiesAuthorities: import("~/scripts/repositories/CompanyConstitutionSettingScopeDutiesAuthorityRepository").CompanyConstitutionSettingScopeDutiesAuthorityRepository
      companyConstitutionSettingSealAuthorities: import("~/scripts/repositories/CompanyConstitutionSettingSealAuthorityRepository").CompanyConstitutionSettingSealAuthorityRepository
      companyConstitutionSettingSealCustodies: import("~/scripts/repositories/CompanyConstitutionSettingSealCustodyRepository").CompanyConstitutionSettingSealCustodyRepository
      companyConstitutionSettingSealDispenseUses: import("~/scripts/repositories/CompanyConstitutionSettingSealDispenseUseRepository").CompanyConstitutionSettingSealDispenseUseRepository
      companyConstitutionSettingSealSigns: import("~/scripts/repositories/CompanyConstitutionSettingSealSignRepository").CompanyConstitutionSettingSealSignRepository
      companyConstitutionSettingTransmissionOfSharesByLaws: import("~/scripts/repositories/CompanyConstitutionSettingTransmissionOfSharesByLawRepository").CompanyConstitutionSettingTransmissionOfSharesByLawRepository
      companyConstitutionSettingTypesAndClassOfShares: import("~/scripts/repositories/CompanyConstitutionSettingTypesAndClassOfShareRepository").CompanyConstitutionSettingTypesAndClassOfShareRepository
      companyConstitutionSettingVenueFormatMeetings: import("~/scripts/repositories/CompanyConstitutionSettingVenueFormatMeetingRepository").CompanyConstitutionSettingVenueFormatMeetingRepository
      companyConstitutionSettingVotingAtBoards: import("~/scripts/repositories/CompanyConstitutionSettingVotingAtBoardRepository").CompanyConstitutionSettingVotingAtBoardRepository
      companyConstitutionSettingVotingAtMeetings: import("~/scripts/repositories/CompanyConstitutionSettingVotingAtMeetingRepository").CompanyConstitutionSettingVotingAtMeetingRepository
      companyConstitutionSettingWindingUps: import("~/scripts/repositories/CompanyConstitutionSettingWindingUpRepository").CompanyConstitutionSettingWindingUpRepository
      companyConstitutionSettingWrittenDcrs: import("~/scripts/repositories/CompanyConstitutionSettingWrittenDcrRepository").CompanyConstitutionSettingWrittenDcrRepository
      companyConstitutionSettingWrittenResolutions: import("~/scripts/repositories/CompanyConstitutionSettingWrittenResolutionRepository").CompanyConstitutionSettingWrittenResolutionRepository
      companyContractEnters: import("~/scripts/repositories/CompanyContractEnterRepository").CompanyContractEnterRepository
      companyCustomResolutions: import("~/scripts/repositories/CompanyCustomResolutionRepository").CompanyCustomResolutionRepository
      companyDelegationOfAuthorities: import("~/scripts/repositories/CompanyDelegationOfAuthorityRepository").CompanyDelegationOfAuthorityRepository
      companyDirectorAppointments: import("~/scripts/repositories/CompanyDirectorAppointmentRepository").CompanyDirectorAppointmentRepository
      companyDirectorLoans: import("~/scripts/repositories/CompanyDirectorLoanRepository").CompanyDirectorLoanRepository
      companyDirectorManagerAppointments: import("~/scripts/repositories/CompanyDirectorManagerAppointmentRepository").CompanyDirectorManagerAppointmentRepository
      companyDirectorPayments: import("~/scripts/repositories/CompanyDirectorPaymentRepository").CompanyDirectorPaymentRepository
      companyDirectorRemovals: import("~/scripts/repositories/CompanyDirectorRemovalRepository").CompanyDirectorRemovalRepository
      companyDirectorResignations: import("~/scripts/repositories/CompanyDirectorResignationRepository").CompanyDirectorResignationRepository
      companyDividendDeclarations: import("~/scripts/repositories/CompanyDividendDeclarationRepository").CompanyDividendDeclarationRepository
      companyDocumentRequests: import("~/scripts/repositories/CompanyDocumentRequestRepository").CompanyDocumentRequestRepository
      companyFinancialPeriods: import("~/scripts/repositories/CompanyFinancialPeriodRepository").CompanyFinancialPeriodRepository
      companyFinancialStatementAuthorisedPersons: import("~/scripts/repositories/CompanyFinancialStatementAuthorisedPersonRepository").CompanyFinancialStatementAuthorisedPersonRepository
      companyFinancialStatements: import("~/scripts/repositories/CompanyFinancialStatementRepository").CompanyFinancialStatementRepository
      companyFinancialStatementSetups: import("~/scripts/repositories/CompanyFinancialStatementSetupRepository").CompanyFinancialStatementSetupRepository
      companyFundSourceDeclarations: import("~/scripts/repositories/CompanyFundSourceDeclarationRepository").CompanyFundSourceDeclarationRepository
      companyLoanApplications: import("~/scripts/repositories/CompanyLoanApplicationRepository").CompanyLoanApplicationRepository
      companyMailroomServices: import("~/scripts/repositories/CompanyMailroomServiceRepository").CompanyMailroomServiceRepository
      companyManagementAccounts: import("~/scripts/repositories/CompanyManagementAccountRepository").CompanyManagementAccountRepository
      companyMaterials: import("~/scripts/repositories/CompanyMaterialRepository").CompanyMaterialRepository
      companyMeetingAcknowledgements: import("~/scripts/repositories/CompanyMeetingAcknowledgementRepository").CompanyMeetingAcknowledgementRepository
      companyMeetings: import("~/scripts/repositories/CompanyMeetingRepository").CompanyMeetingRepository
      companyNameFilters: import("~/scripts/repositories/CompanyNameFilterRepository").CompanyNameFilterRepository
      companyNameRegisters: import("~/scripts/repositories/CompanyNameRegisterRepository").CompanyNameRegisterRepository
      companyNameReservations: import("~/scripts/repositories/CompanyNameReservationRepository").CompanyNameReservationRepository
      companyNoConstitutionDeclarations: import("~/scripts/repositories/CompanyNoConstitutionDeclarationRepository").CompanyNoConstitutionDeclarationRepository
      companyNotifyChangeOfNames: import("~/scripts/repositories/CompanyNotifyChangeOfNameRepository").CompanyNotifyChangeOfNameRepository
      companyOfficialSeals: import("~/scripts/repositories/CompanyOfficialSealRepository").CompanyOfficialSealRepository
      companyOutstandings: import("~/scripts/repositories/CompanyOutstandingRepository").CompanyOutstandingRepository
      companyPostShareTransfers: import("~/scripts/repositories/CompanyPostShareTransferRepository").CompanyPostShareTransferRepository
      companyPreferenceShareRights: import("~/scripts/repositories/CompanyPreferenceShareRightRepository").CompanyPreferenceShareRightRepository
      companyPreferenceShareTermChecklists: import("~/scripts/repositories/CompanyPreferenceShareTermChecklistRepository").CompanyPreferenceShareTermChecklistRepository
      companyPreferenceShareTermFinancials: import("~/scripts/repositories/CompanyPreferenceShareTermFinancialRepository").CompanyPreferenceShareTermFinancialRepository
      companyPreferenceShareTermGovernances: import("~/scripts/repositories/CompanyPreferenceShareTermGovernanceRepository").CompanyPreferenceShareTermGovernanceRepository
      companyPreferenceShareTerms: import("~/scripts/repositories/CompanyPreferenceShareTermRepository").CompanyPreferenceShareTermRepository
      companySecretaries: import("~/scripts/repositories/CompanySecretaryRepository").CompanySecretaryRepository
      companySection47s: import("~/scripts/repositories/CompanySection47Repository").CompanySection47Repository
      companySetFinancialYearEnds: import("~/scripts/repositories/CompanySetFinancialYearEndRepository").CompanySetFinancialYearEndRepository
      companySettings: import("~/scripts/repositories/CompanySettingRepository").CompanySettingRepository
      companyShareAuthorizations: import("~/scripts/repositories/CompanyShareAuthorizationRepository").CompanyShareAuthorizationRepository
      companyShareholderAllotments: import("~/scripts/repositories/CompanyShareholderAllotmentRepository").CompanyShareholderAllotmentRepository
      companyShareholderTransferNotices: import("~/scripts/repositories/CompanyShareholderTransferNoticeRepository").CompanyShareholderTransferNoticeRepository
      companyShareholderTransfers: import("~/scripts/repositories/CompanyShareholderTransferRepository").CompanyShareholderTransferRepository
      companyShareIssuances: import("~/scripts/repositories/CompanyShareIssuanceRepository").CompanyShareIssuanceRepository
      companyStrikingOffApplications: import("~/scripts/repositories/CompanyStrikingOffApplicationRepository").CompanyStrikingOffApplicationRepository
      companyStrikingOffChecklists: import("~/scripts/repositories/CompanyStrikingOffChecklistRepository").CompanyStrikingOffChecklistRepository
      companyStrikingOffClearances: import("~/scripts/repositories/CompanyStrikingOffClearanceRepository").CompanyStrikingOffClearanceRepository
      companyStrikingOffRegistrarLetters: import("~/scripts/repositories/CompanyStrikingOffRegistrarLetterRepository").CompanyStrikingOffRegistrarLetterRepository
      companyStrikingOffRequirements: import("~/scripts/repositories/CompanyStrikingOffRequirementRepository").CompanyStrikingOffRequirementRepository
      companyStrikingOffResolutions: import("~/scripts/repositories/CompanyStrikingOffResolutionRepository").CompanyStrikingOffResolutionRepository
      companyStrikingOffWaivers: import("~/scripts/repositories/CompanyStrikingOffWaiverRepository").CompanyStrikingOffWaiverRepository
      companySubscriptions: import("~/scripts/repositories/CompanySubscriptionRepository").CompanySubscriptionRepository
      companySwitchOuts: import("~/scripts/repositories/CompanySwitchOutRepository").CompanySwitchOutRepository
      companyTermOfReferences: import("~/scripts/repositories/CompanyTermOfReferenceRepository").CompanyTermOfReferenceRepository
      countries: import("~/scripts/repositories/CountryRepository").CountryRepository
      directorDeclarationConflictOfInterests: import("~/scripts/repositories/DirectorDeclarationConflictOfInterestRepository").DirectorDeclarationConflictOfInterestRepository
      directorInvitations: import("~/scripts/repositories/DirectorInvitationRepository").DirectorInvitationRepository
      directors: import("~/scripts/repositories/DirectorRepository").DirectorRepository
      documentHandovers: import("~/scripts/repositories/DocumentHandoverRepository").DocumentHandoverRepository
      documentTemplates: import("~/scripts/repositories/DocumentTemplateRepository").DocumentTemplateRepository
      files: import("~/scripts/repositories/FileRepository").FileRepository
      forms: import("~/scripts/repositories/FormRepository").FormRepository
      formTypes: import("~/scripts/repositories/FormTypeRepository").FormTypeRepository
      geminiAi: import("~/scripts/repositories/GeminiAiRepository").GeminiAiRepository
      geminiAiSessions: import("~/scripts/repositories/GeminiAiSessionRepository").GeminiAiSessionRepository
      holidayNotifications: import("~/scripts/repositories/HolidayNotificationRepository").HolidayNotificationRepository
      labels: import("~/scripts/repositories/LabelRepository").LabelRepository
      lalamove: import("~/scripts/repositories/LalamoveRepository").LalamoveRepository
      logs: import("~/scripts/repositories/LogRepository").LogRepository
      magicLinks: import("~/scripts/repositories/MagicLinkRepository").MagicLinkRepository
      merchandisePurchases: import("~/scripts/repositories/MerchandisePurchaseRepository").MerchandisePurchaseRepository
      merchandises: import("~/scripts/repositories/MerchandiseRepository").MerchandiseRepository
      msicCodeAssigns: import("~/scripts/repositories/MsicCodeAssignRepository").MsicCodeAssignRepository
      msicCodes: import("~/scripts/repositories/MsicCodeRepository").MsicCodeRepository
      myData: import("~/scripts/repositories/MyDataRepository").MyDataRepository
      myDataNameSearch: import("~/scripts/repositories/MyDataNameSearchRepository").MyDataNameSearchRepository
      notifications: import("~/scripts/repositories/NotificationRepository").NotificationRepository
      orders: import("~/scripts/repositories/OrderRepository").OrderRepository
      paymentCarts: import("~/scripts/repositories/PaymentCartRepository").PaymentCartRepository
      paymentNotices: import("~/scripts/repositories/PaymentNoticeRepository").PaymentNoticeRepository
      paymentOrders: import("~/scripts/repositories/PaymentOrderRepository").PaymentOrderRepository
      postcodes: import("~/scripts/repositories/PostcodeRepository").PostcodeRepository
      products: import("~/scripts/repositories/ProductRepository").ProductRepository
      progresses: import("~/scripts/repositories/ProgressRepository").ProgressRepository
      publics: import("~/scripts/repositories/PublicRepository").PublicRepository
      publicServiceAnnouncements: import("~/scripts/repositories/PublicServiceAnnouncementRepository").PublicServiceAnnouncementRepository
      purchasedDocumentTemplates: import("~/scripts/repositories/PurchasedDocumentTemplateRepository").PurchasedDocumentTemplateRepository
      purchasedItemTrackers: import("~/scripts/repositories/PurchasedItemTrackerRepository").PurchasedItemTrackerRepository
      searchCompliance: import("~/scripts/repositories/SearchComplianceRepository").SearchComplianceRepository
      servicePricings: import("~/scripts/repositories/ServicePricingRepository").ServicePricingRepository
      servicesToPay: import("~/scripts/repositories/ServiceToPayRepository").ServiceToPayRepository
      shareholderInvitations: import("~/scripts/repositories/ShareholderInvitationRepository").ShareholderInvitationRepository
      shareholders: import("~/scripts/repositories/ShareholderRepository").ShareholderRepository
      signatures: import("~/scripts/repositories/SignatureRepository").SignatureRepository
      states: import("~/scripts/repositories/StateRepository").StateRepository
      tags: import("~/scripts/repositories/TagRepository").TagRepository
      toDos: import("~/scripts/repositories/ToDoRepository").ToDoRepository
      transactions: import("~/scripts/repositories/TransactionRepository").TransactionRepository
      userAccessRoles: import("~/scripts/repositories/UserAccessRoleRepository").UserAccessRoleRepository
      userAccessRules: import("~/scripts/repositories/UserAccessRuleRepository").UserAccessRuleRepository
      userArchiveAccesses: import("~/scripts/repositories/UserArchiveAccessRepository").UserArchiveAccessRepository
      userInvitations: import("~/scripts/repositories/UserInvitationRepository").UserInvitationRepository
      userPaymentTokens: import("~/scripts/repositories/UserPaymentTokenRepository").UserPaymentTokenRepository
      users: import("~/scripts/repositories/UserRepository").UserRepository
      wiseAi: import("~/scripts/repositories/WiseAiRepository").WiseAiRepository
    }
  }
}

declare module "pinia" {
  export interface PiniaCustomProperties {
    $repositories: {
      accessRoleRules: import("~/scripts/repositories/AccessRoleRuleRepository").AccessRoleRuleRepository
      accessRoles: import("~/scripts/repositories/AccessRoleRepository").AccessRoleRepository
      accessRules: import("~/scripts/repositories/AccessRuleRepository").AccessRuleRepository
      activityRegisters: import("~/scripts/repositories/ActivityRegisterRepository").ActivityRegisterRepository
      adminCalendarEvents: import("~/scripts/repositories/AdminCalendarEventRepository").AdminCalendarEventRepository
      adminEmails: import("~/scripts/repositories/AdminEmailRepository").AdminEmailRepository
      adminNotes: import("~/scripts/repositories/AdminNoteRepository").AdminNoteRepository
      adminPaymentReceiveds: import("~/scripts/repositories/AdminPaymentReceivedRepository").AdminPaymentReceivedRepository
      adminReminders: import("~/scripts/repositories/AdminReminderRepository").AdminReminderRepository
      adminSettings: import("~/scripts/repositories/AdminSettingRepository").AdminSettingRepository
      adminToDos: import("~/scripts/repositories/AdminToDoRepository").AdminToDoRepository
      analytics: import("~/scripts/repositories/AnalyticsRepository").AnalyticsRepository
      applicationIncorporates: import("~/scripts/repositories/ApplicationIncorporateRepository").ApplicationIncorporateRepository
      applicationNameReservations: import("~/scripts/repositories/ApplicationNameReservationRepository").ApplicationNameReservationRepository
      applicationSwitches: import("~/scripts/repositories/ApplicationSwitchRepository").ApplicationSwitchRepository
      appointedAuditors: import("~/scripts/repositories/AppointedAuditorRepository").AppointedAuditorRepository
      askSaira: import("~/scripts/repositories/AskSairaRepository").AskSairaRepository
      auditorInvitations: import("~/scripts/repositories/AuditorInvitationRepository").AuditorInvitationRepository
      auditorPartners: import("~/scripts/repositories/AuditorPartnerRepository").AuditorPartnerRepository
      auth: import("~/scripts/repositories/AuthRepository").AuthRepository
      banks: import("~/scripts/repositories/BankRepository").BankRepository
      billplzPaymentGateways: import("~/scripts/repositories/BillplzPaymentGatewayRepository").BillplzPaymentGatewayRepository
      cartItems: import("~/scripts/repositories/CartItemRepository").CartItemRepository
      carts: import("~/scripts/repositories/CartRepository").CartRepository
      cities: import("~/scripts/repositories/CityRepository").CityRepository
      companies: import("~/scripts/repositories/CompanyRepository").CompanyRepository
      companyAddressSubscriptions: import("~/scripts/repositories/CompanyAddressSubscriptionRepository").CompanyAddressSubscriptionRepository
      companyAmendmentAddresses: import("~/scripts/repositories/CompanyAmendmentAddressRepository").CompanyAmendmentAddressRepository
      companyAmendmentBranches: import("~/scripts/repositories/CompanyAmendmentBranchRepository").CompanyAmendmentBranchRepository
      companyAmendmentConstitutions: import("~/scripts/repositories/CompanyAmendmentConstitutionRepository").CompanyAmendmentConstitutionRepository
      companyAmendmentDescriptions: import("~/scripts/repositories/CompanyAmendmentDescriptionRepository").CompanyAmendmentDescriptionRepository
      companyAmendmentNames: import("~/scripts/repositories/CompanyAmendmentNameRepository").CompanyAmendmentNameRepository
      companyAmendmentRegisteredAddresses: import("~/scripts/repositories/CompanyAmendmentRegisteredAddressRepository").CompanyAmendmentRegisteredAddressRepository
      companyAnnualReturnRequests: import("~/scripts/repositories/CompanyAnnualReturnRequestRepository").CompanyAnnualReturnRequestRepository
      companyAnnualReturns: import("~/scripts/repositories/CompanyAnnualReturnRepository").CompanyAnnualReturnRepository
      companyAppointmentOfTaxAgents: import("~/scripts/repositories/CompanyAppointmentOfTaxAgentRepository").CompanyAppointmentOfTaxAgentRepository
      companyAssetPurchases: import("~/scripts/repositories/CompanyAssetPurchaseRepository").CompanyAssetPurchaseRepository
      companyAssignedSecretaries: import("~/scripts/repositories/CompanyAssignedSecretaryRepository").CompanyAssignedSecretaryRepository
      companyAuditCirculations: import("~/scripts/repositories/CompanyAuditCirculationRepository").CompanyAuditCirculationRepository
      companyAuditCycles: import("~/scripts/repositories/CompanyAuditCycleRepository").CompanyAuditCycleRepository
      companyAuditExtensionOfTimes: import("~/scripts/repositories/CompanyAuditExtensionOfTimeRepository").CompanyAuditExtensionOfTimeRepository
      companyAuditorAppointments: import("~/scripts/repositories/CompanyAuditorAppointmentRepository").CompanyAuditorAppointmentRepository
      companyAuditors: import("~/scripts/repositories/CompanyAuditorRepository").CompanyAuditorRepository
      companyBankAccountClosures: import("~/scripts/repositories/CompanyBankAccountClosureRepository").CompanyBankAccountClosureRepository
      companyBankAccountOpenings: import("~/scripts/repositories/CompanyBankAccountOpeningRepository").CompanyBankAccountOpeningRepository
      companyBanks: import("~/scripts/repositories/CompanyBankRepository").CompanyBankRepository
      companyBODeclarations: import("~/scripts/repositories/CompanyBODeclarationRepository").CompanyBODeclarationRepository
      companyBranches: import("~/scripts/repositories/CompanyBranchRepository").CompanyBranchRepository
      companyChangeBankSignatories: import("~/scripts/repositories/CompanyChangeBankSignatoryRepository").CompanyChangeBankSignatoryRepository
      companyCommonSealRegisters: import("~/scripts/repositories/CompanyCommonSealRegisterRepository").CompanyCommonSealRegisterRepository
      companyCommonSealReplacements: import("~/scripts/repositories/CompanyCommonSealReplacementRepository").CompanyCommonSealReplacementRepository
      companyCommonSeals: import("~/scripts/repositories/CompanyCommonSealRepository").CompanyCommonSealRepository
      companyConstitutions: import("~/scripts/repositories/CompanyConstitutionRepository").CompanyConstitutionRepository
      companyConstitutionSettingAllotmentAndPRNs: import("~/scripts/repositories/CompanyConstitutionSettingAllotmentAndPRNRepository").CompanyConstitutionSettingAllotmentAndPRNRepository
      companyConstitutionSettingBusinessGeneralMeetings: import("~/scripts/repositories/CompanyConstitutionSettingBusinessGeneralMeetingRepository").CompanyConstitutionSettingBusinessGeneralMeetingRepository
      companyConstitutionSettingCapitalisationOfProfits: import("~/scripts/repositories/CompanyConstitutionSettingCapitalisationOfProfitRepository").CompanyConstitutionSettingCapitalisationOfProfitRepository
      companyConstitutionSettingCasualVacanciesOfDirectors: import("~/scripts/repositories/CompanyConstitutionSettingCasualVacanciesOfDirectorRepository").CompanyConstitutionSettingCasualVacanciesOfDirectorRepository
      companyConstitutionSettingCeoDuties: import("~/scripts/repositories/CompanyConstitutionSettingCeoDutyRepository").CompanyConstitutionSettingCeoDutyRepository
      companyConstitutionSettingCeoRevocations: import("~/scripts/repositories/CompanyConstitutionSettingCeoRevocationRepository").CompanyConstitutionSettingCeoRevocationRepository
      companyConstitutionSettingCeos: import("~/scripts/repositories/CompanyConstitutionSettingCeoRepository").CompanyConstitutionSettingCeoRepository
      companyConstitutionSettingChairmans: import("~/scripts/repositories/CompanyConstitutionSettingChairmanRepository").CompanyConstitutionSettingChairmanRepository
      companyConstitutionSettingConveningMeetings: import("~/scripts/repositories/CompanyConstitutionSettingConveningMeetingRepository").CompanyConstitutionSettingConveningMeetingRepository
      companyConstitutionSettingDirectorMeetings: import("~/scripts/repositories/CompanyConstitutionSettingDirectorMeetingRepository").CompanyConstitutionSettingDirectorMeetingRepository
      companyConstitutionSettingDirectorPowersAndDuties: import("~/scripts/repositories/CompanyConstitutionSettingDirectorPowersAndDutyRepository").CompanyConstitutionSettingDirectorPowersAndDutyRepository
      companyConstitutionSettingDividendRestrictions: import("~/scripts/repositories/CompanyConstitutionSettingDividendRestrictionRepository").CompanyConstitutionSettingDividendRestrictionRepository
      companyConstitutionSettingDividends: import("~/scripts/repositories/CompanyConstitutionSettingDividendRepository").CompanyConstitutionSettingDividendRepository
      companyConstitutionSettingElectronicParticipations: import("~/scripts/repositories/CompanyConstitutionSettingElectronicParticipationRepository").CompanyConstitutionSettingElectronicParticipationRepository
      companyConstitutionSettingEvidenceOfTitles: import("~/scripts/repositories/CompanyConstitutionSettingEvidenceOfTitleRepository").CompanyConstitutionSettingEvidenceOfTitleRepository
      companyConstitutionSettingFailToMeetQuorums: import("~/scripts/repositories/CompanyConstitutionSettingFailToMeetQuorumRepository").CompanyConstitutionSettingFailToMeetQuorumRepository
      companyConstitutionSettingInstrumentOfTransfers: import("~/scripts/repositories/CompanyConstitutionSettingInstrumentOfTransferRepository").CompanyConstitutionSettingInstrumentOfTransferRepository
      companyConstitutionSettingManagingDirectors: import("~/scripts/repositories/CompanyConstitutionSettingManagingDirectorRepository").CompanyConstitutionSettingManagingDirectorRepository
      companyConstitutionSettingMethodToAppointDirectors: import("~/scripts/repositories/CompanyConstitutionSettingMethodToAppointDirectorRepository").CompanyConstitutionSettingMethodToAppointDirectorRepository
      companyConstitutionSettingNoticeOfMeetings: import("~/scripts/repositories/CompanyConstitutionSettingNoticeOfMeetingRepository").CompanyConstitutionSettingNoticeOfMeetingRepository
      companyConstitutionSettingProxyCorporateRepresentatives: import("~/scripts/repositories/CompanyConstitutionSettingProxyCorporateRepresentativeRepository").CompanyConstitutionSettingProxyCorporateRepresentativeRepository
      companyConstitutionSettingPurposeOfCompanies: import("~/scripts/repositories/CompanyConstitutionSettingPurposeOfCompanyRepository").CompanyConstitutionSettingPurposeOfCompanyRepository
      companyConstitutionSettingQuorumForBoards: import("~/scripts/repositories/CompanyConstitutionSettingQuorumForBoardRepository").CompanyConstitutionSettingQuorumForBoardRepository
      companyConstitutionSettingQuorumRequirements: import("~/scripts/repositories/CompanyConstitutionSettingQuorumRequirementRepository").CompanyConstitutionSettingQuorumRequirementRepository
      companyConstitutionSettingReductionOfShares: import("~/scripts/repositories/CompanyConstitutionSettingReductionOfSharesRepository").CompanyConstitutionSettingReductionOfSharesRepository
      companyConstitutionSettingRegisterTransfers: import("~/scripts/repositories/CompanyConstitutionSettingRegisterTransferRepository").CompanyConstitutionSettingRegisterTransferRepository
      companyConstitutionSettingRemovalOfDirectors: import("~/scripts/repositories/CompanyConstitutionSettingRemovalOfDirectorRepository").CompanyConstitutionSettingRemovalOfDirectorRepository
      companyConstitutionSettingRevocations: import("~/scripts/repositories/CompanyConstitutionSettingRevocationRepository").CompanyConstitutionSettingRevocationRepository
      companyConstitutionSettings: import("~/scripts/repositories/CompanyConstitutionSettingRepository").CompanyConstitutionSettingRepository
      companyConstitutionSettingScopeDutiesAuthorities: import("~/scripts/repositories/CompanyConstitutionSettingScopeDutiesAuthorityRepository").CompanyConstitutionSettingScopeDutiesAuthorityRepository
      companyConstitutionSettingSealAuthorities: import("~/scripts/repositories/CompanyConstitutionSettingSealAuthorityRepository").CompanyConstitutionSettingSealAuthorityRepository
      companyConstitutionSettingSealCustodies: import("~/scripts/repositories/CompanyConstitutionSettingSealCustodyRepository").CompanyConstitutionSettingSealCustodyRepository
      companyConstitutionSettingSealDispenseUses: import("~/scripts/repositories/CompanyConstitutionSettingSealDispenseUseRepository").CompanyConstitutionSettingSealDispenseUseRepository
      companyConstitutionSettingSealSigns: import("~/scripts/repositories/CompanyConstitutionSettingSealSignRepository").CompanyConstitutionSettingSealSignRepository
      companyConstitutionSettingTransmissionOfSharesByLaws: import("~/scripts/repositories/CompanyConstitutionSettingTransmissionOfSharesByLawRepository").CompanyConstitutionSettingTransmissionOfSharesByLawRepository
      companyConstitutionSettingTypesAndClassOfShares: import("~/scripts/repositories/CompanyConstitutionSettingTypesAndClassOfShareRepository").CompanyConstitutionSettingTypesAndClassOfShareRepository
      companyConstitutionSettingVenueFormatMeetings: import("~/scripts/repositories/CompanyConstitutionSettingVenueFormatMeetingRepository").CompanyConstitutionSettingVenueFormatMeetingRepository
      companyConstitutionSettingVotingAtBoards: import("~/scripts/repositories/CompanyConstitutionSettingVotingAtBoardRepository").CompanyConstitutionSettingVotingAtBoardRepository
      companyConstitutionSettingVotingAtMeetings: import("~/scripts/repositories/CompanyConstitutionSettingVotingAtMeetingRepository").CompanyConstitutionSettingVotingAtMeetingRepository
      companyConstitutionSettingWindingUps: import("~/scripts/repositories/CompanyConstitutionSettingWindingUpRepository").CompanyConstitutionSettingWindingUpRepository
      companyConstitutionSettingWrittenDcrs: import("~/scripts/repositories/CompanyConstitutionSettingWrittenDcrRepository").CompanyConstitutionSettingWrittenDcrRepository
      companyConstitutionSettingWrittenResolutions: import("~/scripts/repositories/CompanyConstitutionSettingWrittenResolutionRepository").CompanyConstitutionSettingWrittenResolutionRepository
      companyContractEnters: import("~/scripts/repositories/CompanyContractEnterRepository").CompanyContractEnterRepository
      companyCustomResolutions: import("~/scripts/repositories/CompanyCustomResolutionRepository").CompanyCustomResolutionRepository
      companyDelegationOfAuthorities: import("~/scripts/repositories/CompanyDelegationOfAuthorityRepository").CompanyDelegationOfAuthorityRepository
      companyDirectorAppointments: import("~/scripts/repositories/CompanyDirectorAppointmentRepository").CompanyDirectorAppointmentRepository
      companyDirectorLoans: import("~/scripts/repositories/CompanyDirectorLoanRepository").CompanyDirectorLoanRepository
      companyDirectorManagerAppointments: import("~/scripts/repositories/CompanyDirectorManagerAppointmentRepository").CompanyDirectorManagerAppointmentRepository
      companyDirectorPayments: import("~/scripts/repositories/CompanyDirectorPaymentRepository").CompanyDirectorPaymentRepository
      companyDirectorRemovals: import("~/scripts/repositories/CompanyDirectorRemovalRepository").CompanyDirectorRemovalRepository
      companyDirectorResignations: import("~/scripts/repositories/CompanyDirectorResignationRepository").CompanyDirectorResignationRepository
      companyDividendDeclarations: import("~/scripts/repositories/CompanyDividendDeclarationRepository").CompanyDividendDeclarationRepository
      companyDocumentRequests: import("~/scripts/repositories/CompanyDocumentRequestRepository").CompanyDocumentRequestRepository
      companyFinancialPeriods: import("~/scripts/repositories/CompanyFinancialPeriodRepository").CompanyFinancialPeriodRepository
      companyFinancialStatementAuthorisedPersons: import("~/scripts/repositories/CompanyFinancialStatementAuthorisedPersonRepository").CompanyFinancialStatementAuthorisedPersonRepository
      companyFinancialStatements: import("~/scripts/repositories/CompanyFinancialStatementRepository").CompanyFinancialStatementRepository
      companyFinancialStatementSetups: import("~/scripts/repositories/CompanyFinancialStatementSetupRepository").CompanyFinancialStatementSetupRepository
      companyFundSourceDeclarations: import("~/scripts/repositories/CompanyFundSourceDeclarationRepository").CompanyFundSourceDeclarationRepository
      companyLoanApplications: import("~/scripts/repositories/CompanyLoanApplicationRepository").CompanyLoanApplicationRepository
      companyMailroomServices: import("~/scripts/repositories/CompanyMailroomServiceRepository").CompanyMailroomServiceRepository
      companyManagementAccounts: import("~/scripts/repositories/CompanyManagementAccountRepository").CompanyManagementAccountRepository
      companyMaterials: import("~/scripts/repositories/CompanyMaterialRepository").CompanyMaterialRepository
      companyMeetingAcknowledgements: import("~/scripts/repositories/CompanyMeetingAcknowledgementRepository").CompanyMeetingAcknowledgementRepository
      companyMeetings: import("~/scripts/repositories/CompanyMeetingRepository").CompanyMeetingRepository
      companyNameFilters: import("~/scripts/repositories/CompanyNameFilterRepository").CompanyNameFilterRepository
      companyNameRegisters: import("~/scripts/repositories/CompanyNameRegisterRepository").CompanyNameRegisterRepository
      companyNameReservations: import("~/scripts/repositories/CompanyNameReservationRepository").CompanyNameReservationRepository
      companyNoConstitutionDeclarations: import("~/scripts/repositories/CompanyNoConstitutionDeclarationRepository").CompanyNoConstitutionDeclarationRepository
      companyNotifyChangeOfNames: import("~/scripts/repositories/CompanyNotifyChangeOfNameRepository").CompanyNotifyChangeOfNameRepository
      companyOfficialSeals: import("~/scripts/repositories/CompanyOfficialSealRepository").CompanyOfficialSealRepository
      companyOutstandings: import("~/scripts/repositories/CompanyOutstandingRepository").CompanyOutstandingRepository
      companyPostShareTransfers: import("~/scripts/repositories/CompanyPostShareTransferRepository").CompanyPostShareTransferRepository
      companyPreferenceShareRights: import("~/scripts/repositories/CompanyPreferenceShareRightRepository").CompanyPreferenceShareRightRepository
      companyPreferenceShareTermChecklists: import("~/scripts/repositories/CompanyPreferenceShareTermChecklistRepository").CompanyPreferenceShareTermChecklistRepository
      companyPreferenceShareTermFinancials: import("~/scripts/repositories/CompanyPreferenceShareTermFinancialRepository").CompanyPreferenceShareTermFinancialRepository
      companyPreferenceShareTermGovernances: import("~/scripts/repositories/CompanyPreferenceShareTermGovernanceRepository").CompanyPreferenceShareTermGovernanceRepository
      companyPreferenceShareTerms: import("~/scripts/repositories/CompanyPreferenceShareTermRepository").CompanyPreferenceShareTermRepository
      companySecretaries: import("~/scripts/repositories/CompanySecretaryRepository").CompanySecretaryRepository
      companySection47s: import("~/scripts/repositories/CompanySection47Repository").CompanySection47Repository
      companySetFinancialYearEnds: import("~/scripts/repositories/CompanySetFinancialYearEndRepository").CompanySetFinancialYearEndRepository
      companySettings: import("~/scripts/repositories/CompanySettingRepository").CompanySettingRepository
      companyShareAuthorizations: import("~/scripts/repositories/CompanyShareAuthorizationRepository").CompanyShareAuthorizationRepository
      companyShareholderAllotments: import("~/scripts/repositories/CompanyShareholderAllotmentRepository").CompanyShareholderAllotmentRepository
      companyShareholderTransferNotices: import("~/scripts/repositories/CompanyShareholderTransferNoticeRepository").CompanyShareholderTransferNoticeRepository
      companyShareholderTransfers: import("~/scripts/repositories/CompanyShareholderTransferRepository").CompanyShareholderTransferRepository
      companyShareIssuances: import("~/scripts/repositories/CompanyShareIssuanceRepository").CompanyShareIssuanceRepository
      companyStrikingOffApplications: import("~/scripts/repositories/CompanyStrikingOffApplicationRepository").CompanyStrikingOffApplicationRepository
      companyStrikingOffChecklists: import("~/scripts/repositories/CompanyStrikingOffChecklistRepository").CompanyStrikingOffChecklistRepository
      companyStrikingOffClearances: import("~/scripts/repositories/CompanyStrikingOffClearanceRepository").CompanyStrikingOffClearanceRepository
      companyStrikingOffRegistrarLetters: import("~/scripts/repositories/CompanyStrikingOffRegistrarLetterRepository").CompanyStrikingOffRegistrarLetterRepository
      companyStrikingOffRequirements: import("~/scripts/repositories/CompanyStrikingOffRequirementRepository").CompanyStrikingOffRequirementRepository
      companyStrikingOffResolutions: import("~/scripts/repositories/CompanyStrikingOffResolutionRepository").CompanyStrikingOffResolutionRepository
      companyStrikingOffWaivers: import("~/scripts/repositories/CompanyStrikingOffWaiverRepository").CompanyStrikingOffWaiverRepository
      companySubscriptions: import("~/scripts/repositories/CompanySubscriptionRepository").CompanySubscriptionRepository
      companySwitchOuts: import("~/scripts/repositories/CompanySwitchOutRepository").CompanySwitchOutRepository
      companyTermOfReferences: import("~/scripts/repositories/CompanyTermOfReferenceRepository").CompanyTermOfReferenceRepository
      countries: import("~/scripts/repositories/CountryRepository").CountryRepository
      directorDeclarationConflictOfInterests: import("~/scripts/repositories/DirectorDeclarationConflictOfInterestRepository").DirectorDeclarationConflictOfInterestRepository
      directorInvitations: import("~/scripts/repositories/DirectorInvitationRepository").DirectorInvitationRepository
      directors: import("~/scripts/repositories/DirectorRepository").DirectorRepository
      documentHandovers: import("~/scripts/repositories/DocumentHandoverRepository").DocumentHandoverRepository
      documentTemplates: import("~/scripts/repositories/DocumentTemplateRepository").DocumentTemplateRepository
      files: import("~/scripts/repositories/FileRepository").FileRepository
      forms: import("~/scripts/repositories/FormRepository").FormRepository
      formTypes: import("~/scripts/repositories/FormTypeRepository").FormTypeRepository
      geminiAi: import("~/scripts/repositories/GeminiAiRepository").GeminiAiRepository
      geminiAiSessions: import("~/scripts/repositories/GeminiAiSessionRepository").GeminiAiSessionRepository
      holidayNotifications: import("~/scripts/repositories/HolidayNotificationRepository").HolidayNotificationRepository
      labels: import("~/scripts/repositories/LabelRepository").LabelRepository
      lalamove: import("~/scripts/repositories/LalamoveRepository").LalamoveRepository
      logs: import("~/scripts/repositories/LogRepository").LogRepository
      magicLinks: import("~/scripts/repositories/MagicLinkRepository").MagicLinkRepository
      merchandisePurchases: import("~/scripts/repositories/MerchandisePurchaseRepository").MerchandisePurchaseRepository
      merchandises: import("~/scripts/repositories/MerchandiseRepository").MerchandiseRepository
      msicCodeAssigns: import("~/scripts/repositories/MsicCodeAssignRepository").MsicCodeAssignRepository
      msicCodes: import("~/scripts/repositories/MsicCodeRepository").MsicCodeRepository
      myData: import("~/scripts/repositories/MyDataRepository").MyDataRepository
      myDataNameSearch: import("~/scripts/repositories/MyDataNameSearchRepository").MyDataNameSearchRepository
      notifications: import("~/scripts/repositories/NotificationRepository").NotificationRepository
      orders: import("~/scripts/repositories/OrderRepository").OrderRepository
      paymentCarts: import("~/scripts/repositories/PaymentCartRepository").PaymentCartRepository
      paymentNotices: import("~/scripts/repositories/PaymentNoticeRepository").PaymentNoticeRepository
      paymentOrders: import("~/scripts/repositories/PaymentOrderRepository").PaymentOrderRepository
      postcodes: import("~/scripts/repositories/PostcodeRepository").PostcodeRepository
      products: import("~/scripts/repositories/ProductRepository").ProductRepository
      progresses: import("~/scripts/repositories/ProgressRepository").ProgressRepository
      publics: import("~/scripts/repositories/PublicRepository").PublicRepository
      publicServiceAnnouncements: import("~/scripts/repositories/PublicServiceAnnouncementRepository").PublicServiceAnnouncementRepository
      purchasedDocumentTemplates: import("~/scripts/repositories/PurchasedDocumentTemplateRepository").PurchasedDocumentTemplateRepository
      purchasedItemTrackers: import("~/scripts/repositories/PurchasedItemTrackerRepository").PurchasedItemTrackerRepository
      searchCompliance: import("~/scripts/repositories/SearchComplianceRepository").SearchComplianceRepository
      servicePricings: import("~/scripts/repositories/ServicePricingRepository").ServicePricingRepository
      servicesToPay: import("~/scripts/repositories/ServiceToPayRepository").ServiceToPayRepository
      shareholderInvitations: import("~/scripts/repositories/ShareholderInvitationRepository").ShareholderInvitationRepository
      shareholders: import("~/scripts/repositories/ShareholderRepository").ShareholderRepository
      signatures: import("~/scripts/repositories/SignatureRepository").SignatureRepository
      states: import("~/scripts/repositories/StateRepository").StateRepository
      tags: import("~/scripts/repositories/TagRepository").TagRepository
      toDos: import("~/scripts/repositories/ToDoRepository").ToDoRepository
      transactions: import("~/scripts/repositories/TransactionRepository").TransactionRepository
      userAccessRoles: import("~/scripts/repositories/UserAccessRoleRepository").UserAccessRoleRepository
      userAccessRules: import("~/scripts/repositories/UserAccessRuleRepository").UserAccessRuleRepository
      userArchiveAccesses: import("~/scripts/repositories/UserArchiveAccessRepository").UserArchiveAccessRepository
      userInvitations: import("~/scripts/repositories/UserInvitationRepository").UserInvitationRepository
      userPaymentTokens: import("~/scripts/repositories/UserPaymentTokenRepository").UserPaymentTokenRepository
      users: import("~/scripts/repositories/UserRepository").UserRepository
      wiseAi: import("~/scripts/repositories/WiseAiRepository").WiseAiRepository
    }
  }
}
