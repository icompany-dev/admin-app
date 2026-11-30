import { defineStore } from "pinia"
import { useNuxtApp } from "#app"
import { useStoreActions } from "~/stores/StoreActions"
import { AdminCalendarEvent } from "~/scripts/models/AdminCalendarEvent"

export const useAdminCalendarEventStore = defineStore("adminCalendarEvent", () => {
  const { $repositories } = useNuxtApp()

  const adminCalendarEvents = ref<AdminCalendarEvent[]>([])
  const adminCalendarEvent = ref<AdminCalendarEvent | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const crudActions = useStoreActions($repositories.adminCalendarEvents, {
    items: adminCalendarEvents,
    item: adminCalendarEvent,
    isLoading: isLoading,
    error: error,
  })

  const totalAdminCalendarEvents = computed(() => adminCalendarEvents.value.length)

  return {
    adminCalendarEvents,
    adminCalendarEvent,
    isLoading,
    error,
    totalAdminCalendarEvents,
    ...crudActions
  }
})
