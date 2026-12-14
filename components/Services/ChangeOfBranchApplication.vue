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
              <div class="application-details">
                <br />
                <b>{{ controller.type }}</b>
                <br />
                <template v-if="controller.isChange || controller.isRemove">
                  <div v-if="!controller.isAddressCompletedNew">Address Not Completed</div>
                  <div v-if="controller.isAddressCompletedNew">
                    {{ controller.addressLine1 }}
                    <CopyValue :value="controller.addressLine1" />
                    <br />
                    <span :class="{ placeholder: !controller.hasAddressLine2 }">{{ controller.addressLine2 }}</span>
                    <CopyValue
                      :value="controller.addressLine2"
                      v-if="controller.hasAddressLine2"
                    />
                    <br />
                    <span :class="{ placeholder: !controller.hasAddressLine3 }">{{ controller.addressLine3 }}</span>
                    <CopyValue
                      :value="controller.addressLine3"
                      v-if="controller.hasAddressLine3"
                    />
                    <br />
                    {{ controller.postcode }}
                    <CopyValue :value="controller.postcode" />
                    <br />
                    {{ controller.cityName }}
                    <CopyValue :value="controller.cityName" />
                    <br />
                    {{ controller.stateName }}
                    <CopyValue :value="controller.stateName" />
                    <br />
                    {{ controller.countryName }}
                    <CopyValue :value="controller.countryName" />
                  </div>
                </template>
                <template v-if="controller.isChange || controller.isAddingNew">
                  <div v-if="!controller.isAddressCompletedNew">Address Not Completed</div>
                  <div v-if="controller.isAddressCompletedNew">
                    {{ controller.addressLine1New }}
                    <CopyValue :value="controller.addressLine1New" />
                    <br />
                    <span :class="{ placeholder: !controller.hasAddressLine2New }">
                      {{ controller.addressLine2New }}
                    </span>
                    <CopyValue
                      :value="controller.addressLine2New"
                      v-if="controller.hasAddressLine2New"
                    />
                    <br />
                    <span :class="{ placeholder: !controller.hasAddressLine3New }">
                      {{ controller.addressLine3New }}
                    </span>
                    <CopyValue
                      :value="controller.addressLine3New"
                      v-if="controller.hasAddressLine3New"
                    />
                    <br />
                    {{ controller.postcodeNew }}
                    <CopyValue :value="controller.postcodeNew" />
                    <br />
                    {{ controller.cityNameNew }}
                    <CopyValue :value="controller.cityNameNew" />
                    <br />
                    {{ controller.stateNameNew }}
                    <CopyValue :value="controller.stateNameNew" />
                    <br />
                    {{ controller.countryNameNew }}
                    <CopyValue :value="controller.countryNameNew" />
                  </div>
                </template>
              </div>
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
          v-bind="controller.registrationOfBranchChangeProps"
          @click="controller.onRegistrationOfBranchChangedClicked()"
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
              @click="controller.onDownloadClicked()"
            >
              Download
            </button>
          </template>
          <template #nodeActions>
            <div class="actions-button-options">
              <div
                class="btn btn-pill btn-submit selected"
                :class="{ 'is-loading': controller.isUpdatingPd2.value }"
                @click="controller.onShowRegistrationActions()"
              >
                <span class="label">{{ controller.section28ActionLabel }}</span>
                <i
                  class="fa-solid fa-caret-down"
                  :class="{ rotate: controller.isShowPd2Actions.value }"
                ></i>
              </div>
              <div
                class="options"
                :class="{ show: controller.isShowPd2Actions.value }"
              >
                <button
                  class="btn btn-pill btn-submit"
                  :disabled="!controller.canSubmitToSSM"
                  @click="controller.onSubmitToSSMClicked()"
                >
                  {{ controller.registrationOfBranchButtonLabel }}
                </button>
              </div>
            </div>
          </template>
        </ApplicationNode>
        <ApplicationNode
          v-bind="controller.completeApplicationProps"
          @click="controller.onCompleteBranchChangeClicked()"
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
                @click="controller.onCompleteBranchChangeClicked()"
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
  import { ChangeOfBranchApplicationController } from "~/scripts/components/services/ChangeOfBranchApplicationController"
  import type { IPropsApplication } from "~/scripts/props/PropsApplication"

  const props = defineProps<IPropsApplication>()

  const emit = defineEmits(["applicationId", "paymentOrderId", "pa", "documentSelected", "download", "show", "hide"])

  const resolutionsRef = ref(null)
  const uploadDocumentPopup = ref(null)
  const shipApplicationRef = ref(null)
  const serviceApplicationRef = ref(null)

  const controller = new ChangeOfBranchApplicationController(props, emit)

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
  @use "~/assets/scss/components/Services/ChangeOfBranchApplication" as *;
</style>
