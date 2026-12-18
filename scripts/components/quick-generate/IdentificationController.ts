import { PaperOrientation, PaperSize } from "~/scripts/constants/Paper"
import { Director } from "~/scripts/models/Director"
import { User } from "~/scripts/models/User"
import { File as UploadedFile } from "~/scripts/models/File"
import { PropsIdentificationDocumentWatermark } from "~/scripts/props/PropsIdentificationDocumentWatermark"
import { PdfPaperUtil } from "~/scripts/utils/PdfPaper"

export class IdentificationController {
  props: any
  emitEvents: any

  isShowNric = ref<boolean>(false)
  isFetching = ref<boolean>(false)
  isDownloading = ref<boolean>(false)
  isUploading = ref<boolean>(false)

  downloadError = ref<string>("")

  nricDownloadPurpose = ref<string>("")
  nricDownloadTitle = ref<string>("")
  nricDownloadSubtitle = ref<string>("")

  frontUrl = ref<string>("")
  backUrl = ref<string | null>(null)

  previewVersion = ref<number>(0)

  uploadedFrontId = ref<string>("")
  uploadedBackId = ref<string>("")

  private uploadedFrontUrl = ref<string>("")
  private uploadedBackUrl = ref<string>("")

  identificationRef: any | null = null

  private objectUrls: string[] = []

  private fetchedKey: string = ""
  private fetchedFront: any = null
  private fetchedBack: any = null

  private requestVersion: number = 0

  private readonly blankImage: string = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"

  constructor(props: any, emitEvents: any) {
    this.props = props
    this.emitEvents = emitEvents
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

  resetIdentification(): void {
    this.requestVersion++

    this.clearObjectUrls()

    this.uploadedFrontId.value = ""
    this.uploadedBackId.value = ""

    this.uploadedFrontUrl.value = ""
    this.uploadedBackUrl.value = ""

    this.frontUrl.value = ""
    this.backUrl.value = null

    this.fetchedKey = ""
    this.fetchedFront = null
    this.fetchedBack = null

    this.downloadError.value = ""
    this.isShowNric.value = false
    this.isFetching.value = false
    this.isUploading.value = false

    this.previewVersion.value++
  }

  private normalizeIdentificationNumber(value: string | null | undefined): string {
    return String(value ?? "")
      .replace(/[\s-]/g, "")
      .toUpperCase()
  }

  private setIdentificationUrls(front: any, back: any = null): void {
    const frontUrl = this.resolveFileUrl(front)
    const backUrl = this.resolveFileUrl(back)

    this.frontUrl.value = frontUrl
    this.backUrl.value = backUrl && backUrl !== frontUrl ? backUrl : null
  }

  private cacheIdentification(key: string, front: any, back: any = null): void {
    if (key !== this.identificationKey) {
      return
    }

    this.setIdentificationUrls(front, back)

    if (!this.frontUrl.value && !this.backUrl.value) {
      return
    }

    this.fetchedKey = key
    this.fetchedFront = front
    this.fetchedBack = back

    this.previewVersion.value++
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

    // Manually uploaded identification
    if (this.isCustomIdentification) {
      return
    }

    const key = this.identificationKey
    const version = this.requestVersion

    // Provided identification files
    this.setIdentificationUrls(this.props.front, this.props.back)

    if (this.hasIdentification) {
      return
    }

    // Previously fetched identification
    if (this.fetchedKey === key) {
      this.setIdentificationUrls(this.fetchedFront, this.fetchedBack)
    }

    if (this.hasIdentification) {
      return
    }

    const fileId = this.props.fileId ?? ""
    const userId = this.props.userId ?? ""
    const companyId = this.props.companyId ?? ""
    const identificationNumber = this.normalizeIdentificationNumber(this.props.identificationNumber)

    this.isFetching.value = true

    try {
      // Fetch by file ID
      if (fileId) {
        await this.fetchIdentificationByFileId(fileId, key)
      }

      if (this.hasIdentification || version !== this.requestVersion) {
        return
      }

      // Fetch by user ID
      if (userId) {
        await this.fetchIdentificationByUserId(userId, key)
      }

      if (this.hasIdentification || version !== this.requestVersion) {
        return
      }

      // Fetch company directors
      if (companyId && identificationNumber) {
        await this.fetchIdentificationByCompanyId(companyId, identificationNumber, key)
      }
    } finally {
      if (version === this.requestVersion) {
        this.isFetching.value = false
      }
    }
  }

  onCloseNricClicked(): void {
    if (this.isDownloading.value || this.isUploading.value) {
      return
    }

    this.isShowNric.value = false
  }

  private async convertImageToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = () => {
        resolve(reader.result as string)
      }

      reader.onerror = () => {
        reject(reader.error)
      }

      reader.readAsDataURL(file)
    })
  }

  private async generatePreviewImage(file: File): Promise<string> {
    if (file.type !== "application/pdf") {
      return await this.convertImageToBase64(file)
    }

    const pdfjs = await import("pdfjs-dist")
    const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url")

    pdfjs.GlobalWorkerOptions.workerSrc = worker.default

    const buffer = await file.arrayBuffer()

    const pdf = await pdfjs.getDocument({
      data: new Uint8Array(buffer),
    }).promise

    try {
      const pageSizes: {
        width: number
        height: number
      }[] = []

      let totalHeight = 0
      let maxWidth = 0

      // Calculate combined PDF dimensions
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber)
        const viewport = page.getViewport({ scale: 1 })

        pageSizes.push({
          width: viewport.width,
          height: viewport.height,
        })

        totalHeight += viewport.height
        maxWidth = Math.max(maxWidth, viewport.width)
      }

      if (!maxWidth || !totalHeight) {
        throw new Error("Unable to determine PDF dimensions.")
      }

      const scale = Math.min(2, 2400 / maxWidth, 8000 / totalHeight)

      const combinedCanvas = document.createElement("canvas")
      const combinedContext = combinedCanvas.getContext("2d")

      if (!combinedContext) {
        throw new Error("Unable to create PDF preview.")
      }

      combinedCanvas.width = Math.ceil(maxWidth * scale)
      combinedCanvas.height = Math.ceil(totalHeight * scale)

      combinedContext.fillStyle = "#ffffff"
      combinedContext.fillRect(0, 0, combinedCanvas.width, combinedCanvas.height)

      let offsetY = 0

      // Render all PDF pages into a single image
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber)
        const viewport = page.getViewport({ scale })

        const canvas = document.createElement("canvas")
        const context = canvas.getContext("2d")

        if (!context) {
          throw new Error("Unable to render PDF page.")
        }

        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)

        const renderContext = {
          canvas,
          canvasContext: context,
          viewport,
        }

        await page.render(renderContext).promise

        const offsetX = (combinedCanvas.width - viewport.width) / 2

        combinedContext.drawImage(canvas, offsetX, offsetY, viewport.width, viewport.height)

        offsetY += pageSizes[pageNumber - 1].height * scale

        canvas.width = 0
        canvas.height = 0

        page.cleanup()
      }

      const result = combinedCanvas.toDataURL("image/jpeg", 0.95)

      combinedCanvas.width = 0
      combinedCanvas.height = 0

      if (!result || result === "data:,") {
        throw new Error("Unable to generate PDF preview.")
      }

      return result
    } finally {
      await pdf.destroy()
    }
  }

  async onUploadFile(event: Event, side: "front" | "back"): Promise<void> {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]

    if (!file) {
      return
    }

    if (this.isLoading) {
      return
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"]

    if (!allowedTypes.includes(file.type)) {
      this.downloadError.value = "Please upload a JPG, PNG, WEBP or PDF file."
      input.value = ""
      return
    }

    const version = this.requestVersion
    const fileRepository = useFileStore()

    this.isUploading.value = true
    this.downloadError.value = ""

    try {
      // Generate preview from the original file
      const imageUrl = await this.generatePreviewImage(file)

      if (version !== this.requestVersion) {
        return
      }

      // Verify image can be displayed
      const image = new Image()

      image.src = imageUrl

      await image.decode()

      if (version !== this.requestVersion) {
        return
      }

      // Upload original file
      const uploadedFile = new UploadedFile()

      await uploadedFile.uploadFile(file, fileRepository)

      if (version !== this.requestVersion) {
        return
      }

      if (!uploadedFile.id) {
        this.downloadError.value = "Unable to upload identification."
        input.value = ""
        return
      }

      // Update custom identification
      if (side === "front") {
        this.uploadedFrontId.value = uploadedFile.id
        this.uploadedFrontUrl.value = imageUrl
      }

      if (side === "back") {
        this.uploadedBackId.value = uploadedFile.id
        this.uploadedBackUrl.value = imageUrl
      }

      // Rebuild watermark component
      this.previewVersion.value++

      await nextTick()

      if (version !== this.requestVersion) {
        return
      }

      this.emitEvents("uploaded", this.getUploadedFiles())
    } catch (e) {
      console.error(e)

      if (version === this.requestVersion) {
        this.downloadError.value = "Unable to upload or preview identification."
        input.value = ""
      }
    } finally {
      if (version === this.requestVersion) {
        this.isUploading.value = false
      }
    }
  }

  getUploadedFiles(): {
    frontFileId: string | null
    backFileId: string | null
  } {
    return {
      frontFileId: this.uploadedFrontId.value || null,
      backFileId: this.uploadedBackId.value || null,
    }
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

      for (const item of response as any[]) {
        if (key !== this.identificationKey) {
          return
        }

        const director = new Director(item)

        const directorIdentification = this.normalizeIdentificationNumber(
          item.identification || item.identificationNumber || item.user?.detail?.identification
        )

        if (directorIdentification && directorIdentification !== identificationNumber) {
          continue
        }

        const existingDetail = item.user?.detail

        if (this.normalizeIdentificationNumber(existingDetail?.identification) === identificationNumber) {
          this.cacheIdentification(key, existingDetail?.verificationFile, existingDetail?.verificationFileAlt)

          if (this.hasIdentification) {
            return
          }
        }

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
      // Allow manual upload or empty document
    }
  }

  get identificationKey(): string {
    return JSON.stringify([
      this.props.fileId,
      this.props.userId,
      this.props.companyId,
      this.props.name,
      this.props.identificationType,
      this.normalizeIdentificationNumber(this.props.identificationNumber),
    ])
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

  get isCustomIdentification(): boolean {
    return !!this.uploadedFrontUrl.value || !!this.uploadedBackUrl.value
  }

  get effectiveFrontUrl(): string {
    if (this.isCustomIdentification) {
      return this.uploadedFrontUrl.value
    }

    return this.frontUrl.value || ""
  }

  get effectiveBackUrl(): string {
    if (this.isCustomIdentification) {
      return this.uploadedBackUrl.value
    }

    return this.backUrl.value || ""
  }

  get hasIdentification(): boolean {
    return !!this.effectiveFrontUrl || !!this.effectiveBackUrl
  }

  get isLoading(): boolean {
    return this.isDownloading.value || this.isFetching.value || this.isUploading.value
  }

  get isDownloadDisabled(): boolean {
    return this.isLoading
  }

  get identificationDocumentWatermarkProps(): PropsIdentificationDocumentWatermark {
    const front = this.effectiveFrontUrl
    const back = this.effectiveBackUrl

    return new PropsIdentificationDocumentWatermark(
      this.nricDownloadTitle.value,
      this.nricDownloadSubtitle.value,
      front || back || this.blankImage,
      front && back && front !== back ? back : null,
      this.nricDownloadPurpose.value,
      PaperOrientation.Portrait,
      PaperSize.A4
    )
  }
}
