import { defineStore } from "pinia"
import { useNuxtApp } from "#app"
import { useStoreActions } from "~/stores/StoreActions"
import { CompanyCustomResolution } from "~/scripts/models/CompanyCustomResolution"

export const useCompanyCustomResolutionStore = defineStore("companyCustomResolution", () => {
  const { $repositories } = useNuxtApp()

  const companyCustomResolutions = ref<CompanyCustomResolution[]>([])
  const companyCustomResolution = ref<CompanyCustomResolution | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const crudActions = useStoreActions($repositories.companyCustomResolutions, {
    items: companyCustomResolutions,
    item: companyCustomResolution,
    isLoading: isLoading,
    error: error,
  })

  async function fetchByFileId(fileId: string): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response = await $repositories.companyCustomResolutions.fetchByFileId(fileId)
      return response.data ?? response
    } catch (e) {
      error.value = `Unable to fetch by file id: ${e}`
      throw e
    } finally {
      isLoading.value = false
    }
  }

  const totalCompanyCustomResolutions = computed(() => companyCustomResolutions.value.length)

  return {
    companyCustomResolutions,
    companyCustomResolution,
    isLoading,
    error,
    totalCompanyCustomResolutions,
    ...crudActions,
    fetchByFileId,
  }
})
