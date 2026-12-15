import { defineStore } from "pinia"
import { useNuxtApp } from "#app"
import { useStoreActions } from "~/stores/StoreActions"
import { UserPaymentToken } from "~/scripts/models/UserPaymentToken"

export const useUserPaymentTokenStore = defineStore("userPaymentToken", () => {
  const { $repositories } = useNuxtApp()

  const userPaymentTokens = ref<UserPaymentToken[]>([])
  const userPaymentToken = ref<UserPaymentToken | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const crudActions = useStoreActions($repositories.userPaymentTokens, {
    items: userPaymentTokens,
    item: userPaymentToken,
    isLoading: isLoading,
    error: error,
  })

  async function available(userId: string): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response: any = await $repositories.userPaymentTokens.available(userId)
      if (!response.data) {
        return null
      }

      return response.data
    } catch (e: any) {
      console.error(`Failed to fetch available token`, e)
      error.value = `Failed to fetch available token`
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function availableForCompany(companyId: string): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response: any = await $repositories.userPaymentTokens.availableForCompany(companyId)
      if (!response.data) {
        return []
      }

      return response.data
    } catch (e: any) {
      console.error(`Failed to fetch available token`, e)
      error.value = `Failed to fetch available token`
      return []
    } finally {
      isLoading.value = false
    }
  }

  async function openingBalances(userId: string): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response: any = await $repositories.userPaymentTokens.openingBalances(userId)
      if (!response.data) {
        return null
      }

      return response.data
    } catch (e: any) {
      console.error(`Failed to fetch opening balances`, e)
      error.value = `Failed to fetch opening balances`
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function openingBalanceByDate(userId: string, startDate: string, endDate: string): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response: any = await $repositories.userPaymentTokens.openingBalanceByDate(userId, startDate, endDate)
      if (!response.data) {
        return null
      }

      return response.data
    } catch (e: any) {
      console.error(`Failed to fetch opening balances`, e)
      error.value = `Failed to fetch opening balances`
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function add(userId: string, amount: number): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response: any = await $repositories.userPaymentTokens.add(userId, amount)
      if (!response.data) {
        return null
      }

      return response.data
    } catch (e: any) {
      console.error(`Failed to add token`, e)
      error.value = `Failed to add token`
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function deduct(userId: string, amount: number, description: string): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response: any = await $repositories.userPaymentTokens.deduct(userId, amount, description)
      if (!response.data) {
        return null
      }

      return response.data
    } catch (e: any) {
      console.error(`Failed to deduct token`, e)
      error.value = `Failed to deduct token`
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function refundTo(userId: string, amount: number, description: string): Promise<any> {
    isLoading.value = true
    error.value = null

    try {
      let response: any = await $repositories.userPaymentTokens.refundTo(userId, amount, description)
      if (!response.data) {
        return null
      }

      return response.data
    } catch (e: any) {
      console.error(`Failed to deduct token`, e)
      error.value = `Failed to deduct token`
      return null
    } finally {
      isLoading.value = false
    }
  }

  const totalUserPaymentTokens = computed(() => userPaymentTokens.value.length)

  return {
    userPaymentTokens,
    userPaymentToken,
    isLoading,
    error,
    totalUserPaymentTokens,
    ...crudActions,
    available,
    availableForCompany,
    openingBalances,
    openingBalanceByDate,
    add,
    deduct,
    refundTo,
  }
})
