<template>
  <div id="dcr-bank-account-opening-bank-rakyat">
    <Paper
      :paper-orientation="PaperOrientation.Portrait"
      :is-loader="true"
      :show-page-number="false"
      v-if="controller.isLoading.value"
    >
      <template #paperContent>
        <LoaderPrepare
          :label="controller.loaderLabel"
          :sublabel="controller.loaderSublabel"
        />
      </template>
    </Paper>
    <template v-if="!controller.isLoading.value">
      <Paper
        v-for="(page, index) in controller.pages.value"
        :paper-orientation="PaperOrientation.Portrait"
        :additional-css-class="'resolution'"
        :total-pages="controller.totalPages()"
        :page-number="index + 1"
        :show-ear-mark="true"
        :ear-mark-text="'DCR'"
        :show-watermark="props.showWatermark"
        :watermark-text="props.watermarkText"
      >
        <template
          #paperMargins
          v-if="controller.isDocumentEditable()"
        >
          <div
            v-if="index === 0"
            class="paper-tag point-left select-branch"
          >
            <span>Insert Information</span>
          </div>

          <div
            v-if="index === 0"
            class="paper-tag point-right signatory-type"
          >
            <span>Insert Information</span>
          </div>

          <div
            v-if="index === 1"
            class="paper-tag point-left authorised-signatory"
          >
            <span>Insert Information</span>
          </div>
        </template>

        <template #paperContent>
          <div
            class="company-detail-head"
            :class="{ 'maybank-other-pages': index > 0 }"
          >
            <div class="company-name">
              {{ controller.companyName() }}
            </div>
            <div class="company-registration-number">
              Company No: [{{ controller.registrationNumberNew() }} ({{ controller.registrationNumberOld() }})]
            </div>
            <div v-if="index === 0">
              <br />
              (Incorporated in Malaysia)
            </div>

            <div v-if="index === 0">
              <br />
              (also referred to as the “
              <b>Company</b>
              ”)
            </div>
          </div>
          <div
            class="resolution-title"
            :class="{ 'maybank-other-pages': index > 0 }"
          >
            <span v-if="index === 0">
              {{ controller.resolutionTitle() }}
            </span>
            <span v-if="index > 0">
              (Directors’ Resolution in Writing Re: Opening of Bank Account with Bank Kerjasama Rakyat Malaysia Berhad –
              cont’d)
            </span>
          </div>
          <div class="resolution-content">
            <div v-html="page" />
          </div>
          <div
            class="resolution-date"
            v-if="index + 1 >= controller.signatureStartOnPage.value"
          >
            <b>Dated:</b>
            <br />
            <span class="date unknown">to be determined</span>
          </div>
          <div
            class="signature-section"
            v-if="index + 1 >= controller.signatureStartOnPage.value"
          >
            <div class="signature-title">
              {{ controller.signatureTitle() }}
            </div>
            <div
              class="signature-item"
              v-for="(signatureItem, i) in controller.getSignatureOnCurrentPage(index + 1)"
              :key="index"
            >
              <Signature
                :signature-item="signatureItem"
                :is-tinted="true"
                :tint-label="'Sign after you received the document'"
                @is-enlarged="controller.handleEnlargedSignaturePad($event)"
                @signed="emit('signed', $event)"
              />
            </div>
          </div>
        </template>
      </Paper>
      <Paper
        v-for="(page, index) in controller.pageRangeForSignatures()"
        :paper-orientation="PaperOrientation.Portrait"
        :additional-css-class="'resolution'"
        :total-pages="controller.totalPages()"
        :page-number="page"
        :show-ear-mark="true"
        :ear-mark-text="'DCR'"
        :show-watermark="props.showWatermark"
        :watermark-text="props.watermarkText"
      >
        <template #paperContent>
          <div class="company-detail-head maybank-other-pages">
            <div class="company-name">
              {{ controller.companyName() }}
            </div>
            <div class="company-registration-number">
              [Company No: {{ controller.registrationNumberNew() }} ({{ controller.registrationNumberOld() }})]
            </div>
          </div>
          <div class="resolution-title maybank-other-pages">
            (Directors’ Resolution in Writing Re: Opening of Bank Account with Bank Kerjasama Rakyat Malaysia Berhad –
            cont’d)
          </div>
          <div
            class="resolution-date"
            v-if="page >= controller.signatureStartOnPage.value"
          >
            <b>Dated:</b>
            <br />
            <span class="date unknown">to be determined</span>
          </div>
          <div class="signature-section">
            <div
              class="signature-title"
              v-if="page === controller.signatureStartOnPage.value"
            >
              {{ controller.signatureTitle() }}
            </div>

            <div
              class="signature-item"
              v-for="(signatureItem, i) in controller.getSignatureOnCurrentPage(page)"
              :key="index"
            >
              <Signature
                :signature-item="signatureItem"
                :is-tinted="true"
                :tint-label="'Sign after you received the document'"
                @is-enlarged="controller.handleEnlargedSignaturePad($event)"
                @signed="emit('signed', $event)"
              />
            </div>
          </div>
        </template>
      </Paper>
    </template>
  </div>
</template>

<script setup lang="ts">
  import Paper from "~/components/Papers/Paper.vue"
  import LoaderPrepare from "~/components/Loaders/Prepare.vue"
  import Signature from "../Signatures/Signature.vue"
  import { DcrBankAccountOpeningBankRakyatController } from "~/scripts/components/resolutions/DcrBankAccountOpeningBankRakyatController"
  import { PaperOrientation } from "~/scripts/constants/Paper"
  import type { IPropsResolutionDocument } from "~/scripts/props/PropsResolutionDocument.js"
  import type { CompanyBankAccountOpening } from "~/scripts/models/CompanyBankAccountOpening.js"

  const props = defineProps<IPropsResolutionDocument<CompanyBankAccountOpening>>()

  const emit = defineEmits(["startLoading", "doneLoading", "signed"])

  const controller = new DcrBankAccountOpeningBankRakyatController(
    props.companyId,
    props.applicationId,
    null,
    props.isInPreviewMode,
    props.showWatermark,
    props.watermarkText,
    emit,
    props.bankId ?? ""
  )

  watch(
    () => props.applicationId,
    (newVal) => {
      controller.setApplicationId(newVal)
    }
  )

  watch(
    () => props.isInPreviewMode,
    (newVal) => {
      controller.setIsInPreviewMode(newVal)
      controller.setContent()
    }
  )

  watch(
    () => controller.pages.value,
    async () => {
      await nextTick()
      controller.attachEventListeners()
    },
    { immediate: true }
  )

  watch(
    () => props.showWatermark,
    (newVal) => {
      controller.setShowWatermark(newVal)
    }
  )

  watch(
    () => props.watermarkText,
    (newVal) => {
      controller.setWatermarkText(newVal)
    }
  )

  defineExpose({
    totalPages: controller.totalPages.bind(controller),
    getApplication: controller.getApplication.bind(controller),
    updateApplicationContent: controller.updateApplicationContent.bind(controller),
    isLoading: controller.isLoading.value,
    getAuthorisedPersonsForOnlineBanking: controller.getAuthorisedPersonsForOnlineBanking.bind(controller),
    getSignatoryType: controller.getSignatoryType.bind(controller),
    getSignatories: controller.getSignatories.bind(controller),
    getBranchId: controller.getBranchId.bind(controller),
    getOtherDetails: controller.getOtherDetails.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Resolutions/BankAccountOpening" as *;
  @use "~/assets/scss/components/Resolutions/DcrBankAccountOpeningBankRakyat" as *;
</style>
