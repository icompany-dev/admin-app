<template>
  <div
    id="banks-documents-bank-rakyat-documents"
    class="bank-documents"
  >
    <div class="documents">
      <DcrBankAccountOpeningBankRakyat
        ref="dcrRef"
        v-bind="props.resolutionDocument"
        @updated="emit('updated')"
      />
      <template v-if="props.isShowAllDocuments">
        <NoConstitutionDeclaration
          v-if="!controller.hasConstitution.value"
          :company-id="controller.companyId.value"
          :document-date="props.resolutionDocument.application?.documentDate ?? ''"
          v-bind="
            controller.getDeclarationRecipient(props.resolutionDocument.bankId, props.resolutionDocument.application)
          "
        />
        <div
          class="document pdf-file"
          v-for="(document, index) in controller.documentsToDisplay"
          :key="index"
          :class="{
            'no-document-display': !controller.hasDocument(index),
          }"
        >
          <div
            class="overlay"
            v-if="!controller.hasDocument(index)"
          >
            <span
              class="click-to-preview"
              v-html="controller.documentName(index)"
            />
          </div>
          <canvas
            :ref="
              (el) => {
                return controller.setCanvasesForDocument(index, 1, el as HTMLCanvasElement | null)
              }
            "
          />
        </div>
      </template>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import NoConstitutionDeclaration from "~/components/LegalDocuments/NoConstitutionDeclaration.vue"
  import DcrBankAccountOpeningBankRakyat from "@/components/Resolutions/DcrBankAccountOpeningBankRakyat.vue"
  import { BankRakyatDocumentsController } from "~/scripts/components/banks/documents/BankRakyatDocumentsController"
  import { PropsResolutionDocument } from "~/scripts/props/PropsResolutionDocument"
  import { CompanyBankAccountOpening } from "~/scripts/models/CompanyBankAccountOpening"

  const props = defineProps({
    companyId: {
      type: String,
      required: true,
    },
    resolutionDocument: {
      type: PropsResolutionDocument<CompanyBankAccountOpening>,
      required: true,
    },
    isShowAllDocuments: {
      type: Boolean,
      default: false,
    },
  })

  const emit = defineEmits(["updated"])

  const dcrRef = ref(null)

  const controller = new BankRakyatDocumentsController(props.companyId, emit)

  watch(
    () => [props.companyId, props.isShowAllDocuments, props.resolutionDocument.application?.status] as const,
    async ([companyId, isShowAllDocuments]) => {
      controller.companyId.value = companyId

      if (!isShowAllDocuments) {
        return
      }

      await controller.setCompanyId(companyId)
    },
    { immediate: true }
  )

  watch(
    dcrRef,
    (newVal) => {
      controller.setDcrRef(newVal)
    },
    { immediate: true }
  )

  defineExpose({
    getBranchId: controller.getBranchId.bind(controller),
    getSignatories: controller.getSignatories.bind(controller),
    getSignatoryType: controller.getSignatoryType.bind(controller),
    getAuthorisedPersonsForOnlineBanking: controller.getAuthorisedPersonsForOnlineBanking.bind(controller),
    getOtherDetails: controller.getOtherDetails.bind(controller),
    getPdfPages: controller.getPdfPages.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Banks/Documents/BankDocuments" as *;
  @use "~/assets/scss/components/Banks/Documents/BankRakyatDocuments" as *;
</style>
