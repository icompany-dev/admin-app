import { defineStore } from "pinia"
import { useNuxtApp } from "#app"
import { useStoreActions } from "~/stores/StoreActions"
import { AdminNote } from "~/scripts/models/AdminNote"

export const useAdminNoteStore = defineStore("adminNote", () => {
  const { $repositories } = useNuxtApp()

  const adminNotes = ref<AdminNote[]>([])
  const adminNote = ref<AdminNote | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const crudActions = useStoreActions($repositories.adminNotes, {
    items: adminNotes,
    item: adminNote,
    isLoading: isLoading,
    error: error,
  })

  const totalAdminNotes = computed(() => adminNotes.value.length)

  return {
    adminNotes,
    adminNote,
    isLoading,
    error,
    totalAdminNotes,
    ...crudActions
  }
})
