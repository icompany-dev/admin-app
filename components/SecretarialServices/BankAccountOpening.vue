<template>
  <div
    id="secretarial-services-bank-account-opening"
    class="secretarial-service-application"
  >
    <div class="service-application">
      <BankAccountOpeningApplication
        v-bind="controller.applicationProps"
        @company="controller.onCompanyUpdated($event)"
        @paymentOrderId="controller.onPaymentOrderIdUpdated($event)"
        @documentSelected="controller.onDocumentTargetSelected($event)"
        @download="controller.onDownloadClicked()"
        @generate="controller.onGenerateClicked($event)"
        @generate-no-constitution="controller.onGenerateNoConstitutionClicked($event)"
      />
    </div>
    <div class="document-container">
      <component
        ref="documentRef"
        :is="activeDocumentComponent"
        :company-id="controller.companyId.value"
        :view-type="'existing'"
        :application-id="controller.applicationId.value"
        :target-id="controller.paymentOrderId.value"
        :target-type="controller.target"
        :bank-id="controller.application.value.bankId"
        :pdf-url="controller.generatedDocumentUrl"
        :filename="controller.generatedDocumentName"
      />
    </div>

    <div class="no-constitution-document-container">
      <NoConstitutionDeclaration
        v-if="controller.companyId.value"
        ref="noConstitutionDeclarationRef"
        :company-id="controller.companyId.value"
        :is-in-preview-mode="false"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
  import BankAccountOpeningService from "../CompanyServices/BankAccountOpeningService.vue"
  import ReceiptInvoiceService from "../CompanyServices/ReceiptInvoiceService.vue"
  import BankAccountOpeningApplication from "../Services/BankAccountOpeningApplication.vue"
  import { BankAccountOpeningController } from "~/scripts/components/secretarial-services/BankAccountOpeningController"
  import type { IPropsSecretarialService } from "~/scripts/props/PropsSecretarialService"
  import { DocumentTargets } from "~/scripts/constants/DocumentTargets"
  import NoConstitutionDeclaration from "../LegalDocuments/NoConstitutionDeclaration.vue"

  const props = defineProps<IPropsSecretarialService>()

  const emit = defineEmits(["company", "paymentOrderId"])

  const documentRef = ref(null)
  const noConstitutionDeclarationRef = ref(null)

  const controller = new BankAccountOpeningController(props, emit)

  const componentMap: Record<string, any> = {
    [DocumentTargets.TARGET_OPEN_BANK_ACCOUNT_RESOLUTIONS]: BankAccountOpeningService,
    [DocumentTargets.TARGET_RECEIPT]: ReceiptInvoiceService,
  }

  const activeDocumentComponent = computed(() => {
    if (controller.isLoading.value) {
      return null
    }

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

  watch(
    noConstitutionDeclarationRef,
    (newVal) => {
      controller.setNoConstitutionDeclarationRef(newVal)
    },
    { immediate: true }
  )
</script>

<style lang="scss">
  @use "~/assets/scss/components/SecretarialServices/SecretarialService" as *;
  @use "~/assets/scss/components/SecretarialServices/BankAccountOpening" as *;
</style>
