import { CompanyConstants } from "./Company"

export class Sidebar {
  labelEn: string = ""
  labelBm: string = ""
  route: string = ""
  target: string = ""
  isDisabled: boolean = false
  hasPending: boolean = false

  constructor(labelEn: string, labelBm: string, route: string, isDisabled: boolean, target: string = "") {
    this.labelEn = labelEn
    this.labelBm = labelBm
    this.route = route
    this.isDisabled = isDisabled
    this.target = target
  }

  onClick(): void {
    let router = useRouter()
    router.push({ path: `/${this.route}` })
  }

  get isShowing(): boolean {
    let route = useRoute()

    if (this.route === "") {
      return this.route === route.fullPath
    }

    return route.fullPath.includes(this.route)
  }

  get path(): string {
    return `/${this.route}`
  }
}

export class SidebarGroup {
  labelEn: string = ""
  labelBm: string = ""
  items: Sidebar[] = []
  isExpanded: boolean = false
  hasPendings: boolean = false

  constructor(labelEn: string, labelBm: string, items: Sidebar[], isExpanded: boolean = false) {
    this.labelEn = labelEn
    this.labelBm = labelBm
    this.items = items
    this.isExpanded = isExpanded
  }

  get isShowChildren(): boolean {
    if (this.isExpanded) {
      return true
    }

    return this.items.some((item: Sidebar) => {
      return item.isShowing
    })
  }
}

export class PageSidebar {
  static commandCentre: Sidebar = new Sidebar("Command Centre", "Pusat Kawalan", "", false)
  static analytics: Sidebar = new Sidebar("Analytics", "Analytics", "command-centre/analytics", false)
  static payments: Sidebar = new Sidebar("Transactions", "Transaction", "transactions", false)
  static announcements: Sidebar = new Sidebar("Announcements", "Announcements", "command-centre/announcements", false)
  static dashboardGroup: SidebarGroup = new SidebarGroup(
    "Dashboard",
    "Dashboard",
    [this.commandCentre, this.analytics, this.payments],
    true
  )

  static incorpDrafts: Sidebar = new Sidebar(
    "Ongoing Applications",
    "Permohonan Dalam Proses",
    "incorporations/ongoings",
    false,
    "application_incorporate"
  )
  static incorpGroup: SidebarGroup = new SidebarGroup("New Incorporation", "Permerbadanan Baharu", [this.incorpDrafts])

  static switchDrafts: Sidebar = new Sidebar(
    "Ongoing Applications",
    "Permohonan Dalam Proses",
    "switches/ongoings",
    false,
    "application_switch"
  )
  static switchNew: Sidebar = new Sidebar(
    "Reassignment Process Tracker",
    "Penjejak Proses Tugasan Semula",
    "switches/trackers",
    false
  )
  static switchGroup: SidebarGroup = new SidebarGroup("Reassignment of Secretary", "Pertukaran Setiausaha", [
    this.switchDrafts,
    this.switchNew,
  ])

  static sdnbhdAll: Sidebar = new Sidebar("All Sdn Bhd", "Semua Sdn Bhd", "sdnbhds/all", false)
  static sdnbhdAssign: Sidebar = new Sidebar(
    "Assign Company Secretary",
    "Lantik Setiausaha Syarikat",
    "sdnbhds/assign-cosec",
    false
  )
  static sdnbhdResign: Sidebar = new Sidebar(
    "Resign as Company Secretary",
    "Letak Jawatan Setiausaha Syarikat",
    "sdnbhds/resign-cosec",
    false
  )
  static sdnbhdDirectors: Sidebar = new Sidebar("Directors", "Pengarah", "sdnbhds/directors", false)
  static sdnbhdGroup: SidebarGroup = new SidebarGroup("Company", "Syarikat", [
    this.sdnbhdAll,
    this.sdnbhdAssign,
    this.sdnbhdResign,
    this.sdnbhdDirectors,
  ])

  static changeBusinessName: Sidebar = new Sidebar(
    "Change of Name",
    "Penukaran Nama",
    "services/change-business-name",
    false,
    CompanyConstants.TARGET_AMENDMENT_NAME
  )
  static changeBusinessDescription: Sidebar = new Sidebar(
    "Change of Nature",
    "Penukaran Perihal",
    "services/change-business-description",
    false,
    CompanyConstants.TARGET_AMENDMENT_DESCRIPTION
  )
  static changeBusinessBranch: Sidebar = new Sidebar(
    "Change of Branch",
    "Penukaran Cawangan",
    "services/change-business-branch",
    false,
    CompanyConstants.TARGET_AMENDMENT_BRANCH
  )
  static openBankAccount: Sidebar = new Sidebar(
    "Open Bank Account",
    "Buka Akaun Bank",
    "services/open-bank-account",
    false,
    CompanyConstants.TARGET_OPEN_BANK_ACCOUNT
  )
  static closeBankAccount: Sidebar = new Sidebar(
    "Close Bank Account",
    "Tutup Akaun Bank",
    "services/close-bank-account",
    false,
    CompanyConstants.TARGET_CLOSE_BANK_ACCOUNT
  )
  static purchaseAssets: Sidebar = new Sidebar(
    "Purchase Asset",
    "Beli Aset",
    "services/asset-purchase",
    false,
    CompanyConstants.TARGET_PURCHASE_ASSET
  )
  static appointDirector: Sidebar = new Sidebar(
    "Appoint New Director",
    "Lantik Pengarah",
    "services/appoint-director-new",
    false,
    CompanyConstants.TARGET_DIRECTOR_APPOINTMENT
  )
  static resignDirector: Sidebar = new Sidebar(
    "Resignation of Director",
    "Perletakan Jawatan Pengarah",
    "services/resign-director",
    false,
    CompanyConstants.TARGET_DIRECTOR_RESIGNATION
  )
  static transferOfShares: Sidebar = new Sidebar(
    "Transfer of Shares",
    "Pindah Saham",
    "services/transfer-of-shares",
    false,
    CompanyConstants.TARGET_SHAREHOLDER_TRANSFER_OF_SHARES
  )
  static allotNewShares: Sidebar = new Sidebar(
    "Allot New Shares",
    "Peruntuk Saham Baharu",
    "services/allotment-of-shares",
    false,
    CompanyConstants.TARGET_SHAREHOLDER_ALLOTMENT_OF_SHARES
  )
  static declareDividends: Sidebar = new Sidebar(
    "Declare Dividends",
    "Isytihar Dividen",
    "services/declare-dividends",
    false,
    CompanyConstants.TARGET_DIVIDEND_DECLARATION
  )
  static changeBankSignatories: Sidebar = new Sidebar(
    "Change Bank Signatories",
    "Tukar Penandatangan",
    "services/change-signatories",
    false,
    CompanyConstants.TARGET_CHANGE_BANK_SIGNATORY
  )
  static changeAddress: Sidebar = new Sidebar(
    "Change of Address",
    "Penukaran Alamat",
    "services/change-business-address",
    false,
    CompanyConstants.TARGET_AMENDMENT_ADDRESS
  )
  static changeRegisteredAddress: Sidebar = new Sidebar(
    "Change of Registered Address",
    "Penukaran Alamat Berdaftar",
    "services/change-registered-address",
    false,
    CompanyConstants.TARGET_AMENDMENT_REGISTERED_ADDRESS
  )
  static auditorAppointment: Sidebar = new Sidebar(
    "Appointment of Auditor",
    "Perlantikan Juruaudit",
    "services/appointment-of-auditor",
    false,
    CompanyConstants.TARGET_AUDITOR_APPOINTMENT
  )
  static taxAgentAppointment: Sidebar = new Sidebar(
    "Appointment of Tax Agent",
    "Perlantikan Tax Agent",
    "services/appointment-of-tax-agent",
    false,
    CompanyConstants.TARGET_TAX_AGENT_APPOINTMENT
  )
  static paymentToDirectors: Sidebar = new Sidebar(
    "Payment to Directors",
    "Bayaran ke Pengarah",
    "services/payment-to-directors",
    false,
    CompanyConstants.TARGET_DIRECTOR_PAYMENT
  )
  static strikingOff: Sidebar = new Sidebar(
    "Striking Offs",
    "Striking Offs",
    "services/striking-off",
    false,
    CompanyConstants.TARGET_STRIKING_OFF_RESOLUTION
  )

  static documentRequests: Sidebar = new Sidebar(
    "Document Requests",
    "Permintaan Dokumen",
    "services/document-requests",
    false,
    CompanyConstants.TARGET_DOCUMENT_REQUEST
  )
  static tekunApplications: Sidebar = new Sidebar(
    "TEKUN Applications",
    "Permohonan TEKUN",
    "services/tekun-applications",
    false,
    CompanyConstants.TARGET_LOAN_APPLICATION
  )
  static newManagementAccount: Sidebar = new Sidebar(
    "Create Management Account",
    "Buat Akaun Pengurusan",
    "services/management-accounts/new",
    false
  )

  static switchOut: Sidebar = new Sidebar("Switch Outs", "Switch Out", "services/switch-outs", false)
  static servicesGroup: SidebarGroup = new SidebarGroup("Secretarial Services", "Servis Setiausaha", [
    this.changeBusinessName,
    this.changeBusinessDescription,
    this.changeBusinessBranch,
    this.changeAddress,
    this.changeRegisteredAddress,
    this.openBankAccount,
    this.closeBankAccount,
    this.appointDirector,
    this.resignDirector,
    this.paymentToDirectors,
    this.transferOfShares,
    this.allotNewShares,
    this.purchaseAssets,
    this.declareDividends,
    this.changeBankSignatories,
    this.auditorAppointment,
    this.taxAgentAppointment,
    this.switchOut,
    this.strikingOff,
    this.documentRequests,
    this.tekunApplications,
    this.newManagementAccount,
  ])

  static otherServiceGroup: SidebarGroup = new SidebarGroup("Others Services", "Servis Lain Lain", [
    this.documentRequests,
    this.tekunApplications,
    this.newManagementAccount,
  ])

  static personsDraft: Sidebar = new Sidebar(
    "Registrations in Draft",
    "Pendaftaran Masih Draf",
    "users/onboardings",
    false
  )
  static personsRegistered: Sidebar = new Sidebar("All Registered Users", "Pengguna Pendaftar", "users/all", false)
  static personsAuditors: Sidebar = new Sidebar("List of Auditors", "Senarai Juruaudit", "users/auditors", false)
  static personsAccountants: Sidebar = new Sidebar(
    "List of Accountants",
    "Senarai Akauntan",
    "users/accountants",
    false
  )
  static personsGroup: SidebarGroup = new SidebarGroup(
    "Persons, Users, Roles & Access",
    "Individu, Pengguna, Peranan & Akses",
    [this.personsDraft, this.personsRegistered, this.personsAuditors, this.personsAccountants]
  )

  static controlPanelPricing: Sidebar = new Sidebar("Pricing", "Harga", "control-panels/pricings", false)
  static controlPanelMailroom: Sidebar = new Sidebar("Mail Room", "Bilik Surat", "control-panels/mail-room", false)
  static controlPanelLocation: Sidebar = new Sidebar(
    "Location and Postal Address",
    "Lokasi dan Alamat Menyurat",
    "control-panels/postal-location",
    true
  )
  static controlPanelServiceGeneralSettings: Sidebar = new Sidebar(
    "Service General Settings",
    "Tetapan Umum Perkhidmatan",
    "control-panels/service-settings",
    false
  )
  static controlPanelRonda: Sidebar = new Sidebar("RONDA", "RONDA", "control-panels/ronda", false)
  static controlPanelMSICCode: Sidebar = new Sidebar(
    "MSIC Codes Assist",
    "Bantuan Kod MSIC",
    "control-panels/msic-code-assists",
    true
  )
  static controlPanelAppearance: Sidebar = new Sidebar("Appearance", "Tetapan Rupa", "control-panels/appearance", true)
  static controlPanelGroup: SidebarGroup = new SidebarGroup("Control Panel", "Panel Tetapan", [
    this.controlPanelPricing,
    this.controlPanelMailroom,
    this.controlPanelLocation,
    this.controlPanelServiceGeneralSettings,
    this.controlPanelRonda,
    this.controlPanelMSICCode,
    this.controlPanelAppearance,
  ])

  static ITEMS = [
    this.dashboardGroup,
    this.incorpGroup,
    this.switchGroup,
    this.sdnbhdGroup,
    this.servicesGroup,
    // this.otherServiceGroup,
    this.personsGroup,
    this.controlPanelGroup,
  ]
}
