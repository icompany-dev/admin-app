// plugins/echo.client.ts
import Echo from "laravel-echo"
import Pusher from "pusher-js"

declare global {
  interface Window {
    Pusher: typeof Pusher
  }
}

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig().public

  // Required globally by laravel-echo
  window.Pusher = Pusher

  const echo = new Echo({
    broadcaster: "reverb",
    key: config.reverbKey,
    wsHost: config.reverbHost,
    wsPort: config.reverbPort,
    wssPort: config.reverbPort,
    forceTLS: config.reverbScheme === "https",
    enabledTransports: ["ws", "wss"],

    // Authenticate private channels using your API Bearer token
    authorizer: (channel: { name: string }) => ({
      authorize: async (socketId: string, callback: Function) => {
        try {
          // Replace with however you store your auth token (useCookie / Pinia / localStorage)
          const cookiePrefix = `auth.${config.appName}_${config.appEnv}_`
          const token = useCookie(`${cookiePrefix}_token`).value

          const response = await $fetch(`${config.apiBaseUrl}broadcasting/auth`, {
            method: "POST",
            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: {
              socket_id: socketId,
              channel_name: channel.name,
            },
          })

          callback(null, response)
        } catch (error) {
          callback(error, null)
        }
      },
    }),
  })

  return {
    provide: {
      echo,
    },
  }
})
