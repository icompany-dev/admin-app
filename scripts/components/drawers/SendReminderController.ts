import type { PropsSendReminder } from "~/scripts/props/PropsSendReminder"
import { BaseDrawerController } from "./BaseDrawerController"
import { AdminReminder, AdminReminderContentEmail, AdminReminderContentWhatsApp } from "~/scripts/models/AdminReminder"
import { DragAndDropFile } from "~/scripts/library/DragAndDropFile"
import { File as UploadedFile } from "~/scripts/models/File"
import { Error } from "~/scripts/library/Error"
import { Toast } from "~/scripts/library/Toast"
import { StringUtil } from "~/scripts/utils/String"

export class SendReminderController extends BaseDrawerController {
  targetType: Ref<string> = ref<string>("")
  targetId: Ref<string> = ref<string>("")
  type: Ref<string> = ref<string>("")

  directorEmails: Ref<string[]> = ref<string[]>([])
  shareholderEmails: Ref<string[]> = ref<string[]>([])

  recipientEmail: Ref<string> = ref<string>("")
  recipients: Ref<string[]> = ref<string[]>([])

  isAddCc: Ref<boolean> = ref<boolean>(false)
  ccEmail: Ref<string> = ref<string>("")
  ccEmails: Ref<string[]> = ref<string[]>([])

  isAddBcc: Ref<boolean> = ref<boolean>(false)
  bccEmail: Ref<string> = ref<string>("")
  bccEmails: Ref<string[]> = ref<string[]>(["dev@icompany.my", "asyraq@icompany.my"])

  isSubmitting: Ref<boolean> = ref<boolean>(false)
  isSendNow: Ref<boolean> = ref<boolean>(true)

  toSendAt: Ref<string> = ref<string>("")

  contentEmail: Ref<AdminReminderContentEmail> = ref<AdminReminderContentEmail>(new AdminReminderContentEmail())
  contentWhatsApp: Ref<AdminReminderContentWhatsApp> = ref<AdminReminderContentWhatsApp>(
    new AdminReminderContentWhatsApp()
  )

  fileInputRef: any | null = null
  dropZoneRef: any | null = null

  maxSize: number = 10 * 1024 * 1024

  dragAndDropFile = ref<DragAndDropFile>(new DragAndDropFile(null))

  files: Ref<File[]> = ref<File[]>([])
  uploadedFiles = ref<UploadedFile[]>([])

  isUploading: Ref<boolean> = ref<boolean>(false)
  isDragEnter: Ref<boolean> = ref<boolean>(false)

  time = useLocalTime()
  dayjs = useDayjs()

  constructor(props: PropsSendReminder, emitEvents: any) {
    super(emitEvents)

    this.setDataFromProps(props)
  }

  setDataFromProps(props: PropsSendReminder): void {
    this.targetType.value = props.targetType
    this.targetId.value = props.targetId
    this.type.value = props.type
    this.recipients.value = props.recipients
    this.directorEmails.value = props.directorEmails
    this.shareholderEmails.value = props.shareholderEmails

    this.toSendAt.value = this.dayjs().format("YYYY-MM-DD HH:mm:ss")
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

  resetValues(): void {
    this.targetType.value = ""
    this.targetId.value = ""
    this.recipients.value = []
    this.recipientEmail.value = ""
    this.ccEmails.value = []
    this.ccEmail.value = ""
    this.bccEmails.value = []
    this.bccEmail.value = ""
    this.type.value = "email"
    this.contentEmail.value = new AdminReminderContentEmail()
    this.contentWhatsApp.value = new AdminReminderContentWhatsApp()
    this.isSendNow.value = true
  }

  async onProceedClicked(): Promise<void> {
    if (this.isSubmitting.value || !this.canProceed) {
      return
    }

    this.isSubmitting.value = true
    try {
      let repository = useAdminReminderStore()
      await this.adminReminder.create(repository)

      let toastTitle = this.language.isMalay()
        ? this.isSendNow.value
          ? "Peringatan telah dihantar."
          : "Peringatan telah dijadualkan."
        : this.isSendNow.value
          ? "Reminder is sent."
          : "Reminder is scheduled."
      let toastMessage = this.language.isMalay()
        ? this.isSendNow.value
          ? ""
          : `Peringatan akan dihantar pada ${this.formattedToSendAt}.`
        : this.isSendNow.value
          ? ""
          : `The Reminder will be sent on ${this.formattedToSendAt}.`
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
      this.isSubmitting.value = false
    }
  }

  onTypeClicked(type: string): void {
    this.type.value = type

    if (this.isShowEmail) {
      this.contentWhatsApp.value = new AdminReminderContentWhatsApp()
    }

    if (this.isShowWhatsApp) {
      this.contentEmail.value = new AdminReminderContentEmail()
    }
  }

  onSendNowChanged(): void {
    if (this.isSendNow.value) {
      this.toSendAt.value = this.dayjs().format("YYYY-MM-DD HH:mm:ss")
    } else {
      this.toSendAt.value = ""
    }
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
    this.contentEmail.value.content = rawHtml //need to clean before submit
  }

  onRecipientCommaKey(event: KeyboardEvent): void {
    if (event.key !== ",") {
      return
    }

    let recipientEmail = this.recipientEmail.value.replace(",", "").trim()
    this.recipients.value.push(recipientEmail)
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
        return !this.recipients.value.includes(e)
      })

    if (emails.length > 0) {
      this.recipients.value = this.recipients.value.concat(emails)
      this.cleanRecipientEmails()
    }

    this.recipientEmail.value = ""
  }

  onRemoveRecipientEmail(index: number): void {
    this.recipients.value.splice(index, 1)
  }

  onAddDirectorEmailsClicked(): void {
    this.recipients.value = this.recipients.value.concat(this.directorEmails.value)
    this.cleanRecipientEmails()
  }

  onAddShareholderEmailsClicked(): void {
    this.recipients.value = this.recipients.value.concat(this.shareholderEmails.value)
    this.cleanRecipientEmails()
  }

  cleanRecipientEmails(): void {
    this.recipients.value = [...new Set(this.recipients.value)]
  }

  onShowCcClicked(): void {
    this.isAddCc.value = !this.isAddCc.value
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

  get drawerTitle(): string {
    return this.language.isMalay() ? "Hantar Peringatan" : "Send Reminder"
  }

  get adminReminder(): AdminReminder {
    let reminder = new AdminReminder()
    reminder.targetType = this.targetType.value
    reminder.targetId = this.targetId.value
    reminder.type = this.type.value
    reminder.toSendAt = this.toSendAt.value

    if (this.type.value === "email") {
      this.contentEmail.value.ccEmails = this.ccEmails.value
      this.contentEmail.value.bccEmails = this.bccEmails.value
      reminder.reminderContent = new AdminReminderContentEmail(this.contentEmail.value)
    } else {
      reminder.reminderContent = new AdminReminderContentWhatsApp(this.contentWhatsApp.value)
    }
    reminder.reminderContent.recipients = this.recipients.value

    return reminder
  }

  get isShowEmail(): boolean {
    return this.type.value === "email"
  }

  get isShowWhatsApp(): boolean {
    return this.type.value === "whatsapp"
  }

  get canProceed(): boolean {
    return this.adminReminder.canSubmit()
  }

  override get proceedLabel(): string {
    if (this.isSendNow.value) {
      return this.language.isMalay() ? "Teruskan" : "Proceed"
    }

    return this.language.isMalay() ? "Jadualkan" : "Schedule Reminder"
  }

  get formattedToSendAt(): string {
    return this.time.formatDateTimeFull(this.toSendAt.value)
  }

  get areAllBelow2MB(): boolean {
    return this.files.value.every((f: File) => {
      return f.size <= this.maxSize
    })
  }

  get emailLabel(): string {
    return this.language.isMalay() ? "Hantar melalui emel" : "Send via Email"
  }

  get whatsAppLabel(): string {
    return this.language.isMalay() ? "Hantar melalui WhatsApp" : "Send via WhatsApp"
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

  get anyFileAdded(): boolean {
    return this.files.value.length > 0
  }

  get instructions(): string {
    return this.language.isMalay()
      ? "Letakkan fail anda di sini atau klik untuk layar."
      : "Drop your files here or click to browse."
  }
}
