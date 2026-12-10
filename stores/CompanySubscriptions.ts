import { defineStore } from "pinia"
import { useNuxtApp } from "#app"
import { useStoreActions } from "~/stores/StoreActions"
import { CompanySubscription } from "~/scripts/models/CompanySubscription"

export const useCompanySubscriptionStore = defineStore("companySubscription", () => {
  const { $repositories } = useNuxtApp()

  const companySubscriptions = ref<CompanySubscription[]>([])
  const companySubscription = ref<CompanySubscription | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const crudActions = useStoreActions($repositories.companySubscriptions, {
    items: companySubscriptions,
    item: companySubscription,
    isLoading: isLoading,
    error: error,
  })

  const totalCompanySubscriptions = computed(() => companySubscriptions.value.length)

  return {
    companySubscriptions,
    companySubscription,
    isLoading,
    error,
    totalCompanySubscriptions,
    ...crudActions
  }
})
