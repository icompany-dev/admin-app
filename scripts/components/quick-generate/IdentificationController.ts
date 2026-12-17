import { PaperOrientation, PaperSize } from "~/scripts/constants/Paper"
import { Director } from "~/scripts/models/Director"
import { User } from "~/scripts/models/User"
import { PropsIdentificationDocumentWatermark } from "~/scripts/props/PropsIdentificationDocumentWatermark"
import { PdfPaperUtil } from "~/scripts/utils/PdfPaper"

export class IdentificationController {
  props: any

  isShowNric = ref<boolean>(false)
  isFetching = ref<boolean>(false)
  isDownloading = ref<boolean>(false)
  downloadError = ref<string>("")

  nricDownloadPurpose = ref<string>("")
  nricDownloadTitle = ref<string>("")
  nricDownloadSubtitle = ref<string>("")

  frontUrl = ref<string>("")
  backUrl = ref<string | null>(null)

  identificationRef: any | null = null

  private objectUrls: string[] = []

  private fetchedKey: string = ""
  private fetchedFront: any = null
  private fetchedBack: any = null

  private readonly blankImage: string = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"

  constructor(props: any) {
    this.props = props
  }

  setIdentificationRef(val: any): void {
    this.identificationRef = val
  }

  private resolveFileUrl(file: any): string {
    if (!file) {
      return ""
    }

    if (typeof file === "string") {
      return file.trim()
    }

    if (file instanceof Blob) {
      const url = URL.createObjectURL(file)

      this.objectUrls.push(url)

      return url
    }

    const source = file.url || file.fileUrl || file.downloadUrl || file.src || file.file?.url || file.file || ""

    if (typeof source === "string") {
      return source.trim()
    }

    if (source instanceof Blob) {
      return this.resolveFileUrl(source)
    }

    return ""
  }

  clearObjectUrls(): void {
    this.objectUrls.forEach((url) => {
      URL.revokeObjectURL(url)
    })

    this.objectUrls = []
  }

  private normalizeIdentificationNumber(value: string | null | undefined): string {
    return String(value ?? "")
      .replace(/[\s-]/g, "")
      .toUpperCase()
  }

  private setIdentificationUrls(front: any, back: any = null): void {
    const frontUrl = this.resolveFileUrl(front)
    const backUrl = this.resolveFileUrl(back)

    this.frontUrl.value = frontUrl || backUrl
    this.backUrl.value = frontUrl && backUrl && frontUrl !== backUrl ? backUrl : null
  }

  private cacheIdentification(key: string, front: any, back: any = null): void {
    this.setIdentificationUrls(front, back)

    if (!this.hasIdentification) {
      return
    }

    this.fetchedKey = key
    this.fetchedFront = front
    this.fetchedBack = back
  }

  async onOpenNricClicked(): Promise<void> {
    if (this.isLoading) {
      return
    }

    this.clearObjectUrls()

    this.nricDownloadTitle.value = this.props.title || this.props.name || ""
    this.nricDownloadSubtitle.value = this.props.subtitle || this.props.identificationNumber || ""
    this.nricDownloadPurpose.value = this.props.purpose ?? ""

    this.downloadError.value = ""
    this.isShowNric.value = true

    // 1. Provided identification files
    this.setIdentificationUrls(this.props.front, this.props.back)

    if (this.hasIdentification) {
      return
    }

    const fileId = this.props.fileId ?? ""
    const userId = this.props.userId ?? ""
    const companyId = this.props.companyId ?? ""
    const identificationNumber = this.normalizeIdentificationNumber(this.props.identificationNumber)

    const key = JSON.stringify([fileId, userId, companyId, identificationNumber])

    // 2. Previously fetched identification
    if (this.fetchedKey === key) {
      this.setIdentificationUrls(this.fetchedFront, this.fetchedBack)

      if (this.hasIdentification) {
        return
      }
    }

    this.isFetching.value = true

    try {
      // 3. Fetch by file ID
      if (fileId) {
        await this.fetchIdentificationByFileId(fileId, key)
      }

      if (this.hasIdentification) {
        return
      }

      // 4. Fetch by user ID
      if (userId) {
        await this.fetchIdentificationByUserId(userId, key)
      }

      if (this.hasIdentification) {
        return
      }

      // 5. Fetch company directors and match identification number
      console.log(companyId, identificationNumber)
      if (companyId && identificationNumber) {
        await this.fetchIdentificationByCompanyId(companyId, identificationNumber, key)
      }

      // Allow an empty document when no identification is found
    } finally {
      this.isFetching.value = false
    }
  }

  onCloseNricClicked(): void {
    if (this.isDownloading.value) {
      return
    }

    this.isShowNric.value = false
  }

  async onDownloadNricClicked(): Promise<void> {
    if (this.isDownloadDisabled) {
      return
    }

    if (!this.identificationRef) {
      return
    }

    this.isDownloading.value = true
    this.downloadError.value = ""

    try {
      await nextTick()

      const pages = await this.identificationRef.getPdfPages()

      if (!pages || pages.length === 0) {
        this.downloadError.value = "Unable to generate identification."
        return
      }

      const name = this.props.name || this.nricDownloadTitle.value || "Identification"
      const fileName = `${name} ${this.documentType}.pdf`

      await PdfPaperUtil.generatePdfFile(pages, 19, fileName, PaperSize.A4, PaperOrientation.Portrait)
    } catch (e) {
      console.error(e)
      this.downloadError.value = "Unable to download identification."
    } finally {
      this.isDownloading.value = false
    }
  }

  async fetchIdentificationByFileId(id: string, key: string): Promise<void> {
    try {
      const fileRepository = useFileStore()
      const response = await fileRepository.fetch(id)

      this.cacheIdentification(key, response)
    } catch (e) {
      // Continue to user ID fallback
    }
  }

  async fetchIdentificationByUserId(id: string, key: string): Promise<void> {
    try {
      const userRepository = useUserStore()
      const response = await userRepository.fetch(id)

      const user = new User(response)

      this.cacheIdentification(key, user.detail?.verificationFile, user.detail?.verificationFileAlt)
    } catch (e) {
      // Continue to company director fallback
    }
  }

  async fetchIdentificationByCompanyId(companyId: string, identificationNumber: string, key: string): Promise<void> {
    try {
      const directorRepository = useDirectorStore()
      const userRepository = useUserStore()

      const response = await directorRepository.fetchAllForCompany(companyId)

      for (const item of response) {
        const director = new Director(item)

        const directorIdentification = this.normalizeIdentificationNumber(
          item.identification || item.user?.detail?.identification
        )

        if (directorIdentification && directorIdentification !== identificationNumber) {
          continue
        }

        // Check existing registered user details
        const existingDetail = item.user?.detail

        if (this.normalizeIdentificationNumber(existingDetail?.identification) === identificationNumber) {
          this.cacheIdentification(key, existingDetail?.verificationFile, existingDetail?.verificationFileAlt)

          if (this.hasIdentification) {
            return
          }
        }

        // Fetch registered user if required
        try {
          const userResponse = await director.getRegisteredUser(userRepository)
          const user = new User(userResponse)

          const userIdentification = this.normalizeIdentificationNumber(user.detail?.identification)

          if (userIdentification !== identificationNumber) {
            continue
          }

          this.cacheIdentification(key, user.detail?.verificationFile, user.detail?.verificationFileAlt)

          if (this.hasIdentification) {
            return
          }
        } catch (e) {
          // Continue checking remaining directors
        }
      }
    } catch (e) {
      // Allow document generation without identification
    }
  }

  get isPassport(): boolean {
    return this.props.identificationType?.toLowerCase() === "passport"
  }

  get identificationIcon(): string {
    return this.isPassport ? "fa-passport" : "fa-address-card"
  }

  get documentType(): string {
    return this.isPassport ? "Passport" : "MYKAD"
  }

  get hasIdentification(): boolean {
    return this.frontUrl.value.length > 0
  }

  get isLoading(): boolean {
    return this.isDownloading.value || this.isFetching.value
  }

  get isDownloadDisabled(): boolean {
    return this.isLoading
  }

  get identificationDocumentWatermarkProps(): PropsIdentificationDocumentWatermark {
    return new PropsIdentificationDocumentWatermark(
      this.nricDownloadTitle.value,
      this.nricDownloadSubtitle.value,
      this.frontUrl.value || this.blankImage,
      this.backUrl.value,
      this.nricDownloadPurpose.value,
      PaperOrientation.Portrait,
      PaperSize.A4
    )
  }
}
