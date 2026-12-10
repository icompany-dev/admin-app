<template>
  <div
    id="company-services-striking-off-service"
    :class="{
      'service-unpaid': !controller.hasPaid(),
      'is-document-active': controller.eventManager.isDocumentActive || controller.eventManager.isDocumentPreview,
    }"
  >
    <div
      v-if="controller.isLoading.value"
      class="loader-container"
    >
      <LoaderPrepare
        :label="controller.loaderLabel()"
        :sublabel="controller.loaderSublabel()"
      />
    </div>
    <template v-if="!controller.isLoading.value">
      <div
        id="striking-off-documents"
        class="company-services"
        @click.capture="controller.onDocumentBodyClicked()"
      >
        <CompanyServiceWrapper
          ref="wrapperRef"
          v-bind="controller.serviceWrapperProps"
          @accept="controller.onSetApplicationToReady()"
          @proceed="controller.onProceedClicked()"
          @minimized="controller.setApplicationData($event)"
          @view-mode-changed="controller.onViewModeChanged($event)"
          @application-updated="controller.onApplicationUpdated($event)"
        >
          <template #resolutions>
            <StrikingOffDocuments
              :key="controller.companyStrikingOffResolution.value.status"
              v-bind="controller.serviceDocumentProps"
              @information-complete-changed="handleInformationCompleteChanged"
              @application-updated="controller.onSignedDocumentUpdated($event)"
              @section550-document-ref-changed="controller.setSection550DocumentRef($event)"
              @bank-closure-updated="controller.onBankClosureUpdated($event)"
            />
          </template>
        </CompanyServiceWrapper>

        <!-- TODO: TEMP: Emergency Delete Application Button -->
        <!-- <button
          v-if="controller.showDeleteApplicationButton"
          type="button"
          class="btn btn-danger"
          :disabled="controller.isDeletingApplication.value"
          @click.stop="controller.onDeleteApplicationClicked()"
        >
          Delete striking off application
        </button> -->
      </div>
    </template>
  </div>
</template>

<script lang="ts" setup>
  import StrikingOffDocuments from "../ServiceWrappers/StrikingOffDocuments.vue"
  import CompanyServiceWrapper from "@/components/CompanyServices/CompanyServiceWrapper.vue"
  import LoaderPrepare from "@/components/Loaders/Prepare.vue"
  import { EmitMessages } from "~/scripts/constants/EmitMessages"
  import { StrikingOffServiceController } from "~/scripts/components/company-services/StrikingOffServiceController"

  const props = defineProps({
    companyId: {
      type: String,
      required: true,
    },
    viewType: {
      type: String,
      required: true,
    },
  })

  const emit = defineEmits(EmitMessages.COMPANY_SERVICES)

  const dcrRef = ref(null)
  const wrapperRef = ref(null)
  const preparationStrikingOffRef = ref(null)
  const strikingOffSubmissionRef = ref(null)
  const section550DocumentRef = ref(null)

  const controller = new StrikingOffServiceController(props.companyId, props.viewType, emit)

  const handleInformationCompleteChanged = controller.onInformationCompleteChanged.bind(controller)

  // Event listener section
  const handleScroll = controller.handleScroll.bind(controller)

  onMounted(async () => {
    await nextTick()
    controller.setTotalPages()
    controller.handleDisplayedPage()
    window.addEventListener("scroll", handleScroll)
  })

  onBeforeUnmount(() => {
    window.removeEventListener("scroll", handleScroll)
  })

  watch(
    () => props.viewType,
    (newVal) => {
      controller.setViewType(newVal)
    }
  )

  watch(
    dcrRef,
    (newVal) => {
      controller.setDcrRef(newVal)
    },
    { immediate: true }
  )

  // watch(
  //   wrapperRef,
  //   (newVal) => {
  //     controller.setWrapperRef(newVal)
  //   },
  //   { immediate: true }
  // )

  watch(
    section550DocumentRef,
    (newVal) => {
      controller.setSection550DocumentRef(newVal)
    },
    { immediate: true }
  )

  watch(
    preparationStrikingOffRef,
    (newVal) => {
      controller.setPreparationStrikingOffRef(newVal)
    },
    { immediate: true }
  )

  watch(
    strikingOffSubmissionRef,
    (newVal) => {
      controller.setStrikingOffSubmissionRef(newVal)
    },
    { immediate: true }
  )
</script>

<style lang="scss">
  @use "~/assets/scss/components/CompanyServices/StrikingOffService" as *;
</style>
