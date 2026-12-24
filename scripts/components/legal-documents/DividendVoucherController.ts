import type { PropsDividendVoucher } from "~/scripts/props/PropsDividendVoucher"
import { SdnBhdLegalDocumentController } from "./SdnBhdLegalDocumentController"
import { PaperOrientation } from "~/scripts/constants/Paper"
import { CompanyDividendDeclaration } from "~/scripts/models/CompanyDividendDeclaration"
import { Shareholder } from "~/scripts/models/Shareholder"
import { StringUtil } from "~/scripts/utils/String"
import { Error } from "~/scripts/library/Error"
import { DividendPaymentMethod, DividendType } from "~/scripts/constants/DividendAndSolvency"
import { ShareType } from "~/scripts/constants/Shareholder"
import { NumberUtil } from "~/scripts/utils/Number"
import { User } from "~/scripts/models/User"
import { UserDetail } from "~/scripts/models/UserDetail"
import { SecretaryInformation } from "~/scripts/constants/SecretaryInformation"
import type { Secretary } from "~/scripts/types/Secretary"
import { PdfPaperUtil } from "~/scripts/utils/PdfPaper"

export class DividendVoucherController extends SdnBhdLegalDocumentController {
  applicationId: Ref<string> = ref<string>("")
  application = ref<CompanyDividendDeclaration>(new CompanyDividendDeclaration())

  shareholders: Ref<Shareholder[]> = ref<Shareholder[]>([])

  isLoading: Ref<boolean> = ref<boolean>(false)

  emitEvents: any | null = null

  additionalCssClass: string = "dividend-voucher"

  dividendCategory: Ref<string> = ref<string>("SINGLE TIER DIVIDEND")
  legalProvisionForExemption: Ref<string> = ref<string>("")
  bankName: Ref<string> = ref<string>("")
  bankAccountNumber: Ref<string> = ref<string>("")

  warrantNumber: Ref<number> = ref<number>(1)

  dayjs = useDayjs()
  time = useLocalTime()

  constructor(props: PropsDividendVoucher, emitEvents: any) {
    super("Dividend Voucher", "", PaperOrientation.Landscape)

    this.setDataFromProps(props)

    this.emitEvents = emitEvents
  }

  async setDataFromProps(props: PropsDividendVoucher): Promise<void> {
    try {
      this.isLoading.value = true

      let promises = []
      if (props.companyId !== this.companyId.value) {
        promises.push(this.setCompanyId(props.companyId))
      }

      if (props.applicationId !== this.applicationId.value) {
        this.applicationId.value = props.applicationId
        promises.push(this.fetchApplication())
      }

      await Promise.allSettled(promises)
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForFetch()
        error.handle()
      }
    } finally {
      this.isLoading.value = false
    }
  }

  override async setCompanyId(companyId: string): Promise<void> {
    this.companyId.value = companyId
    await Promise.allSettled([this.fetchCompany(), this.fetchShareholders()])
  }

  async fetchShareholders(): Promise<void> {
    this.shareholders.value = []

    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

    let repository = useShareholderStore()
    let response = await repository.fetchAllForCompany(this.companyId.value)
    this.shareholders.value = response.map((s: Shareholder) => {
      return new Shareholder(s)
    })

    let promise = this.shareholders.value.map((s: Shareholder) => {
      return s.getRegisteredUser(useUserStore()).then((r) => {
        s.user = new User(r)
      })
    })

    await Promise.allSettled(promise)
  }

  async fetchApplication(): Promise<void> {
    this.application.value = new CompanyDividendDeclaration()

    if (StringUtil.isNullOrEmpty(this.applicationId.value)) {
      return
    }

    let repository = useCompanyDividendDeclarationStore()
    let response = await repository.fetch(this.applicationId.value)
    this.application.value = new CompanyDividendDeclaration(response)
  }

  getShareholding(shareholder: Shareholder): string {
    if (this.application.value.shareType === ShareType.Ordinary) {
      return NumberUtil.thousandSeparator(shareholder.ordinaryShares)
    }

    return NumberUtil.thousandSeparator(shareholder.preferenceShares)
  }

  getShareholderIdentification(shareholder: Shareholder): string {
    if (shareholder.isCorporateRepresentative()) {
      let identification = shareholder.representingCompany?.registrationNumberNew ?? ""

      if (!StringUtil.isNullOrEmpty(shareholder.representingCompany?.registrationNumberOld ?? "")) {
        identification = `${identification} (${shareholder.representingCompany?.registrationNumberOld})`
      }

      return identification
    }

    let userDetail = shareholder.user?.detail ?? new UserDetail()
    let type = userDetail.identificationType === "passport" ? "Passport" : "MYKAD"

    return `${type} NO: ${userDetail.identification}`
  }

  getShareholderAddress(shareholder: Shareholder): string {
    if (shareholder.isCorporateRepresentative()) {
      return ""
    }

    let userDetail = shareholder.user?.detail ?? new UserDetail()

    return userDetail.location?.getMultilineAddress() ?? ""
  }

  totalPages(): number {
    return this.shareholders.value.length
  }

  getPercentage(shareholder: Shareholder): number {
    let totalShares =
      this.application.value.shareType === ShareType.Ordinary
        ? shareholder.ordinaryShares
        : shareholder.preferenceShares
    let totalCompanyShares = this.shareholders.value
      .map((s: Shareholder) => {
        return this.application.value.shareType === ShareType.Ordinary ? s.ordinaryShares : s.preferenceShares
      })
      .reduce((a: number, b: number) => {
        return a + b
      }, 0)

    return (totalShares / totalCompanyShares) * 100
  }

  getDividendRate(): string {
    return NumberUtil.currency(this.application.value.pricePerShare)
  }

  getGrossAmount(shareholder: Shareholder): string {
    let totalShares =
      this.application.value.shareType === ShareType.Ordinary
        ? shareholder.ordinaryShares
        : shareholder.preferenceShares
    let totalAmount = totalShares * this.application.value.pricePerShare

    return NumberUtil.currency(totalAmount)
  }

  override companyName(): string {
    let name = this.company.value.getFullName().toUpperCase()

    return name.replace("SDN BHD", "SDN. BHD.")
  }

  get loaderLabel(): string {
    return "Preparing the"
  }

  get loaderSublabel(): string {
    return "Vouchers"
  }

  get typeOfDividend(): string {
    switch (this.application.value.dividendType) {
      case DividendType.Final:
        return "FINAL"
      case DividendType.Interim:
        return "INTERIM"
    }

    return "INTERIM"
  }

  get fye(): string {
    if (StringUtil.isNullOrEmpty(this.application.value.financialYearEndDate)) {
      return ""
    }

    return this.time.formatDateOnlyShort(this.application.value.financialYearEndDate)
  }

  get dateRegisterOfMembers(): string {
    if (StringUtil.isNullOrEmpty(this.application.value.dateOfRegisterOfMembers)) {
      return ""
    }

    return this.time.formatDateOnlyShort(this.application.value.dateOfRegisterOfMembers)
  }

  get dateOfPayment(): string {
    if (StringUtil.isNullOrEmpty(this.application.value.dividendPaymentDate)) {
      return ""
    }

    return this.time.formatDateOnlyShort(this.application.value.dividendPaymentDate)
  }

  get cosec(): Secretary {
    return SecretaryInformation.SECRETARY_NAME_LIST[0]
  }

  get cosecName(): string {
    return this.cosec.name
  }

  get cosecSignature(): string {
    return this.cosec.signatureUrl
  }

  get cosecLicenseNumber(): string {
    return this.cosec.license
  }

  get cosecSsmPcm(): string {
    return this.cosec.certificate
  }

  get paymentMethod(): string {
    return this.application.value.dividendPaymentMethod.toUpperCase()
  }

  get paymentLabel(): string {
    if (this.isByBankTransfer) {
      return "Bank Account No"
    }

    return "Cheque No"
  }

  get isByBankTransfer(): boolean {
    return this.application.value.dividendPaymentMethod.toLowerCase() === DividendPaymentMethod.BankTransfer
  }

  get voucherYear(): string {
    let dayjs = useDayjs()

    return dayjs(this.application.value.financialYearEndDate).format("YYYY")
  }

  get warrantNo(): string {
    return `000${this.warrantNumber.value}`
  }
}
