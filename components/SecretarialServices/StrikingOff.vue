<template>
  <div
    id="secretarial-services-striking-off"
    class="secretarial-service-application"
  >
    <div class="service-application">
      <StrikingOffApplication
        v-bind="controller.applicationProps"
        @company="controller.onCompanyUpdated($event)"
        @paymentOrderId="controller.onPaymentOrderIdUpdated($event)"
        @documentSelected="controller.onDocumentTargetSelected($event)"
        @download="controller.onDownloadClicked()"
        @showPdf="controller.onShowPdf($event)"
      />
    </div>
    <div class="document-container">
      <TransitionGroup name="slide-left">
        <component
          v-if="!controller.showPdfViewer"
          ref="documentRef"
          :is="activeDocumentComponent"
          :company-id="controller.companyId.value"
          :view-type="'existing'"
          :application-id="controller.applicationId.value"
          :target-id="controller.paymentOrderId.value"
          :target-type="controller.target"
        />
        <PdfViewer
          v-if="controller.showPdfViewer"
          :company-id="controller.application.value.companyId"
          :pdf-url="controller.pdfUrl.value"
          :filename="'filename.pdf'"
          :can-zoom="false"
          @zoom="controller.onZoomPdf($event)"
        />
      </TransitionGroup>
      <Teleport to="body">
        <Transition name="fade">
          <div
            class="document-view show"
            v-if="controller.zoomLevel.value > 0"
            @click.self="controller.onMinimizePdf()"
          >
            <PdfViewer
              :company-id="controller.application.value.companyId"
              :pdf-url="controller.pdfUrl.value"
              :filename="'filename.pdf'"
              :can-zoom="false"
              :zoom-level="1"
              @zoom="controller.onMinimizePdf()"
            />
          </div>
        </Transition>
      </Teleport>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import PdfViewer from "@/components/DocumentViewers/PdfViewer.vue"
  import ReceiptInvoiceService from "../CompanyServices/ReceiptInvoiceService.vue"
  import StrikingOffApplication from "../Services/StrikingOffApplication.vue"
  import StrikingOffService from "../CompanyServices/StrikingOffService.vue"
  import { StrikingOffController } from "~/scripts/components/secretarial-services/StrikingOffController"
  import type { IPropsSecretarialService } from "~/scripts/props/PropsSecretarialService"
  import { DocumentTargets } from "~/scripts/constants/DocumentTargets"

  const props = defineProps<IPropsSecretarialService>()

  const emit = defineEmits(["company", "paymentOrderId"])

  const documentRef = ref(null)

  const controller = new StrikingOffController(props, emit)

  const componentMap: Record<string, any> = {
    [DocumentTargets.TARGET_RECEIPT]: ReceiptInvoiceService,
    [DocumentTargets.TARGET_STRIKING_OFF_RESOLUTION]: StrikingOffService,
  }

  const activeDocumentComponent = computed(() => {
    const target = controller.selectedDocumentTarget.value
    return target && componentMap[target] ? componentMap[target] : null
  })

  watch(
    documentRef,
    (newVal) => {
      controller.setDocumentRef(newVal)
    },
    { immediate: true }
  )
</script>

<style lang="scss">
  @use "~/assets/scss/components/SecretarialServices/SecretarialService" as *;
  @use "~/assets/scss/components/SecretarialServices/StrikingOff" as *;
</style>
