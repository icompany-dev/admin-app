import { File as UploadedFile } from "~/scripts/models/File"
import { Form } from "~/scripts/models/Form"
import { FormType } from "~/scripts/models/FormType"
import { Error } from "~/scripts/library/Error"
import { SelectOption } from "~/scripts/types/SelectOption"
import { BasePopupController } from "./BasePopupController"
import { PopupTitles, PopupTitlesBm } from "~/scripts/constants/Popups"
import type { PropsUploadDocument } from "~/scripts/props/PropsUploadDocument"
import { PropsPopup } from "~/scripts/props/PropsPopup"
import { DragAndDropFile } from "~/scripts/library/DragAndDropFile"
import { Filter } from "~/scripts/library/Filter"
import { Toast } from "~/scripts/library/Toast"

export class UploadDocumentController extends BasePopupController {
  companyId: Ref<string> = ref<string>("")

  fileInputRef: any | null = null
  dropZoneRef: any | null = null

  dragAndDropFile = ref<DragAndDropFile>(new DragAndDropFile(null))

  files: Ref<File[]> = ref<File[]>([])
  uploadedFiles = ref<UploadedFile[]>([])
  forms = ref<Form[]>([])

  canUploadImage: Ref<boolean> = ref<boolean>(false)
  canUploadPdf: Ref<boolean> = ref<boolean>(false)
  canUploadOnlyOne: Ref<boolean> = ref<boolean>(false)

  isUploading: Ref<boolean> = ref<boolean>(false)
  isDragEnter: Ref<boolean> = ref<boolean>(false)

  maxSize: number = 10 * 1024 * 1024

  formTypes = ref<FormType[]>([])

  constructor(props: PropsUploadDocument, emitEvents: any) {
    super(emitEvents)

    this.companyId.value = props.companyId
    this.canUploadImage.value = props.canUploadImage
    this.canUploadPdf.value = props.canUploadPdf
    this.canUploadOnlyOne.value = props.canUploadOnlyOne

    this.fetchFormTypes()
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

  async fetchFormTypes(): Promise<void> {
    try {
      let repository = useFormTypeStore()
      let filter = new Filter()
      filter.takeAll = true

      let response = await repository.fetchAll(filter)
      this.formTypes.value = response.data.map((d: any) => {
        return new FormType(d)
      })
    } catch (e) {
      this.formTypes.value = []
    }
  }

  onPropsChange(props: PropsUploadDocument): void {
    this.companyId.value = props.companyId
    this.canUploadImage.value = props.canUploadImage
    this.canUploadPdf.value = props.canUploadPdf
    this.canUploadOnlyOne.value = props.canUploadOnlyOne
  }

  onUploadClicked(): void {
    if (!this.fileInputRef) {
      return
    }

    if (this.files.value.length >= 1 && this.canUploadOnlyOne.value) {
      let toastTitle = this.language.isMalay() ? "Sila pilih SATU (1) fail sahaja." : "Please select ONE (1) file."
      let toastMessage = this.language.isMalay()
        ? "Pilihan anda akan menggantikan yang sedia ada."
        : "This selection will replace the previous file."
      let toast = new Toast(toastTitle, toastMessage)
      toast.warning()
    }

    this.fileInputRef.click()
  }

  handleFileSelected(event: Event): void {
    const eventFileInput = event.target as HTMLInputElement
    if (!eventFileInput.files || eventFileInput.files.length <= 0) {
      return
    }

    if (!this.canUploadOnlyOne.value) {
      this.files.value = this.files.value.concat(Array.from(eventFileInput.files))
    } else {
      let files: File[] = Array.from(eventFileInput.files)

      if (files.length <= 0) {
        return
      }

      if (files.length > 1) {
        let toastTitle = this.language.isMalay() ? "Sila pilih SATU (1) fail sahaja." : "Please drop only ONE (1) file."
        let toast = new Toast(toastTitle, "")
        toast.warning()

        return
      }
      this.files.value = [files[0]]
    }

    this.postFileSelection()
  }

  postFileSelection(): void {
    try {
      if (!this.areAllBelow2MB) {
        let error = new Error()
        error.setForFileTooBig()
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

      this.forms.value = this.files.value.map((f: File) => {
        let newForm = new Form()

        newForm.companyId = this.companyId.value
        newForm.status = "active"
        newForm.type = "business_detail"
        return newForm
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
    if (this.isUploading.value) {
      return
    }

    await this.uploadFiles()

    this.hide()
  }

  async uploadFiles(): Promise<void> {
    if (this.isUploading.value) {
      return
    }

    try {
      this.isUploading.value = true

      if (!this.areAllBelow2MB) {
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

      promises = []
      this.forms.value.forEach((f: Form, index: number) => {
        let uploadedFile = this.uploadedFiles.value[index] ?? null
        if (!uploadedFile) {
          return
        }

        f.companyId = this.companyId.value
        f.status = "active"
        f.fileId = uploadedFile.id

        promises.push(f.create(useFormStore()))
      })

      await Promise.all(promises)

      let toastTitle = this.language.isMalay()
        ? `Fail anda telah dimuat naik.`
        : `Your file${this.files.value.length > 1 ? "s have" : " has"} been uploaded.`
      let toastMessage = this.language.isMalay()
        ? "Fail ini boleh dimuat turun di muka Dokumen Syarikat"
        : `${this.files.value.length > 1 ? "They" : "It"} can be downloaded from the list of Company Documents`
      let toast = new Toast(toastTitle, toastMessage)
      toast.success()

      this.emitEvents("proceed", this.uploadedFiles.value)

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
      this.isUploading.value = false
      this.files.value = []
      this.uploadedFiles.value = []
      this.forms.value = []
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

  onNoOfPagesChanged(form: Form): void {
    if (form.noOfPages <= 0) {
      let error = new Error()
      error.title = this.language.isMalay()
        ? "Jumlah muka surat mesti sekurang-kurangnya 1."
        : "No of Pages must be at least 1."
      error.type = Error.ERROR_TYPE_API
      error.handle()

      form.noOfPages = 1
    }
  }

  onRemove(index: number): void {
    this.forms.value.splice(index, 1)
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

    if (this.files.value.length > 0 && this.canUploadOnlyOne.value) {
      let toastTitle = this.language.isMalay()
        ? "Sila keluarkan fail yang telah dipilih untuk memilih fail baharu."
        : "Please remove the current selected file to drop a different file."
      let toast = new Toast(toastTitle, "")
      toast.warning()
      return
    }

    if (!this.dragAndDropFile.value.files) {
      this.isDragEnter.value = false
      return
    }

    if (!this.canUploadOnlyOne.value) {
      this.files.value = this.files.value.concat(Array.from(this.dragAndDropFile.value.files))
    } else {
      let files: File[] = Array.from(this.dragAndDropFile.value.files)

      if (files.length <= 0) {
        return
      }

      if (files.length > 1) {
        let toastTitle = this.language.isMalay() ? "Sila pilih SATU (1) fail sahaja." : "Please drop only ONE (1) file."
        let toast = new Toast(toastTitle, "")
        toast.warning()

        return
      }
      this.files.value = [files[0]]
    }

    this.postFileSelection()
    this.isDragEnter.value = false
  }

  //getters
  get areAllBelow2MB(): boolean {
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

  get documentTypes(): SelectOption[] {
    return this.formTypes.value.map((d: FormType) => {
      return new SelectOption(d.id, d.id, this.language.isMalay() ? (d.nameBm ?? d.name) : (d.name ?? ""))
    })
  }

  get title(): string {
    return this.language.isMalay() ? PopupTitlesBm.ImportantNotice : PopupTitles.ImportantNotice
  }

  get heading(): string {
    if (this.language.isMalay()) {
      return `Muat Naik Dokumen`
    }

    return `Upload Documents`
  }

  get instructions(): string {
    if (this.canUploadOnlyOne.value) {
      if (this.files.value.length > 0) {
        return this.language.isMalay()
          ? "Anda telah memilih satu fail. Sila keluarkan untuk membuat pilihan lain."
          : "You have selected one file. Please remove the selection to pick another."
      }

      return this.language.isMalay()
        ? "Letakkan fail anda di sini atau klik untuk layar. Anda hanya boleh muat naik SATU fail."
        : "Drop ONE (1) file here or click to browse. You can only upload ONE file."
    }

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
    return this.files.value.length > 0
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

  get isDisableDragAndDrop(): boolean {
    return this.files.value.length > 0 && this.canUploadOnlyOne.value
  }
}
