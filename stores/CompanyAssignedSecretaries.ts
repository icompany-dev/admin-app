import { defineStore } from "pinia"
import { useNuxtApp } from "#app"
import { useStoreActions } from "~/stores/StoreActions"
import { CompanyAssignedSecretary } from "~/scripts/models/CompanyAssignedSecretary"
import type { Filter } from "~/scripts/library/Filter"

export const useCompanyAssignedSecretaryStore = defineStore("companyAssignedSecretary", () => {
  const { $repositories } = useNuxtApp()

  const companyAssignedSecretaries = ref<CompanyAssignedSecretary[]>([])
  const companyAssignedSecretary = ref<CompanyAssignedSecretary | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const crudActions = useStoreActions($repositories.companyAssignedSecretaries, {
    items: companyAssignedSecretaries,
    item: companyAssignedSecretary,
    isLoading: isLoading,
    error: error,
  })

  async function fetchActive(companyId: string): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response = await $repositories.companyAssignedSecretaries.fetchActive(companyId)
      return response
    } catch (e) {
      error.value = `Error to fetch active company secretaries: ${e}`
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function fetchWithinDates(filter: Filter): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response = await $repositories.companyAssignedSecretaries.fetchWithinDates(filter)
      return response
    } catch (e) {
      error.value = `Error to fetch active company secretaries: ${e}`
      return null
    } finally {
      isLoading.value = false
    }
  }

  const totalCompanyAssignedSecretaries = computed(() => companyAssignedSecretaries.value.length)

  return {
    companyAssignedSecretaries,
    companyAssignedSecretary,
    isLoading,
    error,
    totalCompanyAssignedSecretaries,
    ...crudActions,
    fetchActive,
    fetchWithinDates,
  }
})
