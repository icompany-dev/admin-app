<template>
  <div id="services-change-of-address-application">
    <ServiceApplication
      ref="serviceApplicationRef"
      v-bind="controller.serviceApplicationProps"
      @paymentNodeSelected="controller.onPaymentStepClicked()"
      @show="controller.onShowPanel()"
      @hide="emit('hide')"
    >
      <template #application>
        <ApplicationNode
          v-bind="controller.approvalApplicationNodeProps"
          @click="controller.onApprovalStepClicked()"
        >
          <template #nodeContent>
            <div class="approval-container">
              <span class="node-title">{{ controller.approvalLabel }}</span>
            </div>
            <div class="approval-dates">
              <div>
                <b>{{ controller.completedLabel }} :</b>
                {{ controller.approvalDate }}
              </div>
              <div>
                <b>{{ controller.latestSignatureLabel }} :</b>
                {{ controller.lastSignatureDate }}
              </div>
            </div>
            <div class="application-details">
              <span v-html="controller.businessDescription" />
              <CopyValue :value="controller.businessDescription" />
            </div>
          </template>
          <template #nodeOptions>
            <button
              class="btn btn-pill btn-primary"
              :class="{ 'is-loading': controller.isDownloading.value }"
              @click="controller.onDownloadClicked()"
            >
              Download
            </button>
          </template>
          <template #nodeActions>
            <div class="actions-button-options">
              <div
                class="btn btn-pill btn-submit selected"
                @click="controller.onShowApprovalActionClicked()"
              >
                <span class="label">{{ controller.approvalActionLabel }}</span>
                <i
                  class="fa-solid fa-caret-down"
                  :class="{ rotate: controller.isShowApprovalAction.value }"
                ></i>
              </div>
              <div
                class="options"
                :class="{ show: controller.isShowApprovalAction.value }"
              >
                <button
                  class="btn btn-pill btn-submit"
                  disabled
                >
                  {{ controller.concluded }}
                </button>
                <button
                  class="btn btn-pill btn-submit"
                  :disabled="controller.isShareholderSignatureCompleted"
                  @click="controller.onRejectApplicationClicked()"
                >
                  {{ controller.reject }}
                </button>
              </div>
            </div>
          </template>
        </ApplicationNode>
        <ApplicationNode
          v-bind="controller.registrationOfDescriptionChangeProps"
          @click="controller.onRegistrationOfDescriptionChangedClicked()"
        >
          <template #nodeContent>
            <div class="application-container">
              <div class="node-title">{{ controller.pd2Label }}</div>
              <div class="node-subtitle">({{ controller.pd2Sublabel }})</div>
            </div>
          </template>
          <template #nodeOptions>
            <button
              class="btn btn-pill btn-primary"
              :class="{ 'is-loading': controller.isDownloadingPd2.value }"
              @click="controller.onUploadDocumentClicked()"
            >
              {{ controller.uploadPD2Label }}
            </button>
            <div v-if="controller.isPD2Uploaded">
              <span
                class="action-link download"
                @click="controller.onDownloadPD2Clicked()"
              >
                <i
                  class="fa-regular"
                  :class="controller.isDownloadingPD2.value ? 'fa-spinner fa-spin' : 'fa-cloud-arrow-down'"
                />
                {{ controller.pd2FileLabel }}
              </span>
            </div>
          </template>
          <template #nodeActions>
            <button
              class="btn btn-pill btn-submit"
              :class="{ 'is-loading': controller.isUpdatingPd2.value }"
              :disabled="controller.isUpdatingPd2.value"
              @click="controller.onSubmitToSSMClicked()"
            >
              {{ controller.registrationOfDescriptionButtonLabel }}
            </button>
          </template>
        </ApplicationNode>
        <ApplicationNode
          v-bind="controller.completeApplicationProps"
          @click="controller.onCompleteDescriptionChangeClicked()"
        >
          <template #nodeContent>
            <div class="application-container">
              <div class="node-title">{{ controller.completeLabel }}</div>
            </div>
          </template>
          <template #nodeActions>
            <div class="actions-button-options">
              <div
                class="btn btn-pill btn-submit selected single"
                @click="controller.completeServiceClicked()"
              >
                <span class="label">{{ controller.completeActionLabel }}</span>
              </div>
            </div>
          </template>
        </ApplicationNode>
      </template>
    </ServiceApplication>
    <PopupUploadDocument
      v-bind="controller.uploadDocumentProps"
      ref="uploadDocumentPopup"
      @proceed="controller.onUploadedDocument()"
    />
    <PopupShipApplication
      v-bind="controller.shipApplicationProps"
      ref="shipApplicationRef"
      @proceed="controller.onProceedShipped()"
    />
  </div>
</template>

<script lang="ts" setup>
  import ApplicationNode from "./ApplicationNode.vue"
  import CopyValue from "../Buttons/CopyValue.vue"
  import PopupShipApplication from "@/components/Popups/ShipApplication.vue"
  import PopupUploadDocument from "@/components/Popups/UploadDocument.vue"
  import ServiceApplication from "./ServiceApplication.vue"
  import { ChangeOfDescriptionApplicationController } from "~/scripts/components/services/ChangeOfDescriptionApplicationController"
  import type { IPropsApplication } from "~/scripts/props/PropsApplication"
  import { EmitMessages } from "~/scripts/constants/EmitMessages"

  const props = defineProps<IPropsApplication>()

  const emit = defineEmits(EmitMessages.APPLICATION_SERVICES)

  const resolutionsRef = ref(null)
  const addressReservationRejectedPopup = ref(null)
  const uploadDocumentPopup = ref(null)
  const shipApplicationRef = ref(null)
  const serviceApplicationRef = ref(null)

  const controller = new ChangeOfDescriptionApplicationController(props, emit)

  watch(
    () => props.companyId,
    (newVal) => {
      controller.setCompanyId(newVal)
    }
  )

  watch(
    resolutionsRef,
    (newVal) => {
      controller.setResolutionsRef(newVal)
    },
    { immediate: true }
  )

  watch(
    addressReservationRejectedPopup,
    (newVal) => {
      controller.setDescriptionReservationRejectedPopup(newVal)
    },
    { immediate: true }
  )

  watch(
    uploadDocumentPopup,
    (newVal) => {
      controller.setUploadDocumentPopup(newVal)
    },
    { immediate: true }
  )

  watch(
    shipApplicationRef,
    (newVal) => {
      controller.setShipApplicationRef(newVal)
    },
    { immediate: true }
  )

  watch(
    serviceApplicationRef,
    (newVal) => {
      controller.setServiceApplicationRef(newVal)
    },
    { immediate: true }
  )

  defineExpose({
    expand: controller.expand.bind(controller),
    collapse: controller.collapse.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Services/ChangeOfDescriptionApplication" as *;
</style>
