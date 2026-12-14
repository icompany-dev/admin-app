<template>
  <div
    id="striking-off-service"
    class="cosec-service-documents"
    :class="{ 'full-size': props.isDocumentEnlarged }"
  >
    <div
      class="documents-section"
      :class="{ invert: controller.showMcrFirst.value }"
      v-keyboard-click
      @click="emit('zoomIn')"
      :style="controller.getZoomStyle()"
    >
      <TransitionGroup
        name="flip"
        tag="div"
        class="document-transition-wrapper"
      >
        <Section550
          ref="section550Ref"
          :company-id="controller.companyId"
          @signed="controller.onSection550Signed($event)"
          @information-complete-changed="emit('informationCompleteChanged', $event)"
        />
      </TransitionGroup>
    </div>
    <Teleport to="body">
      <SignAllConfirmation
        ref="signAllPopupRef"
        @proceed="controller.onSignAll()"
      />
    </Teleport>
  </div>
</template>

<script setup lang="ts">
  import Section550 from "../LegalDocuments/Section550.vue"
  import { EmitMessages } from "~/scripts/constants/EmitMessages"
  import { StrikingOffController } from "~/scripts/components/service-wrappers/StrikingOffController"

  const props = defineProps({
    companyId: {
      type: String,
      required: true,
    },
    applicationId: {
      type: String,
      default: null,
    },
    isDocumentEnlarged: {
      type: Boolean,
      default: false,
    },
    isInPreviewMode: {
      type: Boolean,
      default: true,
    },
    showWatermarkText: {
      type: Boolean,
      default: true,
    },
    watermarkText: {
      type: String,
      default: "DRAFT",
    },
  })

  const dcrRef = ref(null)
  const mcrRef = ref(null)
  const section550Ref = ref(null)
  const checklistRef = ref(null)
  const clearanceLetterRef = ref(null)
  const supportingLetterRef = ref(null)
  const signAllPopupRef = ref(null)

  const emit = defineEmits([...EmitMessages.APPLICATION_DOCUMENT_SERVICE, "informationCompleteChanged"])

  const controller = new StrikingOffController(props.companyId, emit, props.applicationId)

  watch(
    () => props.isInPreviewMode,
    (newVal) => {
      controller.isInPreviewMode.value = newVal
    },
    { immediate: true }
  )

  watch(
    () => props.applicationId,
    (newVal) => {
      controller.setApplicationId(newVal)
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
    mcrRef,
    (newVal) => {
      controller.setMcrRef(newVal)
    },
    { immediate: true }
  )

  watch(
    section550Ref,
    (newVal) => {
      controller.setSection550Ref(newVal)
    },
    { immediate: true }
  )

  watch(
    checklistRef,
    (newVal) => {
      controller.setChecklistRef(newVal)
    },
    { immediate: true }
  )

  watch(
    clearanceLetterRef,
    (newVal) => {
      controller.setClearanceLetterRef(newVal)
    },
    { immediate: true }
  )

  watch(
    supportingLetterRef,
    (newVal) => {
      controller.setSupportingLetterRef(newVal)
    },
    { immediate: true }
  )

  watch(
    signAllPopupRef,
    (newVal) => {
      controller.setSignAllPopupRef(newVal)
    },
    { immediate: true }
  )

  watch(
    () => controller.eventManager.documentToView,
    (newVal) => {
      nextTick(() => {
        controller.onScrollToDocumentName()
      })
    },
    { immediate: true }
  )

  defineExpose({
    getDeclarationData: controller.getDeclarationData.bind(controller),
    saveDeclarationBeforeProceed: controller.saveDeclarationBeforeProceed.bind(controller),
    downloadSection550: controller.downloadSection550.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Services/CosecServiceDocuments" as *;
</style>
