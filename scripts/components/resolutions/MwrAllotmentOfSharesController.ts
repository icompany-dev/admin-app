import { CompanyShareholderAllotment } from "~/scripts/models/CompanyShareholderAllotment"
import { Company } from "~/scripts/models/Company"
import type { Shareholder } from "~/scripts/models/Shareholder"
import { ShareType } from "~/scripts/constants/Shareholder"
import { ConsiderationPerShareType, ConsiderationType, PurposeOfAllotment } from "~/scripts/constants/AllotmentOfShares"
import { NumberUtil } from "~/scripts/utils/Number"
import { PdfPaperUtil } from "~/scripts/utils/PdfPaper"
import { SignatureItem } from "~/scripts/types/SignatureItem"

export class MwrAllotmentOfSharesController {
  application = ref<CompanyShareholderAllotment>(new CompanyShareholderAllotment())
  company = ref<Company>(new Company())
  shareholders = ref<Shareholder[]>([])
  directorCount = ref<number>(0)
  purpose = ref<string>("")

  root: HTMLElement | null = null
  time = useLocalTime()

  constructor(props: any) {
    this.setDataFromProps(props)
  }

  setDataFromProps(props: any): void {
    this.application.value = props.application
    this.company.value = props.company
    this.shareholders.value = props.shareholders
    this.directorCount.value = props.directorCount
    this.purpose.value = props.purpose ?? ""
  }

  setDocumentRef(element: HTMLElement | null): void {
    this.root = element
  }

  get documentCompany() {
    return this.application.value.company?.id ? this.application.value.company : this.company.value
  }

  get address(): string {
    const application = this.application.value
    const company = this.company.value
    const id =
      application.locationId || this.documentCompany.businessAddressLocation?.id || company.businessAddressLocation?.id
    if (!id) {
      return ""
    }

    for (const source of [this.documentCompany, company]) {
      const locations = [
        source.businessAddressLocation,
        source.registeredAddressLocation,
        ...(source.branches ?? []).map((branch) => branch.location),
      ]
      const location = locations.find((item) => item?.id === id)
      if (location) {
        return location.getMultilineAddress()
      }
    }
    return "(No Address Required)"
  }

  get date(): string {
    const date = this.application.value.documentDate
    return date ? this.time.formatDateOnlyFull(date) : "To be Determined"
  }

  get directors(): string {
    return this.directorCount.value > 1 ? "Directors" : "Director"
  }

  get purposeLabel(): string {
    const labels: Record<string, string> = {
      [PurposeOfAllotment.WorkingCapital]: "Working capital",
      [PurposeOfAllotment.OperationalFunding]: "Operational funding",
      [PurposeOfAllotment.BusinessExpansion]: "Business expansion",
      [PurposeOfAllotment.InvestmentPurposes]: "Investment purposes",
      [PurposeOfAllotment.Restructuring]: "Restructuring",
      [PurposeOfAllotment.SettlementOfObligations]: "Settlement of obligations",
    }
    const purpose = this.purpose.value || this.application.value.details.purposeOfAllotment
    return labels[purpose] ?? "Purpose of allotment"
  }

  get particulars() {
    const details = this.application.value.details
    const payments: Record<string, string> = {
      [ConsiderationType.FullyPaid]: "Fully paid",
      [ConsiderationType.PartiallyPaid]: "Partly paid",
      [ConsiderationType.Unpaid]: "Unpaid",
    }
    return [
      ["Class of Shares", details.typeOfShares === ShareType.Preference ? "Preference shares" : "Ordinary shares"],
      ["Number of New Shares", NumberUtil.thousandSeparator(details.numberOfShares)],
      ["Issue Price per Share", "RM " + NumberUtil.currency(details.considerationPerShare)],
      ["Total Issue Amount", "RM " + NumberUtil.currency(details.proposedTotalSubscriptionAmount)],
      [
        "Form of Consideration",
        details.considerationPerSharetype === ConsiderationPerShareType.Cash ? "Cash" : "Otherwise than cash",
      ],
      ["Payment Status", payments[details.considerationType] ?? ""],
      ["Purpose of Allotment", this.purposeLabel],
    ]
  }

  get allottees() {
    return this.application.value.shareAllotTos.map((row) => {
      if (row.isAllotToCompany) {
        return { name: row.name, type: "Registration", id: row.identification }
      }
      const labels: Record<string, string> = { ic: "MyKad", passport: "Passport" }
      const type = labels[row.shareholderIdentificationType?.toLowerCase()] ?? "Identification"
      if (row.isAllotToNew) {
        return {
          name: (row.shareholderName?.trim() || row.name || "").toUpperCase(),
          type,
          id: row.shareholderIdentification?.trim() || row.identification,
        }
      }
      return {
        name: (row.name || row.shareholderName || "").toUpperCase(),
        type,
        id: row.identification || row.shareholderIdentification,
      }
    })
  }

  get allotteeLabel(): string {
    return this.allottees.length > 1 ? "Proposed Allottees" : "Proposed Allottee"
  }

  get pages() {
    const signatures = this.application.value.signatureGroups
    const items = this.shareholders.value.map((member) => {
      const saved = signatures.find((entry) => {
        return member.id && entry.group?.target === "shareholder" && entry.group.id === member.id && entry.signature?.id
      })
      let role = "Member"
      if (member.type === "representative" && member.representingCompany) {
        let name = member.representingCompany.getFullName()
        if (member.representingCompany.registrationNumberOld) {
          name += " (" + member.representingCompany.registrationNumberOld + ")"
        }
        const safeName = name.toUpperCase().replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
        role = "Corporate Representative of<br><b>" + safeName + "</b>"
      }
      return new SignatureItem(
        saved?.signature?.url ?? null,
        Boolean(saved),
        false,
        false,
        member.name,
        member.email,
        role,
        false
      )
    })

    const pages = [
      { number: 1, signatures: [] as SignatureItem[], statement: false },
      { number: 2, signatures: items.slice(0, 2), statement: false },
    ]
    for (let index = 2; index < items.length; index += 6) {
      pages.push({ number: pages.length + 1, signatures: items.slice(index, index + 6), statement: false })
    }
    pages.push({ number: pages.length + 1, signatures: [], statement: true })
    return pages
  }

  totalPages(): number {
    // CompanyServiceController counts the accompanying statement separately.
    return 2 + Math.ceil(Math.max(0, this.shareholders.value.length - 2) / 6)
  }

  private printing = false
  setPrinting(value: boolean): void {
    if (value) {
      this.showPage(1, true)
    }
    this.printing = value
  }

  showPage(page: number, showAll: boolean): void {
    if (this.printing) {
      return
    }
    this.root?.querySelectorAll<HTMLElement>(".paper-wrapper").forEach((paper, index) => {
      paper.style.display = showAll || index + 1 === page ? "block" : "none"
    })
  }

  async getPdfPages(): Promise<HTMLElement[]> {
    await nextTick()
    const root = this.root
    if (!root) {
      return []
    }
    await document.fonts.ready
    await Promise.all(Array.from(root.querySelectorAll("img")).map((image) => image.decode()))
    return await PdfPaperUtil.getPdfElements(root)
  }
}
