import { defineStore } from "pinia"
import { useNuxtApp } from "#app"
import { useStoreActions } from "~/stores/StoreActions"
import { AdminReminder } from "~/scripts/models/AdminReminder"

export const useAdminReminderStore = defineStore("adminReminder", () => {
  const { $repositories } = useNuxtApp()

  const adminReminders = ref<AdminReminder[]>([])
  const adminReminder = ref<AdminReminder | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const crudActions = useStoreActions($repositories.adminReminders, {
    items: adminReminders,
    item: adminReminder,
    isLoading: isLoading,
    error: error,
  })

  async function fetchByTarget(target: string, targetId: string): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response = await $repositories.adminNotes.fetchByTarget(target, targetId)
      return response
    } catch (e) {
      error.value = `failed to get notes for target: ${e}`
      throw e
    } finally {
      isLoading.value = false
    }
  }

  const totalAdminReminders = computed(() => adminReminders.value.length)

  return {
    adminReminders,
    adminReminder,
    isLoading,
    error,
    totalAdminReminders,
    ...crudActions,
    fetchByTarget,
  }
})
