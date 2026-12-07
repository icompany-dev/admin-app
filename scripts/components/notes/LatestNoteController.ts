import { last } from "lodash"
import { AdminNote } from "~/scripts/models/AdminNote"
import { PropsAttachedNotes } from "~/scripts/props/PropsAttachedNotes"
import type { PropsLatestNote } from "~/scripts/props/PropsLatestNote"
import { UserContactCard } from "~/scripts/types/UserContactCard"
import { ObjectUtil } from "~/scripts/utils/Object"

export class LatestNoteController {
  targetType: Ref<string> = ref<string>("")
  targetId: Ref<string> = ref<string>("")
  contacts: Ref<UserContactCard[]> = ref<UserContactCard[]>([])

  isLoading: Ref<boolean> = ref<boolean>(false)
  adminNotes: Ref<AdminNote[]> = ref<AdminNote[]>([])

  emitEvents: any | null = null

  attachedNotesRef: any | null = null

  language = useLanguage()

  constructor(props: PropsLatestNote, emitEvents: any) {
    this.emitEvents = emitEvents

    this.setDataFromProps(props)
  }

  async setDataFromProps(props: PropsLatestNote): Promise<void> {
    this.targetType.value = props.targetType
    this.targetId.value = props.targetId
    this.contacts.value = props.contacts

    await this.fetchNotes()
  }

  setAttachedNotesRef(attachedNotesRef: any): void {
    this.attachedNotesRef = attachedNotesRef
  }

  async fetchNotes(): Promise<void> {
    if (this.isLoading.value) {
      return
    }

    this.adminNotes.value = []

    this.isLoading.value = true
    try {
      let repository = useAdminNoteStore()
      let response = await repository.fetchByTarget(this.targetType.value, this.targetId.value)

      if (response.data && Array.isArray(response.data)) {
        this.adminNotes.value = response.data.map((d: any) => {
          return new AdminNote(d)
        })

        this.adminNotes.value = ObjectUtil.sort<AdminNote>(this.adminNotes.value, "createdAt", "desc")
      }
    } catch (e) {
      //
    } finally {
      this.isLoading.value = false
    }
  }

  onAddNoteClicked(): void {
    if (!this.attachedNotesRef) {
      return
    }

    this.attachedNotesRef.show()
  }

  onNoteAdded(newNote: AdminNote): void {
    this.adminNotes.value = [new AdminNote(newNote)].concat(this.adminNotes.value)
  }

  onNoteRemoved(noteToRemove: AdminNote): void {
    this.adminNotes.value = this.adminNotes.value.filter((an: AdminNote) => {
      return an.id !== noteToRemove.id
    })
  }

  get hasNotes(): boolean {
    return this.adminNotes.value.length > 0
  }

  get lastNote(): string {
    if (!this.hasNotes) {
      return ""
    }

    return this.adminNotes.value[0]?.note
  }

  get latestNotes(): AdminNote[] {
    let lastIndex = 5
    if (this.adminNotes.value.length < 5) {
      lastIndex = this.adminNotes.value.length
    }

    return this.adminNotes.value.slice(0, lastIndex)
  }

  get addNoteLabel(): string {
    return this.language.isMalay() ? "Nota" : "Note"
  }

  get attachedNotesProps(): PropsAttachedNotes {
    let props = new PropsAttachedNotes(this.targetType.value, this.targetId.value)

    props.contacts = this.contacts.value
    props.isShowEarTab = false

    return props
  }
}
