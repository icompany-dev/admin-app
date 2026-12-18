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
            :key="controller.previewVersion.value"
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

          <div class="nric-document-editor-input-wrapper">
            <div class="label">Front Image:</div>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf,.pdf"
              class="form-control"
              :disabled="controller.isLoading"
              @change="controller.onUploadFile($event, 'front')"
            />

            <div
              v-if="controller.uploadedFrontId.value"
              class="text-success mt-1"
            >
              <i class="fa-solid fa-check" />
              Uploaded
            </div>
          </div>

          <div class="nric-document-editor-input-wrapper">
            <div class="label">Back Image:</div>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf,.pdf"
              class="form-control"
              :disabled="controller.isLoading"
              @change="controller.onUploadFile($event, 'back')"
            />

            <div
              v-if="controller.uploadedBackId.value"
              class="text-success mt-1"
            >
              <i class="fa-solid fa-check" />
              Uploaded
            </div>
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
              :disabled="controller.isUploading.value"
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
      default: "",
    },
  })

  const emit = defineEmits(["uploaded"])

  const identificationRef = ref(null)

  const controller = new IdentificationController(props, emit)

  watch(
    identificationRef,
    (newVal) => {
      controller.setIdentificationRef(newVal)
    },
    { immediate: true }
  )

  watch(
    () => controller.identificationKey,
    () => {
      controller.resetIdentification()
    }
  )

  onBeforeUnmount(() => {
    controller.resetIdentification()
  })

  defineExpose({
    show: controller.onOpenNricClicked.bind(controller),
    close: controller.onCloseNricClicked.bind(controller),
    getUploadedFiles: controller.getUploadedFiles.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/QuickGenerate/Identification" as *;
</style>
