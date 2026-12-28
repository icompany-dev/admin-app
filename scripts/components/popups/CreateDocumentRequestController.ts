import { File as UploadedFile } from "~/scripts/models/File"
import { Error } from "~/scripts/library/Error"
import { SelectOption } from "~/scripts/types/SelectOption"
import { BasePopupController } from "./BasePopupController"
import { PopupTitles, PopupTitlesBm } from "~/scripts/constants/Popups"
import type { PropsCreateNewDocumentRequest } from "~/scripts/props/PropsCreateNewDocumentRequest"
import { PropsPopup } from "~/scripts/props/PropsPopup"
import { DragAndDropFile } from "~/scripts/library/DragAndDropFile"
import { Toast } from "~/scripts/library/Toast"
import { CompanyDocumentRequest } from "~/scripts/models/CompanyDocumentRequest"
import { CompanyDocumentRequestItem } from "~/scripts/models/CompanyDocumentRequestItem"
import { Company } from "~/scripts/models/Company"
import { StringUtil } from "~/scripts/utils/String"
import { EmitMessages } from "~/scripts/constants/EmitMessages"

export class CreateDocumentRequestController extends BasePopupController {
  companyId: Ref<string> = ref<string>("")
  companies: Ref<Company[]> = ref<Company[]>([])
  searchTextCompany: Ref<string> = ref<string>("")

  isRequestCtc: Ref<boolean> = ref<boolean>(true)
  companyDocumentRequest = ref<CompanyDocumentRequest>(new CompanyDocumentRequest())

  fileInputRef: any | null = null
  dropZoneRef: any | null = null

  dragAndDropFile = ref<DragAndDropFile>(new DragAndDropFile(null))

  files: Ref<File[]> = ref<File[]>([])
  uploadedFiles = ref<UploadedFile[]>([])

  canUploadImage: Ref<boolean> = ref<boolean>(true)
  canUploadPdf: Ref<boolean> = ref<boolean>(true)

  isSubmitting: Ref<boolean> = ref<boolean>(false)
  isDragEnter: Ref<boolean> = ref<boolean>(false)
  isFetchingCompanies: Ref<boolean> = ref<boolean>(false)

  maxSize: number = 10 * 1024 * 1024

  constructor(props: PropsCreateNewDocumentRequest, emitEvents: any) {
    super(emitEvents)

    this.companyId.value = props.companyId

    this.fetchCompanies()
  }

  setFileInputRef(fileInputRef: any): void {
    this.fileInputRef = fileInputRef
  }

  setDropZoneRef(dropZoneRef: any): void {
    this.dropZoneRef = dropZoneRef

    if (this.dropZoneRef) {
      this.dragAndDropFile.value.dropTarget = this.dropZoneRef as HTMLElement

      this.removeEventListeners()
      this.addEventListeners()
    }
  }

  async fetchCompanies(): Promise<void> {
    if (this.isFetchingCompanies.value) {
      return
    }

    this.companies.value = []

    try {
      this.isFetchingCompanies.value = true
      let repository = useCompanyStore()

      let response = await repository.fetchCompact("take_all=1")
      this.companies.value = response.map((c: any) => {
        return new Company(c)
      })
    } catch (e) {
      this.companies.value = []
    } finally {
      this.isFetchingCompanies.value = false
    }
  }

  async onSelected(companyId: string): Promise<void> {
    this.companyId.value = companyId
  }

  onSearchCompany(searchText: string): void {
    this.searchTextCompany.value = searchText
  }

  onPropsChange(props: PropsCreateNewDocumentRequest): void {
    this.companyId.value = props.companyId
  }

  onUploadClicked(): void {
    if (!this.fileInputRef) {
      return
    }

    this.fileInputRef.click()
  }

  handleFileSelected(event: Event): void {
    const eventFileInput = event.target as HTMLInputElement
    if (!eventFileInput.files || eventFileInput.files.length <= 0) {
      return
    }

    this.files.value = this.files.value.concat(Array.from(eventFileInput.files))

    this.postFileSelection()
  }

  postFileSelection(): void {
    try {
      if (!this.areAllBelow10MB) {
        let error = new Error()
        error.setForFileTooBig()
        error.message = this.language.isMalay()
          ? "Saiz fail mesti kurang dari 10MB."
          : "File size must be less than 10MB."
        throw error
      }

      if (!this.areCorrectFileTypes) {
        let error = new Error()
        error.setForIncorrectFileTypeImageAndPdf()
        throw error
      }

      this.uploadedFiles.value = this.files.value.map((f: File) => {
        let uploadedFile = new UploadedFile()
        uploadedFile.name = f.name
        return uploadedFile
      })
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForFailedUpload()
        error.handle()
      }
    }
  }

  async onProceedClicked(): Promise<void> {
    if (this.isSubmitting.value) {
      return
    }

    await this.createDocumentRequest()

    this.hide()
  }

  async createDocumentRequest(): Promise<void> {
    if (this.isSubmitting.value) {
      return
    }

    try {
      this.isSubmitting.value = true

      if (!this.areAllBelow10MB) {
        let error = new Error()
        error.setForFileTooBig()
        throw error
      }

      if (!this.areCorrectFileTypes) {
        let error = new Error()
        error.setForIncorrectFileTypeImageAndPdf()
        throw error
      }

      let promises: any[] = []
      this.uploadedFiles.value.forEach((d: UploadedFile, index: number) => {
        let file = this.files.value[index] ?? null

        if (!file) {
          return
        }

        promises.push(d.uploadFile(file, useFileStore()))
      })

      await Promise.all(promises)

      let newRequestItems = this.uploadedFiles.value.map((f: UploadedFile) => {
        let newItem = new CompanyDocumentRequestItem()
        newItem.documentName = f.name
        newItem.iCompanyFileId = f.id
        newItem.uploadedFileId = f.id

        return newItem
      })

      this.companyDocumentRequest.value.companyId = this.companyId.value
      this.companyDocumentRequest.value.isCtcRequired = this.isRequestCtc.value
      this.companyDocumentRequest.value.items = newRequestItems

      await this.companyDocumentRequest.value.create(useCompanyDocumentRequestStore())

      this.emitEvents(EmitMessages.PROCEED)

      let toastTitle = this.language.isMalay() ? "Permohonan Baharu ditambah" : "New Application is Added"
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.hide()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForFailedUpload()
        error.handle()
      }
    } finally {
      this.isSubmitting.value = false
      this.files.value = []
      this.uploadedFiles.value = []
    }
  }

  filenameFor(index: number): string {
    let file = this.files.value[index] ?? null

    if (!file) {
      return ""
    }

    return file.name
  }

  documentNameFor(index: number): string {
    let uploadedFile = this.uploadedFiles.value[index] ?? null
    if (!uploadedFile) {
      return ""
    }

    return uploadedFile.name
  }

  onDocumentNameInput(index: number, event: Event): void {
    let uploadedFile = this.uploadedFiles.value[index] ?? null
    if (!uploadedFile) {
      return
    }

    let target = event.target as HTMLInputElement
    uploadedFile.name = target.value
  }

  onRemove(index: number): void {
    this.uploadedFiles.value.splice(index, 1)
    this.files.value.splice(index, 1)
  }

  addEventListeners(): void {
    if (!this.dropZoneRef) {
      return
    }

    this.dropZoneRef = this.dropZoneRef as HTMLElement

    this.dropZoneRef.addEventListener("dragenter", this.handleDragEnter.bind(this), false)
    this.dropZoneRef.addEventListener("dragover", this.handleDragEnter.bind(this), false)
    this.dropZoneRef.addEventListener("dragleave", this.handleDragLeave.bind(this), false)
    this.dropZoneRef.addEventListener("drop", this.handleDrop.bind(this), false)
  }

  removeEventListeners(): void {
    if (!this.dropZoneRef) {
      return
    }

    this.dropZoneRef = this.dropZoneRef as HTMLElement

    this.dropZoneRef.removeEventListener("dragenter", this.handleDragEnter.bind(this), false)
    this.dropZoneRef.removeEventListener("dragover", this.handleDragEnter.bind(this), false)
    this.dropZoneRef.removeEventListener("dragleave", this.handleDragLeave.bind(this), false)
    this.dropZoneRef.removeEventListener("drop", this.handleDrop.bind(this), false)
  }

  preventDefaults(e: Event): void {
    this.dragAndDropFile.value.preventDefaults(e)
  }

  handleDragEnter(e: DragEvent): void {
    this.dragAndDropFile.value.handleDragEnter(e)
    this.isDragEnter.value = true
  }

  handleDragLeave(e: DragEvent): void {
    this.dragAndDropFile.value.handleDragLeave(e)
    this.isDragEnter.value = false
  }

  async handleDrop(e: DragEvent): Promise<void> {
    this.dragAndDropFile.value.handleDrop(e)

    if (!this.dragAndDropFile.value.files) {
      this.isDragEnter.value = false
      return
    }

    this.files.value = this.files.value.concat(Array.from(this.dragAndDropFile.value.files))

    this.postFileSelection()
    this.isDragEnter.value = false
  }

  //getters
  get areAllBelow10MB(): boolean {
    return this.files.value.every((f: File) => {
      return f.size <= this.maxSize
    })
  }

  get areCorrectFileTypes(): boolean {
    return this.files.value.every((f: File) => {
      const type = f.type

      if (this.canUploadImage && type.startsWith("image/")) {
        return true
      }

      if (this.canUploadPdf && type === "application/pdf") {
        return true
      }

      return false
    })
  }

  get title(): string {
    return this.language.isMalay() ? PopupTitlesBm.ImportantNotice : PopupTitles.ImportantNotice
  }

  get heading(): string {
    if (this.language.isMalay()) {
      return `Terbitkan Permohonan Dokumen`
    }

    return `Create Document Requests`
  }

  get instructions(): string {
    return this.language.isMalay()
      ? "Letakkan fail anda di sini atau klik untuk layar."
      : "Drop your files here or click to browse."
  }

  get cta(): string {
    if (this.language.isMalay()) {
      return `
        Ingin teruskan?
      `
    }

    return `
      Would you like to continue?
    `
  }

  get fileToAccept(): string {
    let filesType: string[] = []

    if (this.canUploadImage.value) {
      filesType.push("image/*")
    }

    if (this.canUploadPdf.value) {
      filesType.push(".pdf")
    }

    return filesType.join(", ")
  }

  get anyFileAdded(): boolean {
    return this.uploadedFiles.value.length > 0
  }

  get isProceedDisabled(): boolean {
    return StringUtil.isNullOrEmpty(this.companyId.value) || !this.anyFileAdded
  }

  get uploadedFilenameLabel(): string {
    return this.language.isMalay() ? "Nama Fail Asal" : "Original Filename"
  }

  override get popupProps(): PropsPopup {
    let props = new PropsPopup(
      this.title,
      this.heading,
      this.cta,
      this.isCompliance.value,
      this.hasCta.value,
      this.hasActionButtons.value
    )

    props.cssClass = "upload-document"

    return props
  }

  get requestCtcLabel(): string {
    return this.language.isMalay() ? "Tetapkan sebagai Permohonan CTC" : "Set as Request CTC"
  }

  get selectedCompanyName(): string {
    let matched =
      this.companies.value.find((c: Company) => {
        return c.id === this.companyId.value
      }) ?? null

    return matched?.name ?? "(Select a Company)"
  }

  get companyOptions(): SelectOption[] {
    return this.companies.value
      .filter((c: Company) => {
        if (!StringUtil.isNullOrEmpty(this.searchTextCompany.value)) {
          return StringUtil.contains(c.name, this.searchTextCompany.value)
        }

        return true
      })
      .map((c: Company) => {
        return new SelectOption(c.id, c.id, c.name)
      })
  }

  get companyLabel(): string {
    return this.language.isMalay() ? "Pilih Syarikat:" : "Select a Company:"
  }
}
