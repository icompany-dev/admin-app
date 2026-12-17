import { AdminEmail, EmailAttachment } from "~/scripts/models/AdminEmail"
import { BaseDrawerController } from "./BaseDrawerController"
import type { PropsSendEmail } from "~/scripts/props/PropsSendEmail"
import { StringUtil } from "~/scripts/utils/String"
import { DragAndDropFile } from "~/scripts/library/DragAndDropFile"
import { File as UploadedFile } from "~/scripts/models/File"
import { Error } from "~/scripts/library/Error"
import { Toast } from "~/scripts/library/Toast"

export class SendEmailController extends BaseDrawerController {
  adminEmail: Ref<AdminEmail> = ref<AdminEmail>(new AdminEmail())

  recipientEmail: Ref<string> = ref<string>("")

  directorEmails: Ref<string[]> = ref<string[]>([])
  shareholderEmails: Ref<string[]> = ref<string[]>([])

  isAddCc: Ref<boolean> = ref<boolean>(false)
  ccEmail: Ref<string> = ref<string>("")
  ccEmails: Ref<string[]> = ref<string[]>([])

  isAddBcc: Ref<boolean> = ref<boolean>(false)
  bccEmail: Ref<string> = ref<string>("")
  bccEmails: Ref<string[]> = ref<string[]>(["dev@icompany.my", "asyraq@icompany.my"])

  fileInputRef: any | null = null
  dropZoneRef: any | null = null

  dragAndDropFile = ref<DragAndDropFile>(new DragAndDropFile(null))

  files: Ref<File[]> = ref<File[]>([])
  uploadedFiles = ref<UploadedFile[]>([])

  isUploading: Ref<boolean> = ref<boolean>(false)
  isDragEnter: Ref<boolean> = ref<boolean>(false)

  isSendingEmail: Ref<boolean> = ref<boolean>(false)

  isPreventReset: Ref<boolean> = ref<boolean>(false)

  eventManager = useEventManagerStore()

  maxSize: number = 10 * 1024 * 1024

  constructor(props: PropsSendEmail, emitEvents: any) {
    super(emitEvents)

    this.setDataFromProps(props)
  }

  setDataFromProps(props: PropsSendEmail): void {
    this.adminEmail.value = new AdminEmail()
    this.adminEmail.value.recipients = props.recipients
    this.adminEmail.value.subject = props.subject
    this.adminEmail.value.content = props.content
    this.adminEmail.value.fileAttachments = props.fileAttachments.map((d: any) => {
      return new EmailAttachment(d)
    })

    this.files.value = props.files
    if (this.files.value.length > 0) {
      this.postFileSelection()
    }

    this.directorEmails.value = props.directorEmails
    this.shareholderEmails.value = props.shareholderEmails
    this.isPreventReset.value = props.isPreventReset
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

  override hide(): void {
    this.isShowing.value = false
    this.eventManager.setIsSendingEmail(false)
    this.eventManager.setPropsSendEmail(null)

    this.emitEvents("close")
  }

  resetValues(): void {
    if (this.isPreventReset.value) {
      return
    }

    this.adminEmail.value = new AdminEmail()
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

  postFileSelection(): void {
    try {
      if (!this.areAllBelow2MB) {
        let error = new Error()
        error.setForFileTooBig()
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

  removeAttachment(index: number): void {
    this.files.value.splice(index, 1)
  }

  updateEditorContent(rawHtml: string): void {
    this.adminEmail.value.content = rawHtml //need to clean before submit
  }

  // recipients
  onRecipientCommaKey(event: KeyboardEvent): void {
    if (event.key !== ",") {
      return
    }

    let recipientEmail = this.recipientEmail.value.replace(",", "").trim()
    this.adminEmail.value.recipients.push(recipientEmail)
    this.cleanRecipientEmails()

    setTimeout(() => {
      this.recipientEmail.value = ""
    }, 200)
  }

  onRecipientEmailChanged(): void {
    if (StringUtil.isNullOrEmpty(this.recipientEmail.value)) {
      return
    }

    let emails = this.recipientEmail.value
      .split(",")
      .map((e: string) => {
        return e.trim()
      })
      .filter((e: string) => {
        return !this.adminEmail.value.recipients.includes(e)
      })

    if (emails.length > 0) {
      this.adminEmail.value.recipients = this.adminEmail.value.recipients.concat(emails)
      this.cleanRecipientEmails()
    }

    this.recipientEmail.value = ""
  }

  onRemoveRecipientEmail(index: number): void {
    this.adminEmail.value.recipients.splice(index, 1)
  }

  onAddDirectorEmailsClicked(): void {
    this.adminEmail.value.recipients = this.adminEmail.value.recipients.concat(this.directorEmails.value)
    this.cleanRecipientEmails()
  }

  onAddShareholderEmailsClicked(): void {
    this.adminEmail.value.recipients = this.adminEmail.value.recipients.concat(this.shareholderEmails.value)
    this.cleanRecipientEmails()
  }

  cleanRecipientEmails(): void {
    this.adminEmail.value.recipients = [...new Set(this.adminEmail.value.recipients)]
  }

  onCcCommaKey(event: KeyboardEvent): void {
    if (event.key !== ",") {
      return
    }

    let ccEmail = this.ccEmail.value.replace(",", "").trim()
    this.ccEmails.value.push(ccEmail)
    this.cleanCcEmails()

    setTimeout(() => {
      this.ccEmail.value = ""
    }, 200)
  }

  onCcEmailChanged(): void {
    if (StringUtil.isNullOrEmpty(this.ccEmail.value)) {
      return
    }

    let emails = this.ccEmail.value
      .split(",")
      .map((e: string) => {
        return e.trim()
      })
      .filter((e: string) => {
        return !this.ccEmails.value.includes(e)
      })

    if (emails.length > 0) {
      this.ccEmails.value = this.ccEmails.value.concat(emails)
      this.adminEmail.value.ccEmails = this.ccEmails.value
      this.cleanCcEmails()
    }

    this.ccEmail.value = ""
  }

  onRemoveCcEmail(index: number): void {
    this.ccEmails.value.splice(index, 1)
  }

  cleanCcEmails(): void {
    this.ccEmails.value = [...new Set(this.ccEmails.value)]
  }

  onShowBcClicked(): void {
    this.isAddBcc.value = !this.isAddBcc.value
  }

  onBccCommaKey(event: KeyboardEvent): void {
    if (event.key !== ",") {
      return
    }

    let bccEmail = this.bccEmail.value.replace(",", "").trim()
    this.bccEmails.value.push(bccEmail)
    this.cleanBccEmails()

    setTimeout(() => {
      this.bccEmail.value = ""
    }, 200)
  }

  onBccEmailChanged(): void {
    if (StringUtil.isNullOrEmpty(this.bccEmail.value)) {
      return
    }

    let emails = this.bccEmail.value
      .split(",")
      .map((e: string) => {
        return e.trim()
      })
      .filter((e: string) => {
        return !this.bccEmails.value.includes(e)
      })

    if (emails.length > 0) {
      this.bccEmails.value = this.bccEmails.value.concat(emails)
      this.adminEmail.value.bccEmails = this.bccEmails.value
      this.cleanBccEmails()
    }

    this.bccEmail.value = ""
  }

  onRemoveBccEmail(index: number): void {
    this.bccEmails.value.splice(index, 1)
  }

  cleanBccEmails(): void {
    this.bccEmails.value = [...new Set(this.bccEmails.value)]
  }

  // attachments
  async prepareAttachments(): Promise<void> {
    if (this.uploadedFiles.value.length <= 0) {
      return
    }

    let fileAttachments: EmailAttachment[] = []
    let promises = this.files.value.map((f: File) => {
      let uploadedFile = new UploadedFile()
      uploadedFile.name = f.name

      return uploadedFile.uploadFile(f, useFileStore()).then((r) => {
        let fileAttachment = new EmailAttachment()
        fileAttachment.url = uploadedFile.url
        fileAttachment.fileName = f.name
        fileAttachment.mimeType = f.type
        fileAttachments.push(fileAttachment)
      })
    })

    await Promise.allSettled(promises)

    this.adminEmail.value.fileAttachments = fileAttachments.map((d: any) => {
      return new EmailAttachment(d)
    })
  }

  async onProceedClicked(): Promise<void> {
    if (this.isSendingEmail.value || !this.canProceed) {
      return
    }

    try {
      this.isSendingEmail.value = true

      if (this.files.value.length > 0) {
        await this.prepareAttachments()
      }

      if (!this.canProceed) {
        let error = new Error()
        error.isMalay = this.language.isMalay()
        error.title = this.language.isMalay()
          ? "Tidak berjaya memuat naik attachments."
          : "Failed to upload the attachments."
        error.message = this.language.isMalay()
          ? "Sila pastikan fail tidak melebihi 2MB."
          : "Please ensure that the files are less than 2MB."
        error.type = Error.ERROR_TYPE_API
        throw error
      }

      await this.adminEmail.value.sendEmail(useAdminEmailStore())

      let recipientsNoun = this.adminEmail.value.recipients.length > 1 ? "recipients" : "recipient"
      let toastTitle = this.language.isMalay()
        ? "Emel telah dihantar ke penerima."
        : `Email is sent to the ${recipientsNoun}.`
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.emitEvents("sent")
      this.hide()
    } catch (e) {
      console.error(e)
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isSendingEmail.value = false
    }
  }

  get drawerTitle(): string {
    return this.language.isMalay() ? "Hantar Emel" : "Send Email"
  }

  get canProceed(): boolean {
    return this.adminEmail.value.canSubmit()
  }

  get areAllBelow2MB(): boolean {
    return this.files.value.every((f: File) => {
      return f.size <= this.maxSize
    })
  }

  get anyFileAdded(): boolean {
    return this.files.value.length > 0
  }

  get instructions(): string {
    return this.language.isMalay()
      ? "Letakkan fail anda di sini atau klik untuk layar."
      : "Drop your files here or click to browse."
  }

  get isShowDirectorEmailsShortCut(): boolean {
    return this.directorEmails.value.length > 0
  }

  get isShowShareholderEmailsShortCut(): boolean {
    return this.shareholderEmails.value.length > 0
  }

  get hasAnyQuickActions(): boolean {
    return this.isShowDirectorEmailsShortCut || this.isShowShareholderEmailsShortCut
  }
}
