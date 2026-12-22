export default defineNuxtPlugin((nuxtApp) => {
  const isReloading = ref(false)

  const reloadApp = (forceLogout = false) => {
    if (isReloading.value) return
    isReloading.value = true

    if (forceLogout) {
      localStorage.clear()
      sessionStorage.clear()
    }

    window.location.reload()
  }

  nuxtApp.hook("app:chunkError", ({ error }) => {
    reloadApp()
  })

  nuxtApp.hook("app:manifest:update", () => {
    reloadApp()
  })
})
