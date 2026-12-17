<template>
  <span
    @click.stop="controller.onOpenNricClicked()"
    class="action-clickable"
    title="Identification"
    id="quick-generate-identification"
  >
    <i
      class="icon-link fa-solid"
      :class="controller.identificationIcon"
    />
  </span>

  <Teleport to="body">
    <Transition name="nric-drawer">
      <div
        v-if="controller.isShowNric.value"
        class="nric-display-drawer"
        @click.self="controller.onCloseNricClicked()"
      >
        <div class="nric-document-content">
          <IdentificationDocumentWatermark
            v-bind="controller.identificationDocumentWatermarkProps"
            ref="identificationRef"
          />
        </div>

        <div class="nric-document-editor">
          <div class="nric-document-editor-input-wrapper">
            <div class="label">Document Title:</div>
            <input
              type="text"
              v-model="controller.nricDownloadTitle.value"
              class="form-control"
            />
          </div>

          <div class="nric-document-editor-input-wrapper">
            <div class="label">Document Subtitle:</div>
            <input
              type="text"
              v-model="controller.nricDownloadSubtitle.value"
              class="form-control"
            />
          </div>

          <div class="nric-document-editor-input-wrapper">
            <div class="label">Purpose Watermark:</div>
            <input
              type="text"
              v-model="controller.nricDownloadPurpose.value"
              class="form-control"
            />
          </div>

          <div class="action-buttons">
            <button
              type="button"
              class="btn btn-sm btn-submit"
              :disabled="controller.isDownloadDisabled"
              :class="{ 'is-loading': controller.isLoading }"
              @click="controller.onDownloadNricClicked()"
            >
              Download
            </button>

            <button
              type="button"
              class="btn btn-sm btn-danger"
              @click="controller.onCloseNricClicked()"
            >
              Close
            </button>
          </div>

          <div
            v-if="controller.downloadError.value"
            class="text-danger mt-2"
          >
            {{ controller.downloadError.value }}
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script lang="ts" setup>
  import IdentificationDocumentWatermark from "~/components/Identifications/IdentificationDocumentWatermark.vue"
  import { IdentificationController } from "~/scripts/components/quick-generate/IdentificationController"

  const props = defineProps({
    title: {
      type: String,
      default: "",
    },
    subtitle: {
      type: String,
      default: "",
    },
    purpose: {
      type: String,
      default: "BANK ACCOUNT OPENING PURPOSE ONLY",
    },
    name: {
      type: String,
      default: "",
    },
    identificationNumber: {
      type: String,
      default: "",
    },
    identificationType: {
      type: String,
      default: "mykad",
    },
    front: {
      type: [String, Object],
      default: null,
    },
    back: {
      type: [String, Object],
      default: null,
    },
    fileId: {
      type: String,
      default: "",
    },
    userId: {
      type: String,
      default: "",
    },
    companyId: {
      type: String,
      default: "BANK ACCOUNT OPENING PURPOSE ONLY",
    },
  })

  const identificationRef = ref(null)

  const controller = new IdentificationController(props)

  watch(
    identificationRef,
    (newVal) => {
      controller.setIdentificationRef(newVal)
    },
    { immediate: true }
  )

  onBeforeUnmount(() => {
    controller.clearObjectUrls()
  })

  defineExpose({
    show: controller.onOpenNricClicked.bind(controller),
    close: controller.onCloseNricClicked.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/QuickGenerate/Identification" as *;
</style>
