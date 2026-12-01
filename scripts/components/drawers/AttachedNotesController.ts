import { AdminNote } from "~/scripts/models/AdminNote"
import { BaseDrawerController } from "./BaseDrawerController"
import type { PropsAttachedNotes } from "~/scripts/props/PropsAttachedNotes"
import { Error } from "~/scripts/library/Error"
import { ObjectUtil } from "~/scripts/utils/Object"
import { StringUtil } from "~/scripts/utils/String"
import { Toast } from "~/scripts/library/Toast"

export class AttachedNotesController extends BaseDrawerController {
  adminNotes: Ref<AdminNote[]> = ref<AdminNote[]>([])
  target: Ref<string> = ref<string>("")
  targetId: Ref<string> = ref<string>("")

  newNote: Ref<AdminNote> = ref<AdminNote>(new AdminNote())
  noteToEdit: Ref<AdminNote> = ref<AdminNote>(new AdminNote())
  noteToRemove: Ref<AdminNote> = ref<AdminNote>(new AdminNote())

  isFetchingNotes: Ref<boolean> = ref<boolean>(false)
  isAddingNewNote: Ref<boolean> = ref<boolean>(false)
  isEditingNote: Ref<boolean> = ref<boolean>(false)
  isUpdatingNote: Ref<boolean> = ref<boolean>(false)

  confirmToDeleteRef: any | null = null

  constructor(props: PropsAttachedNotes, emitEvents: any) {
    super(emitEvents)

    this.setDataFromProps(props)
  }

  async setDataFromProps(props: PropsAttachedNotes): Promise<void> {
    this.target.value = props.target
    this.targetId.value = props.targetId
    await this.fetchAdminNotes()
  }

  resetValues(): void {
    this.isAddingNewNote.value = false
    this.newNote.value = new AdminNote()
    this.noteToEdit.value = new AdminNote()
    this.noteToRemove.value = new AdminNote()
  }

  async fetchAdminNotes(): Promise<void> {
    if (this.isFetchingNotes.value) {
      return
    }

    this.isFetchingNotes.value = true
    try {
      let repository = useAdminNoteStore()
      let response = await repository.fetchByTarget(this.target.value, this.targetId.value)

      if (response && Array.isArray(response)) {
        this.adminNotes.value = response.map((d: any) => {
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

      this.newNote.value = new AdminNote()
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

  get drawerTitle(): string {
    return this.language.isMalay() ? "Nota" : "Notes"
  }

  get removeItemName(): string {
    return this.language.isMalay() ? "Nota" : "Note"
  }
}
