import { defineStore } from "pinia"
import { useNuxtApp } from "#app"
import { useStoreActions } from "~/stores/StoreActions"
import { AdminToDo } from "~/scripts/models/AdminToDo"
import type { Filter } from "~/scripts/library/Filter"

export const useAdminToDoStore = defineStore("adminToDo", () => {
  const { $repositories } = useNuxtApp()

  const adminToDos = ref<AdminToDo[]>([])
  const adminToDo = ref<AdminToDo | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const crudActions = useStoreActions($repositories.adminToDos, {
    items: adminToDos,
    item: adminToDo,
    isLoading: isLoading,
    error: error,
  })

  const totalAdminToDos = computed(() => adminToDos.value.length)

  async function fetchActivities(filter: Filter): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response = await $repositories.adminToDos.fetchActivities(filter)
      return response
    } catch (e) {
      console.error(e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function fetchPaymentReceivedToDate(filter: Filter): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response = await $repositories.adminToDos.fetchPaymentReceivedToDate(filter)
      return response
    } catch (e) {
      console.error(e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function fetchSignatureReceivedToDate(filter: Filter): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response = await $repositories.adminToDos.fetchSignatureReceivedToDate(filter)
      return response
    } catch (e) {
      console.error(e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function fetchAnnualReturnCalendar(filter: Filter): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response = await $repositories.adminToDos.fetchAnnualReturnCalendar(filter)
      return response
    } catch (e) {
      console.error(e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function fetchAnnualReturnCompleteCalendar(filter: Filter): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response = await $repositories.adminToDos.fetchAnnualReturnCompleteCalendar(filter)
      return response
    } catch (e) {
      console.error(e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function fetchFyeCalendar(filter: Filter): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response = await $repositories.adminToDos.fetchFyeCalendar(filter)
      return response
    } catch (e) {
      console.error(e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function fetchBoCalendar(filter: Filter): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response = await $repositories.adminToDos.fetchBoCalendar(filter)
      return response
    } catch (e) {
      console.error(e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function fetchActivityCalendar(filter: Filter): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response = await $repositories.adminToDos.fetchActivityCalendar(filter)
      return response
    } catch (e) {
      console.error(e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function fetchPendingCounts(): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response = await $repositories.adminToDos.fetchPendingCounts()
      return response
    } catch (e) {
      console.error(e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  return {
    adminToDos,
    adminToDo,
    isLoading,
    error,
    totalAdminToDos,
    ...crudActions,
    fetchActivities,
    fetchPaymentReceivedToDate,
    fetchSignatureReceivedToDate,
    fetchAnnualReturnCalendar,
    fetchAnnualReturnCompleteCalendar,
    fetchFyeCalendar,
    fetchBoCalendar,
    fetchActivityCalendar,
    fetchPendingCounts,
  }
})
