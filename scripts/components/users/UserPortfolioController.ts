import { Company } from "~/scripts/models/Company"
import { StringUtil } from "~/scripts/utils/String"

export class UserPortfolioController {
  language = useLanguage()
  userRespository = useUserStore()
  router = useRouter()
  directorCompanyList: Ref<Company[]> = ref([])
  shareholderCompanyList: Ref<Company[]> = ref([])
  representativeCompanyList: Ref<Company[]> = ref([])

  constructor() {
    // this.fetchDirectorship()
    // this.fetchShareholding()
    // this.fetchRepresentative()
  }

  async fetchDirectorship() {
    const apiRecord = await this.userRespository.fetchDirectorship()
    if (apiRecord?.data) {
      this.directorCompanyList.value = apiRecord.data.map((company: Company) => {
        return new Company(company)
      })
    }
  }

  async fetchShareholding() {
    const apiRecord = await this.userRespository.fetchShareholding()
    if (apiRecord?.data) {
      this.shareholderCompanyList.value = apiRecord.data.map((company: Company) => {
        return new Company(company)
      })
    }
  }

  async fetchRepresentative() {
    const apiRecord = await this.userRespository.fetchRepresentative()
    if (apiRecord?.data) {
      this.representativeCompanyList.value = apiRecord.data.map((company: Company) => {
        return new Company(company)
      })
    }
  }

  hasCompanyImage(company: Company): boolean {
    if (!company.companyLogo || StringUtil.isNullOrEmpty(company.companyLogo.url)) {
      return false
    }

    return true
  }

  getCompanyUrl(company: Company): string {
    const placeholderLogo = "https://icompany-public.s3.ap-southeast-1.amazonaws.com/public/logo/placeholder-logo.png"

    if (!this.hasCompanyImage(company)) {
      return placeholderLogo
    }

    return company.companyLogo?.url ?? ""
  }

  isDirectorshipVisible(): boolean {
    return this.directorCompanyList.value.length > 0
  }

  isShareholdingVisible(): boolean {
    return this.shareholderCompanyList.value.length > 0
  }

  isCorporateRepVisibie(): boolean {
    return this.representativeCompanyList.value.length > 0
  }

  isNoPortfolioVisible(): boolean {
    return !this.isDirectorshipVisible() && !this.isShareholdingVisible() && !this.isCorporateRepVisibie()
  }

  onCompanyClicked(companyId: string): void {
    this.router.push(`/sdnbhd/${companyId}`)
  }

  directorFirstLabel(): string {
    return this.language.isMalay() ? "Pengarah" : "Director"
  }

  directorSecondLabel(): string {
    return this.language.isMalay() ? "dalam Sdn Bhd berikut" : "in the following Sdn Bhd"
  }

  shareholderFirstLabel(): string {
    return this.language.isMalay() ? "Pemegang Saham" : "Shareholder"
  }

  shareholderSecondLabel(): string {
    return this.language.isMalay() ? "dalam Sdn Bhd berikut" : "in the following Sdn Bhd"
  }

  corporateRepFirstLabel(): string {
    return this.language.isMalay() ? "Wakil Korporat" : "Corporate Representative"
  }

  corporateRepSecondeLabel(): string {
    return this.language.isMalay() ? "Bagi Pihak" : "For"
  }

  emptyPortfolioLabel(): string {
    return this.language.isMalay()
      ? `Nampaknya anda belum
        <br />
        mempunyai Sdn Bhd lagi –`
      : `Looks like you have
        <br />
        no Sdn Bhd yet –`
  }

  emptyPortfolioSublabel(): string {
    return this.language.isMalay()
      ? `Pilih Sdn Bhd Baru atau Tukar kepada Kami untuk merasai
        <br />
        sistem iCompany yang lengkap.`
      : `Select a New Sdn Bhd or Switch to Us to experience the
        <br />
        full iCompany Systems.`
  }
}
