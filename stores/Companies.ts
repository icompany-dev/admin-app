import { defineStore } from "pinia"
import { useNuxtApp } from "#app"
import { useStoreActions } from "~/stores/StoreActions"
import { Company } from "~/scripts/models/Company"
import type { Filter } from "~/scripts/library/Filter"

export const useCompanyStore = defineStore("company", () => {
  const { $repositories } = useNuxtApp()

  const companies = ref<Company[]>([])
  const company = ref<Company | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const crudActions = useStoreActions($repositories.companies, {
    items: companies,
    item: company,
    isLoading: isLoading,
    error: error,
  })

  async function isSwitched(id: string): Promise<boolean> {
    isLoading.value = true
    error.value = null

    try {
      const response: any = await $repositories.companies.isSwitched(id)
      return response.is_switched
    } catch (e: any) {
      console.error(`Error to check isSwitched`, e)
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function canOpenBankAccount(id: string): Promise<object> {
    isLoading.value = true
    error.value = null

    try {
      const response: any = await $repositories.companies.canOpenBankAccount(id)
      return response
    } catch (e: any) {
      console.error(`Error to check isSwitched`, e)
      return {}
    } finally {
      isLoading.value = false
    }
  }

  async function fetchCompact(slug: string | null = null): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      const response: any = await $repositories.companies.fetchCompact(slug)
      companies.value = response.data.map((d: any) => {
        return new Company(d)
      })
      return response.data
    } catch (e: any) {
      console.error(`Error to check isSwitched`, e)
      return []
    } finally {
      isLoading.value = false
    }
  }

  async function updateDetails(id: string, data: any): Promise<void> {
    isLoading.value = true
    error.value = null

    try {
      const response: any = await $repositories.companies.updateDetails(id, data)
      company.value = new Company(response.data)
    } catch (e: any) {
      error.value = `Unable to update company. ${e}`
      console.error("Failed to update company", e)
    }
  }

  async function fetchPublic(id: string): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      const response = await $repositories.companies.fetchPublic(id)
      return response.data
    } catch (e: any) {
      console.error(`Error to check isSwitched`, e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function fetchStatisticsForAssignment(): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      const response = await $repositories.companies.fetchStatisticsForAssignment()
      return response.data
    } catch (e: any) {
      console.error(`Error to check isSwitched`, e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function postService(targetType: string, targetId: string, isNotifyUser: boolean): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      const response: any = await $repositories.companies.postService(targetType, targetId, isNotifyUser)
      return response
    } catch (e: any) {
      error.value = `Unable to update company. ${e}`
      console.error("Failed to update company", e)

      return null
    } finally {
      isLoading.value = false
    }
  }

  async function notifyRegularise(id: string): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      const response = await $repositories.companies.notifyRegularise(id)
      return response
    } catch (e: any) {
      console.error(`Error to send regularised`, e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function setToStrikedOff(id: string): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      const response = await $repositories.companies.setToStrikedOff(id)
      return response
    } catch (e: any) {
      console.error(`Error to mark as striked off`, e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function setToSwitchedOut(id: string): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      const response = await $repositories.companies.setToSwitchedOut(id)
      return response
    } catch (e: any) {
      console.error(`Error to mark as switched out`, e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function setToVacated(id: string): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      const response = await $repositories.companies.setToVacated(id)
      return response
    } catch (e: any) {
      console.error(`Error to mark as switched out`, e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function fetchSingleCompact(id: string): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      const response = await $repositories.companies.fetchSingleCompact(id)
      return response.data
    } catch (e: any) {
      console.error(`Error to check isSwitched`, e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function fetchBeforeAfter(id: string): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      const response = await $repositories.companies.fetchBeforeAfter(id)
      return response
    } catch (e: any) {
      console.error(`Error to check isSwitched`, e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function fetchForSdnbhdPages(filter: Filter): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      const response = await $repositories.companies.fetchForSdnbhdPages(filter)
      return response.data ?? response
    } catch (e: any) {
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function fetchAnnualReturnStatus(companyId: string): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      const response = await $repositories.companies.fetchAnnualReturnStatus(companyId)
      return response.data ?? response
    } catch (e: any) {
      return null
    } finally {
      isLoading.value = false
    }
  }

  const totalCompanies = computed(() => companies.value.length)

  return {
    companies,
    company,
    isLoading,
    error,
    totalCompanies,
    ...crudActions,
    isSwitched,
    canOpenBankAccount,
    fetchCompact,
    updateDetails,
    fetchPublic,
    fetchStatisticsForAssignment,
    postService,
    notifyRegularise,
    setToStrikedOff,
    setToSwitchedOut,
    setToVacated,
    fetchSingleCompact,
    fetchBeforeAfter,
    fetchForSdnbhdPages,
    fetchAnnualReturnStatus,
  }
})
