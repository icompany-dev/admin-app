import { useGeminiAiStore } from "~/stores/GeminiAi"
import { GeminiAiJobResponse } from "../models/GeminiAiJobResponse"
import { GeminiAiJobStatusResponse } from "../models/GeminiAiJobStatusResponse"
import { Error } from "./Error"
import { File as UploadedFile } from "../models/File"

interface GeminiBroadcastPayload {
  job_uuid: string
  success: boolean
  result: string | null
  requires_fetch: boolean
  error: string | null
}

export class GeminiAi {
  static FILE_TYPE_PDF = "application/pdf"

  geminiAi = useGeminiAiStore()

  aiResponses: GeminiAiJobResponse[] = []
  jobStatuses: GeminiAiJobStatusResponse[] = []

  private activeChannels: Set<string> = new Set()

  constructor() {}

  async fetchJobStatus(jobId: string): Promise<void> {
    try {
      let existingJobStatus = this.jobStatuses.find((js: GeminiAiJobStatusResponse) => {
        return js.jobId === jobId
      })

      let response = await this.geminiAi.getJobStatus(jobId)
      if (this.geminiAi.error) {
        throw this.geminiAi.error
      }

      if (existingJobStatus) {
        existingJobStatus.convertFromResponse(response)
      } else {
        this.jobStatuses.push(response)
      }
    } catch (e: any) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let errorMessage: Error = new Error()
        errorMessage.setForFetchCustom("AI Job Status", "Status Proses AI")
        errorMessage.handle()
      }
    }
  }

  async runOcrFromImage(imageFile: File, prompt: string): Promise<GeminiAiJobResponse> {
    prompt = prompt.replace(/\n/g, " ")
    let aiResponse = new GeminiAiJobResponse()

    try {
      let response = await this.generateFromImage(prompt, imageFile, imageFile.name)
      if (response) {
        aiResponse = new GeminiAiJobResponse(response)
        this.aiResponses.push(aiResponse)

        let newJobStatusResponse = new GeminiAiJobStatusResponse()
        newJobStatusResponse.jobId = aiResponse.jobId
        this.jobStatuses.push(newJobStatusResponse)
      }
    } catch (e: any) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let errorMessage: Error = new Error()
        errorMessage.setForCUD()
        errorMessage.handle()
      }
    }

    return aiResponse
  }

  // File --> must be an object resulted from upload to our AWS S3
  async runOcrFromPdf(file: UploadedFile, prompt: string, filename: string): Promise<GeminiAiJobResponse> {
    prompt = prompt.replace(/\n/g, " ")
    if (!file.url) {
      let errorMessage: Error = new Error()
      errorMessage.setForIncorrectFileTypePdf()
      throw errorMessage
    }

    let aiResponse = new GeminiAiJobResponse()

    try {
      let response = await this.generateFromPdfFile(prompt, file.url, filename)
      if (response) {
        aiResponse = new GeminiAiJobResponse(response)
        this.aiResponses.push(aiResponse)

        let newJobStatusResponse = new GeminiAiJobStatusResponse()
        newJobStatusResponse.jobId = aiResponse.jobId
        this.jobStatuses.push(newJobStatusResponse)
      }
    } catch (e: any) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let errorMessage: Error = new Error()
        errorMessage.setForCUD()
        errorMessage.handle()
      }
    }

    return aiResponse
  }

  async askGemini(prompt: string): Promise<GeminiAiJobResponse> {
    prompt = prompt.replace(/\n/g, " ")
    let aiResponse = new GeminiAiJobResponse()

    try {
      let response = await this.generateFromText(prompt)
      if (response) {
        aiResponse = new GeminiAiJobResponse(response)
        this.aiResponses.push(aiResponse)

        let newJobStatusResponse = new GeminiAiJobStatusResponse()
        newJobStatusResponse.jobId = aiResponse.jobId
        this.jobStatuses.push(newJobStatusResponse)
      }
    } catch (e: any) {
      if (e instanceof Error) {
        e.handle()
      } else {
        let errorMessage: Error = new Error()
        errorMessage.setForCUD()
        errorMessage.handle()
      }
    }

    return aiResponse
  }

  // Private functions
  fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = () => {
        const result = reader.result
        if (typeof result === "string") {
          resolve(result.split(",")[1])
        } else {
          reject(new Error().setForCUD())
        }
      }

      reader.onerror = (error) => {
        console.error("fileToBase64: Error reading file:", error)
        reject(error)
      }

      try {
        reader.readAsDataURL(file)
      } catch (e) {
        console.error("fileToBase64: Synchronous error calling readAsDataURL:", e)
        reject(e)
      }
    })
  }

  async generateFromText(prompt: string): Promise<GeminiAiJobResponse> {
    return await this.geminiAi.generateFromText(prompt)
  }

  async generateFromImage(prompt: string, imageFile: File, filename: string): Promise<GeminiAiJobResponse> {
    const mimeType = imageFile.type
    const base64Image = await this.fileToBase64(imageFile)

    return await this.geminiAi.generateFromImage(prompt, base64Image, mimeType, filename)
  }

  async generateFromPdfFile(prompt: string, fileUrl: string, filename: string): Promise<GeminiAiJobResponse> {
    return await this.geminiAi.generateFromPdf(prompt, fileUrl, filename)
  }

  listenToJob(
    jobId: string,
    onUpdate?: (jobId: string, success: boolean) => void,
    onFallbackToPolling?: (jobId: string) => void
  ): void {
    if (!import.meta.client || !jobId) return

    const { $echo } = useNuxtApp()

    // 1. Immediate fallback if Echo plugin failed to initialize
    if (!$echo) {
      onFallbackToPolling?.(jobId)
      return
    }

    const pusherConnection = ($echo as any).connector?.pusher?.connection
    const connectionState: string | undefined = pusherConnection?.state

    // 2. Immediate fallback if WebSocket is already in a failed/unavailable state
    if (connectionState === "unavailable" || connectionState === "failed") {
      onFallbackToPolling?.(jobId)
      return
    }

    const channelName = `gemini.task.${jobId}`
    if (this.activeChannels.has(channelName)) return
    this.activeChannels.add(channelName)

    let fallbackTriggered = false
    const triggerFallback = (reason: string) => {
      if (fallbackTriggered) return
      fallbackTriggered = true
      console.warn(`Reverb fallback triggered for ${channelName} (${reason}). Reverting to polling.`)
      this.leaveJobChannel(jobId)
      onFallbackToPolling?.(jobId)
    }

    // 3. Safety timer: if socket doesn't reach 'connected' within 3s, fall back silently
    const connectTimeout = setTimeout(() => {
      if (pusherConnection?.state !== "connected") {
        triggerFallback("connection timeout > 3s")
      }
    }, 3000)

    // Listen for runtime socket drops while waiting on a long PDF job
    const onStateChange = (states: { current: string }) => {
      if (states.current === "unavailable" || states.current === "failed" || states.current === "disconnected") {
        clearTimeout(connectTimeout)
        pusherConnection?.unbind("state_change", onStateChange)
        triggerFallback(`socket state: ${states.current}`)
      }
    }
    pusherConnection?.bind("state_change", onStateChange)

    $echo
      .private(channelName)
      .listen(".task.completed", async (event: GeminiBroadcastPayload) => {
        clearTimeout(connectTimeout)
        pusherConnection?.unbind("state_change", onStateChange)

        try {
          if (!event.success) {
            const errorMessage = new Error()
            errorMessage.setForCUD()
            errorMessage.handle()
          } else if (event.requires_fetch) {
            await this.fetchJobStatus(jobId)
          } else {
            this.applyBroadcastResult(jobId, event)
          }
        } finally {
          this.leaveJobChannel(jobId)
          onUpdate?.(jobId, event.success)
        }
      })
      .error((err: any) => {
        clearTimeout(connectTimeout)
        pusherConnection?.unbind("state_change", onStateChange)

        // Instead of showing an error toast to the user, silently fall back to polling
        if (onFallbackToPolling) {
          triggerFallback(`channel error: ${err?.status || "auth/ws error"}`)
        } else {
          this.leaveJobChannel(jobId)
          onUpdate?.(jobId, false)
          const errorMessage = new Error()
          errorMessage.setForFetchCustom("AI Job Status", "Status Proses AI")
          errorMessage.handle()
        }
      })
  }

  private applyBroadcastResult(jobId: string, event: GeminiBroadcastPayload): void {
    const existingJobStatus = this.jobStatuses.find((js: GeminiAiJobStatusResponse) => js.jobId === jobId)

    const normalizedPayload = {
      job_id: jobId,
      job_uuid: jobId,
      status: event.success ? "completed" : "failed",
      result: event.result,
      error_message: event.error,
    }

    if (existingJobStatus) {
      existingJobStatus.convertFromResponse(normalizedPayload as any)
    } else {
      const newStatus = new GeminiAiJobStatusResponse()
      newStatus.convertFromResponse(normalizedPayload as any)
      this.jobStatuses.push(newStatus)
    }
  }

  leaveJobChannel(jobId: string): void {
    const channelName = `gemini.task.${jobId}`
    if (import.meta.client && this.activeChannels.has(channelName)) {
      const { $echo } = useNuxtApp()
      $echo?.leave(channelName)
      this.activeChannels.delete(channelName)
    }
  }

  cleanupListeners(): void {
    if (!import.meta.client) return
    const { $echo } = useNuxtApp()

    this.activeChannels.forEach((channelName) => {
      $echo?.leave(channelName)
    })
    this.activeChannels.clear()
  }
}
