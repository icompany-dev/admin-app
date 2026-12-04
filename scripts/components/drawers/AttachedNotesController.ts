import { AdminNote } from "~/scripts/models/AdminNote"
import { BaseDrawerController } from "./BaseDrawerController"
import type { PropsAttachedNotes } from "~/scripts/props/PropsAttachedNotes"
import { Error } from "~/scripts/library/Error"
import { ObjectUtil } from "~/scripts/utils/Object"
import { StringUtil } from "~/scripts/utils/String"
import { Toast } from "~/scripts/library/Toast"
import { UserContactCard } from "~/scripts/types/UserContactCard"
import type { User } from "~/scripts/models/User"

export class AttachedNotesController extends BaseDrawerController {
  adminNotes: Ref<AdminNote[]> = ref<AdminNote[]>([])
  target: Ref<string> = ref<string>("")
  targetId: Ref<string> = ref<string>("")
  contactCards: Ref<UserContactCard[]> = ref<UserContactCard[]>([])

  newNote: Ref<AdminNote> = ref<AdminNote>(new AdminNote())
  noteToEdit: Ref<AdminNote> = ref<AdminNote>(new AdminNote())
  noteToRemove: Ref<AdminNote> = ref<AdminNote>(new AdminNote())

  isFetchingNotes: Ref<boolean> = ref<boolean>(false)
  isAddingNewNote: Ref<boolean> = ref<boolean>(false)
  isEditingNote: Ref<boolean> = ref<boolean>(false)
  isUpdatingNote: Ref<boolean> = ref<boolean>(false)

  confirmToDeleteRef: any | null = null

  messagesRef: Ref<HTMLElement | null> = ref<HTMLElement | null>(null)

  constructor(props: PropsAttachedNotes, emitEvents: any) {
    super(emitEvents)

    this.setDataFromProps(props)
  }

  async setMessagesRef(messagesRef: HTMLElement | null): Promise<void> {
    this.messagesRef.value = messagesRef

    if (this.messagesRef.value) {
      await nextTick()
      this.messagesRef.value.scrollTop = this.messagesRef.value.scrollHeight
      this.messagesRef.value.scrollIntoView({
        behavior: "auto",
        block: "end",
        inline: "nearest",
      })
    }
  }

  setConfirmToDeleteRef(confirmToDeleteRef: any): void {
    this.confirmToDeleteRef = confirmToDeleteRef
  }

  async setDataFromProps(props: PropsAttachedNotes): Promise<void> {
    this.target.value = props.target
    this.targetId.value = props.targetId

    this.newNote.value.target = this.target.value
    this.newNote.value.targetId = this.targetId.value

    this.contactCards.value = props.contacts.map((c: UserContactCard) => {
      return new UserContactCard(c.user, c.role)
    })

    await this.fetchAdminNotes()
  }

  resetValues(): void {
    this.isAddingNewNote.value = false
    this.noteToEdit.value = new AdminNote()
    this.noteToRemove.value = new AdminNote()

    this.newNote.value = new AdminNote()
    this.newNote.value.target = this.target.value
    this.newNote.value.targetId = this.targetId.value
  }

  async fetchAdminNotes(): Promise<void> {
    if (this.isFetchingNotes.value) {
      return
    }

    this.isFetchingNotes.value = true
    try {
      let repository = useAdminNoteStore()
      let response = await repository.fetchByTarget(StringUtil.snakeToPascal(this.target.value), this.targetId.value)

      if (response.data && Array.isArray(response.data)) {
        this.adminNotes.value = response.data.map((d: any) => {
          return new AdminNote(d)
        })

        this.adminNotes.value = ObjectUtil.sort<AdminNote>(this.adminNotes.value, "createdAt", "asc")
      }
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.title = this.language.isMalay()
          ? "Kami menghadapi masalah ketika memaut nota-nota."
          : "We encountered an error while retrieving the notes."
        error.message = this.language.isMalay()
          ? "Sila muat semula halaman ini dan cuba sekali lagi."
          : "Please refresh this page and try again."
        error.type = Error.ERROR_TYPE_API
        error.handle()
      }
    } finally {
      this.isFetchingNotes.value = false
    }
  }

  async onProceedClicked(): Promise<void> {
    if (this.isAddingNewNote.value) {
      return
    }

    this.isAddingNewNote.value = true
    try {
      let repository = useAdminNoteStore()
      await this.newNote.value.create(repository)

      this.adminNotes.value.push(new AdminNote(this.newNote.value))

      this.emitEvents("added", new AdminNote(this.newNote.value))
      this.newNote.value = new AdminNote()
      this.newNote.value.target = this.target.value
      this.newNote.value.targetId = this.targetId.value
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isAddingNewNote.value = false
    }
  }

  onRemoveClicked(note: AdminNote): void {
    this.noteToRemove.value = new AdminNote(note)

    if (this.confirmToDeleteRef) {
      this.confirmToDeleteRef.show()
    }
  }

  async onProceedRemove(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.noteToRemove.value.id)) {
      return
    }

    try {
      this.adminNotes.value = this.adminNotes.value.filter((an: AdminNote) => {
        return an.id !== this.noteToRemove.value.id
      })

      this.emitEvents("removed", this.noteToRemove.value)

      await this.noteToRemove.value.remove(useAdminNoteStore())
      this.noteToRemove.value = new AdminNote()

      let toastTitle = this.language.isMalay() ? "Nota telah dipadamkan." : "The Note is removed."
      let toast = new Toast(toastTitle, "")
      toast.success()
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
      this.noteToRemove.value = new AdminNote()
    }
  }

  onEditClicked(note: AdminNote): void {
    if (this.isEditingNote.value) {
      let error = new Error()
      error.type = Error.ERROR_TYPE_DATA
      error.title = this.language.isMalay()
        ? "Anda sedang mengemaskini nota lain."
        : "You are in the middle of editing a different note."
      error.title = this.language.isMalay()
        ? "Sila simpan atau padamkan perubahan anda untuk mengemaskini nota ini."
        : "Please save or discard the changes to edit a different note."
      error.handle()
      return
    }

    this.isEditingNote.value = true
    this.noteToEdit.value = new AdminNote(note)
  }

  async onSaveEdit(): Promise<void> {
    if (StringUtil.isNullOrEmpty(this.noteToEdit.value.id) || this.isUpdatingNote.value) {
      return
    }

    try {
      this.isUpdatingNote.value = true

      let repository = useAdminNoteStore()

      this.adminNotes.value.forEach((an: AdminNote) => {
        if (an.id !== this.noteToEdit.value.id) {
          return
        }

        an.clone(this.noteToEdit.value)
      })

      await this.noteToEdit.value.update(repository)

      let toastTitle = this.language.isMalay() ? "Nota telah dikemaskini." : "The Note is updated."
      let toast = new Toast(toastTitle, "")
      toast.success()

      this.isEditingNote.value = false
      this.noteToEdit.value = new AdminNote()
    } catch (e) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let error = new Error()
        error.setForCUD()
        error.handle()
      }
    } finally {
      this.isUpdatingNote.value = false
    }
  }

  formatNoteDate(note: AdminNote): string {
    let time = useLocalTime()

    return time.formatDateTimeFull(note.createdAt)
  }

  onWhatsAppClicked(user: User): void {
    user.goToSleekflow()
  }

  get drawerTitle(): string {
    return this.language.isMalay() ? "Nota" : "Notes"
  }

  get removeItemName(): string {
    return this.language.isMalay() ? "Nota" : "Note"
  }

  get loaderLabel(): string {
    return this.language.isMalay() ? "Sedang memaut" : "Retrieving all"
  }

  get loaderSublabel(): string {
    return this.language.isMalay() ? "Nota-Nota" : "Notes"
  }

  get hasNotes(): boolean {
    return this.adminNotes.value.length > 0
  }

  get noRecordTitle(): string {
    return this.language.isMalay() ? "Tiada Nota dijumpai." : "There are no notes found."
  }

  get noRecordSubtitle(): string {
    return this.language.isMalay() ? "Tambah Nota baharu untuk mulakan." : "Add a new note to begin."
  }

  get isInputFieldDisabled(): boolean {
    return this.isFetchingNotes.value
  }

  override get proceedLabel(): string {
    return this.language.isMalay() ? "Tambah Nota" : "Add Note"
  }

  override get cancelLabel(): string {
    return this.language.isMalay() ? "Tutup" : "Close"
  }

  get hasContactCards(): boolean {
    return this.contactCards.value.length > 0
  }
}
