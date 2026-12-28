import type { PropsResignAsDirector } from "~/scripts/props/PropsResignAsDirector"
import { BaseDrawerController } from "./BaseDrawerController"
import { Director } from "~/scripts/models/Director"
import { SignatureGroup, SignatureGroupTarget } from "~/scripts/models/SignatureGroup"
import { StringUtil } from "~/scripts/utils/String"
import { Error } from "~/scripts/library/Error"
import { ObjectUtil } from "~/scripts/utils/Object"
import { SignatureItem } from "~/scripts/types/SignatureItem"
import { DocumentScaler } from "~/scripts/library/DocumentScaler"
import { PaperOrientation, PaperSize } from "~/scripts/constants/Paper"
import { Toast } from "~/scripts/library/Toast"
import { CompanyDirectorResignation } from "~/scripts/models/CompanyDirectorResignation"
import { CompanyConstants } from "~/scripts/constants/Company"
import { PdfPaperUtil } from "~/scripts/utils/PdfPaper"
import { File as UploadedFile } from "~/scripts/models/File"
import { Form } from "~/scripts/models/Form"
import { DirectorResignation } from "~/scripts/types/application-completed-notices/DirectorResignation"

export class ResignAsDirectorController extends BaseDrawerController {
  companyId: Ref<string> = ref<string>("")
  director: Ref<Director> = ref<Director>(new Director())

  signatureGroups: Ref<SignatureGroup[]> = ref<SignatureGroup[]>([])

  includeSignature: Ref<boolean> = ref<boolean>(false)
  isNotifyViaEmail: Ref<boolean> = ref<boolean>(false)
  documentDate: Ref<string> = ref<string>("")
  effectiveDate: Ref<string> = ref<string>("")

  isUpdating: Ref<boolean> = ref<boolean>(false)

  isDocumentEnlarged: Ref<boolean> = ref<boolean>(false)

  noticeRef: any | null = null
  documentContainerRef: any | null = null
  documentRef: any | null = null

  containerStyle: Ref<string> = ref<string>("")

  constructor(props: PropsResignAsDirector, emitEvents: any) {
    super(emitEvents)

    this.setDataFromProps(props)
  }

  setNoticeRef(noticeRef: any): void {
    this.noticeRef = noticeRef
  }

  setDocumentContainerRef(documentContainerRef: any): void {
    this.documentContainerRef = documentContainerRef

    this.containerStyle.value = this.documentContainerStyle
  }

  setDocumentRef(documentRef: any): void {
    this.documentRef = documentRef
  }

  async setDataFromProps(props: PropsResignAsDirector): Promise<void> {
    this.director.value = new Director(props.director)

    if (props.companyId !== this.companyId.value) {
      this.companyId.value = props.companyId
      await this.fetchSignatures()
    }
  }

  resetValues(): void {
    this.director.value = new Director()
    this.isDocumentEnlarged.value = false
    this.isUpdating.value = false
    this.isNotifyViaEmail.value = false
    this.includeSignature.value = false
    this.documentDate.value = ""
    this.effectiveDate.value = ""

    if (this.noticeRef) {
      let signatureItem = this.includeSignature.value ? this.signatureItem : this.emptySignatureItem
      this.noticeRef.overrideSignatureItem(signatureItem)
      this.noticeRef.overrideDocumentDate(this.documentDate.value)
    }
  }

  async fetchSignatures(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.companyId.value)) {
      return
    }

    this.signatureGroups.value = []

    try {
      let repository = useSignatureStore()
      let response = await repository.fetchByGroup(this.companyId.value, "director")

      if (!response) {
        return
      }

      let signatureGroups = response.map((d: any) => {
        return new SignatureGroup(d)
      })

      if (signatureGroups.length <= 0) {
        return
      }

      let orderedSignatureGroups = ObjectUtil.sort<SignatureGroup>(signatureGroups, "createdAt", "desc")

      this.signatureGroups.value = orderedSignatureGroups
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForFetchAll()
        error.handle()
      }
    }
  }

  onIncludeSignatureClicked(): void {
    this.includeSignature.value = !this.includeSignature.value

    let signatureItem = this.includeSignature.value ? this.signatureItem : this.emptySignatureItem

    if (!this.noticeRef) {
      return
    }

    this.noticeRef.overrideSignatureItem(signatureItem)
  }

  onDocumentDateChanged(): void {
    if (!this.noticeRef) {
      return
    }

    this.noticeRef.overrideDocumentDate(this.documentDate.value)
  }

  async onMagnifyingGlassClicked(): Promise<void> {
    this.isDocumentEnlarged.value = !this.isDocumentEnlarged.value

    await nextTick()

    this.containerStyle.value = this.documentContainerStyle
  }

  async onGenerateLetter(applicationId: string): Promise<void> {
    if (!this.noticeRef) {
      return
    }

    let pdfPages = await this.noticeRef.getPdfPages()

    if (pdfPages.length <= 0) {
      return
    }

    let filename = `Letter of Resignation - ${this.director.value.name.toUpperCase()}.pdf`
    let blob = await PdfPaperUtil.getPdfBlob(pdfPages, 19, filename, PaperSize.A4, PaperOrientation.Portrait)

    let file = new File([blob], filename, { type: "application/pdf" })
    let uploadedFile = new UploadedFile()
    uploadedFile.name = filename
    await uploadedFile.uploadFile(file, useFileStore())

    let dayjs = useDayjs()
    let form = new Form()
    form.companyId = this.companyId.value
    form.documentDate = dayjs(this.documentDate.value).format("YYYY-MM-DD")
    form.fileId = uploadedFile.id
    form.type = "business_detail"
    form.formTypeId = "49563f7f-ab5e-11f1-a76b-42010a8c0003"
    form.applicationTargetType = CompanyConstants.TARGET_DIRECTOR_RESIGNATION
    form.applicationTargetId = applicationId
    await form.create(useFormStore())

    let response = await fetch(form.file?.url ?? "")
    if (!response.ok) {
      return
    }

    let pdfBlob = await response.blob()
    const blobUrl = window.URL.createObjectURL(pdfBlob)
    const link = document.createElement("a")
    link.href = blobUrl
    link.setAttribute("download", file.name)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(blobUrl)
  }

  async onProceedClicked(): Promise<void> {
    if (this.isUpdating.value || !this.noticeRef) {
      return
    }

    this.isUpdating.value = true

    try {
      // 1. add new application for resignation of director
      let application = this.noticeRef.getData()
      await application.create(useCompanyDirectorResignationStore())

      // 2. Add signature
      if (this.includeSignature.value && this.signatureGroup !== null) {
        let newSignatureGroup = new SignatureGroup(this.signatureGroup)
        newSignatureGroup.id = ""
        newSignatureGroup.target = new SignatureGroupTarget(
          application.id,
          CompanyConstants.TARGET_DIRECTOR_RESIGNATION
        )
        await newSignatureGroup.createWithExisting(useSignatureStore())
      }

      // 2.a Generate Letter
      await this.onGenerateLetter(application.id)

      // 3. complete the service without the notification
      let repository = useCompanyStore()
      await repository.postService(CompanyConstants.TARGET_DIRECTOR_RESIGNATION, application.id, false)

      if (this.isNotifyViaEmail.value) {
        let time = useLocalTime()
        let noticeDetailForDirectorResign = new DirectorResignation()
        noticeDetailForDirectorResign.directorEmail = this.director.value.email
        noticeDetailForDirectorResign.directorName = this.director.value.name
        noticeDetailForDirectorResign.effectiveDate = time.formatDateOnlyFull(this.effectiveDate.value)

        this.emitEvents("sendEmail", noticeDetailForDirectorResign)
      }

      this.emitEvents("removed")

      let toastTitle = this.language.isMalay()
        ? "Pengarah telah dikeluarkan dari Badan Pengarah."
        : "The Director is removed from the Board of Directors."
      let toastMessage = this.language.isMalay()
        ? "Surat Perletakan Jawatan telah dijana dan disimpan di dalam Dokumen Syarikat."
        : "The Letter of Resignation is generated and stored in the Company Documents."
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()

      this.hide()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUpdating.value = false
    }
  }

  get drawerTitle(): string {
    return this.language.isMalay() ? `Letak Jawatan sebagai Pengarah` : `Resignation as Director`
  }

  get directorsSignature(): SignatureGroup[] {
    if (StringUtil.isNullOrEmpty(this.director.value.id)) {
      return []
    }

    return this.signatureGroups.value.filter((sg: SignatureGroup) => {
      return sg.group?.id === this.director.value.id
    })
  }

  get signatureGroup(): SignatureGroup | null {
    if (this.directorsSignature.length <= 0) {
      return null
    }

    return this.directorsSignature[0]
  }

  get emptySignatureItem(): SignatureItem {
    return new SignatureItem(
      null,
      false,
      false,
      false,
      this.director.value.name,
      this.director.value.email,
      "Director",
      true
    )
  }

  get signatureItem(): SignatureItem {
    let hasSigned = !StringUtil.isNullOrEmpty(this.signatureGroup?.signature?.url ?? "")
    return new SignatureItem(
      this.signatureGroup?.signature?.url ?? "",
      hasSigned,
      false,
      false,
      this.director.value.name,
      this.director.value.email,
      "Director",
      true
    )
  }

  get canIncludeSignature(): boolean {
    return this.signatureGroup !== null
  }

  get signatureLabel(): string {
    return this.language.isMalay() ? "Sertakan Tandatangan" : "Include Signature"
  }

  get documentDateLabel(): string {
    return this.language.isMalay() ? "Tarikh Notis" : "Notice Date"
  }

  get effectiveDateLabel(): string {
    return this.language.isMalay() ? "Effective Date" : "Effective Date"
  }

  get notifyViaEmailCompleted(): string {
    return this.language.isMalay() ? "Maklumkan melalui Emel" : "Notify via Email on Complete"
  }

  get canProceed(): boolean {
    return !StringUtil.isNullOrEmpty(this.documentDate.value) && !StringUtil.isNullOrEmpty(this.effectiveDate.value)
  }

  get paperHeightInPx(): number {
    return (297 / 25.4) * 96
  }

  get paperWidthInPx(): number {
    return (210 / 25.4) * 96
  }

  get documentScale(): number {
    if (this.isDocumentEnlarged.value) {
      return 1
    }

    if (!this.documentContainerRef) {
      let documentScaler = new DocumentScaler(PaperOrientation.Portrait)
      return documentScaler.scaleFactor
    }

    let documentContainer = this.documentContainerRef as HTMLDivElement
    let containerHeight = documentContainer.offsetHeight
    let containerWidth = documentContainer.offsetWidth

    let pageHeight = containerHeight
    let pageWidth = containerWidth

    if (pageHeight >= this.paperHeightInPx && pageWidth >= this.paperWidthInPx) {
      return 1
    }

    let scaleFactor = 1
    if (pageHeight < this.paperHeightInPx) {
      scaleFactor = pageHeight / this.paperHeightInPx
    } else {
      scaleFactor = pageWidth / this.paperWidthInPx
    }

    return scaleFactor
  }

  get documentContainerStyle(): string {
    let scale = this.documentScale

    return `transform: scale(${scale})`
  }
}
