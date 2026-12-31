<template>
  <div
    id="banks-documents-alliance-bank-documents"
    class="bank-documents"
  >
    <div class="documents">
      <DcrBankAccountOpeningAllianceBank
        ref="dcrRef"
        v-bind="props.resolutionDocument"
        @updated="emit('updated')"
      />
      <template v-if="controller.showAllResolutions(props.isShowAllResolutions, props.isShowAllDocuments)">
        <DcrBankAccountOpeningCurrent
          ref="currentRef"
          v-bind="props.resolutionDocument"
          @updated="emit('updated')"
        />
      </template>
      <template v-if="props.isShowAllDocuments">
        <NoConstitutionDeclaration
          ref="noConstiDeclarationRef"
          :company-id="controller.companyId.value"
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
        <IdentificationDocumentWatermark
          v-for="(director, i) in controller.directors.value"
          v-bind="controller.getIdentificationDocumentWatermarkProps(director)"
          :ref="
            (el) => {
              controller.setIdentificationRefs(el, i)
            }
          "
        />
      </template>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import NoConstitutionDeclaration from "~/components/LegalDocuments/NoConstitutionDeclaration.vue"
  import DcrBankAccountOpeningAllianceBank from "~/components/Resolutions/DcrBankAccountOpeningAllianceBank.vue"
  import DcrBankAccountOpeningCurrent from "~/components/Resolutions/DcrBankAccountOpeningCurrent.vue"
  import IdentificationDocumentWatermark from "~/components/Identifications/IdentificationDocumentWatermark.vue"
  import { AllianceBankDocumentsController } from "~/scripts/components/banks/documents/AllianceBankDocumentsController"
  import { type IPropsBankDocument } from "~/scripts/props/PropsBankDocument"

  const props = defineProps<IPropsBankDocument>()

  const emit = defineEmits(["updated"])

  const dcrRef = ref(null)
  const currentRef = ref(null)
  const noConstiDeclarationRef = ref(null)

  const controller = new AllianceBankDocumentsController(props.companyId, emit)

  watch(
    () => props.companyId,
    (newVal) => {
      controller.setCompanyId(newVal)
    }
  )

  watch(
    dcrRef,
    (newVal) => {
      controller.setDcrRef(newVal)
    },
    { immediate: true }
  )

  watch(
    currentRef,
    (newVal) => {
      controller.setCurrentRef(newVal)
    },
    { immediate: true }
  )

  watch(
    noConstiDeclarationRef,
    (newVal) => {
      controller.setNoConstiDeclarationRef(newVal)
    },
    { immediate: true }
  )

  defineExpose({
    getBranchId: controller.getBranchId.bind(controller),
    getSignatories: controller.getSignatories.bind(controller),
    getSignatoryType: controller.getSignatoryType.bind(controller),
    getAuthorisedPersonsForOnlineBanking: controller.getAuthorisedPersonsForOnlineBanking.bind(controller),
    getOtherDetails: controller.getOtherDetails.bind(controller),
    downloadPdfs: controller.downloadPdfs.bind(controller),
    getPdfPages: controller.getPdfPages.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Banks/Documents/BankDocuments" as *;
  @use "~/assets/scss/components/Banks/Documents/AllianceBankDocuments" as *;
</style>
