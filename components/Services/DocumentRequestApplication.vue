<template>
  <div id="services-document-request-application">
    <ServiceApplication
      ref="serviceApplicationRef"
      v-bind="controller.serviceApplicationProps"
      @paymentNodeSelected="controller.onPaymentStepClicked()"
      @show="controller.onShowPanel()"
      @hide="emit('hide')"
      @download="emit('download', $event)"
    >
      <template #application>
        <ApplicationNode
          v-bind="controller.applicationDetailsNodeProps"
          @click.self="controller.onApplicationDetailsClicked()"
        >
          <template #nodeContent>
            <div class="application-container">
              <div class="node-title">
                {{ controller.applicationDetailsLabel }}
              </div>
              <div class="node-subtitle">
                {{ controller.applicationDetailsSublabel }}
              </div>
            </div>
            <div class="application-details">
              <b>{{ controller.ctcRequiredLabel }}:</b>
              {{ controller.ctcType }}
              <br />
              <br />
              <b>{{ controller.documentsRequestLabel }}</b>
              <table class="documents-list">
                <tbody>
                  <tr v-for="(item, index) in controller.documents">
                    <td>{{ index + 1 }}.</td>
                    <td class="document-name">
                      <span
                        :class="{
                          clickable: controller.canShowDocument(item),
                          disabled: !controller.canDownloadDocument(item),
                        }"
                        @click="controller.onDocumentClicked(item.iCompanyFile?.url ?? '')"
                      >
                        {{ item.documentName }}
                      </span>
                      <div
                        class="uploaded-file"
                        v-if="controller.hasUploadedFile(item)"
                      >
                        <i class="fa-solid fa-turn-down-right"></i>
                        &nbsp;
                        <span
                          class="clickable"
                          @click="controller.onDocumentClicked(item.uploadedFile?.url ?? '')"
                        >
                          {{ controller.uploadedFileName(item) }}
                        </span>
                      </div>
                    </td>
                    <td class="action">
                      <span
                        class="clickable"
                        :class="{ disabled: !controller.canDownloadDocument(item) }"
                        @click="controller.onDownloadDocument(item)"
                      >
                        <i
                          class="fa-regular"
                          :class="controller.isDownloadingDocument(item) ? 'fa-spin fa-spinner' : 'fa-cloud-arrow-down'"
                        ></i>
                      </span>
                    </td>
                    <td class="action">
                      <span
                        class="clickable"
                        :class="{ disabled: !controller.canDownloadDocument(item) }"
                        @click="controller.onPrint(item)"
                      >
                        <i
                          class="fa-regular"
                          :class="controller.isPrintingDocument(item) ? 'fa-spin fa-spinner' : 'fa-print'"
                        ></i>
                      </span>
                    </td>
                    <td class="action">
                      <span
                        class="clickable upload"
                        @click="controller.onUploadDocument(item)"
                      >
                        <i
                          class="fa-regular"
                          :class="controller.isUploadingDocument(item) ? 'fa-spin fa-spinner' : 'fa-cloud-arrow-up'"
                        ></i>
                      </span>
                    </td>
                    <td>
                      <span
                        class="clickable purchase"
                        :class="{ disabled: !controller.isPurchaseRequired(item) }"
                        @click="controller.onPurchaseClicked()"
                      >
                        <i class="fa-regular fa-cart-plus" />
                      </span>
                    </td>
                    <td>
                      <input
                        class="form-check-input"
                        type="checkbox"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </template>
          <template #nodeOptions></template>
          <template #nodeActions></template>
        </ApplicationNode>
        <ApplicationNode
          v-bind="controller.deliveryNodeProps"
          @click="controller.onShippingClicked()"
        >
          <template #nodeContent>
            <div class="application-container">
              <div class="node-title">
                {{ controller.deliveryLabel }}
              </div>
              <div class="node-subtitle">
                {{ controller.deliverySublabel }}
              </div>
            </div>
            <div class="application-details">
              <b>{{ controller.deliverMethodLabel }}</b>
              <br />
              {{ controller.deliveryMethod }}
              <template v-if="controller.isShipped">
                &nbsp;
                <i class="fa-solid fa-circle-check delivery-complete" />
              </template>
              <br />
              <br />
              <b>{{ controller.deliverToLabel }}</b>
              <br />
              <div class="delivery-details">
                <b>{{ controller.billingName }}</b>
                <CopyValue :value="controller.billingName" />
                <br />
                Recipient Name: {{ controller.recipientName }}
                <CopyValue :value="controller.recipientName" />
                <br />
                Email: {{ controller.recipientEmail }}
                <CopyValue :value="controller.recipientEmail" />
                <br />
                Phone: {{ controller.recipientPhone }}
                <CopyValue :value="controller.recipientPhone" />
                <br />
                <br />
                <div>
                  {{ controller.deliveryAddressLine1 }}
                  <CopyValue :value="controller.deliveryAddressLine1" />
                </div>
                <div v-if="controller.deliveryAddressLine2.length > 0">
                  {{ controller.deliveryAddressLine2 }}
                  <CopyValue :value="controller.deliveryAddressLine2" />
                </div>
                <div v-if="controller.deliveryAddressLine3.length > 0">
                  {{ controller.deliveryAddressLine3 }}
                  <CopyValue :value="controller.deliveryAddressLine3" />
                </div>
                <div>
                  {{ controller.deliveryAddressPostcode }}
                  <CopyValue :value="controller.deliveryAddressPostcode" />
                </div>
                <div>
                  {{ controller.deliveryAddressCity }}
                  <CopyValue :value="controller.deliveryAddressCity" />
                </div>
                <div>
                  {{ controller.deliveryAddressState }}
                  <CopyValue :value="controller.deliveryAddressState" />
                </div>
                <div>
                  {{ controller.deliveryAddressCountry }}
                  <CopyValue :value="controller.deliveryAddressCountry" />
                </div>
                <br />
                <br />
                <b>Tracking URL:</b>
                &nbsp;
                <span :class="{ placeholder: !controller.hasTrackingUrl }">{{ controller.trackingUrl }}</span>
                <CopyValue
                  v-if="controller.hasTrackingUrl"
                  :value="controller.trackingUrl"
                />
                <br />
                <b>Tracking Number:</b>
                &nbsp;
                <span :class="{ placeholder: !controller.hasTrackingNumber }">{{ controller.trackingNumber }}</span>
                <CopyValue
                  v-if="controller.hasTrackingNumber"
                  :value="controller.trackingNumber"
                />
                <br />
              </div>
            </div>
          </template>
          <!--This will be where the print slips be-->
          <template #nodeOptions>
            <button
              class="btn btn-pill btn-primary"
              @click="controller.onEmailClicked()"
            >
              {{ controller.emailLabel }}
            </button>
          </template>
          <template #nodeActions>
            <button
              class="btn btn-pill btn-submit"
              @click="controller.onShippedClicked()"
            >
              {{ controller.shipLabel }}
            </button>
          </template>
        </ApplicationNode>
        <ApplicationNode
          v-bind="controller.completedNodeProps"
          @click="controller.onCompleteApplicationClicked()"
        >
          <template #nodeContent>
            <div class="application-container">
              <div class="node-title">
                {{ controller.applicationCompletedLabel }}
              </div>
              <div class="node-subtitle">
                {{ controller.completedSublabel }}
              </div>
            </div>
            <div class="application-details">
              {{ controller.completedStatus }}
            </div>
          </template>
          <template #nodeOptions></template>
          <template #nodeActions>
            <button
              class="btn btn-pill btn-submit"
              @click="controller.onCompleteClicked()"
            >
              {{ controller.markCompletedLabel }}
            </button>
          </template>
        </ApplicationNode>
      </template>
    </ServiceApplication>
    <PopupShipApplication
      v-bind="controller.shipApplicationProps"
      ref="shipApplicationRef"
      @proceed="controller.onProceedShipped()"
    />
    <PopupUploadDocument
      v-bind="controller.uploadDocumentProps"
      ref="uploadeDocumentRef"
      @proceed="controller.onProceedUploadDocument($event)"
      @back="controller.onCancelUploadDocument()"
    />
    <SendEmail
      ref="sendEmailRef"
      v-bind="controller.sendEmailProps"
      @sent="controller.onEmailSent()"
    />
  </div>
</template>

<script lang="ts" setup>
  import ApplicationNode from "./ApplicationNode.vue"
  import CopyValue from "../Buttons/CopyValue.vue"
  import PopupShipApplication from "@/components/Popups/ShipApplication.vue"
  import PopupUploadDocument from "@/components/Popups/UploadDocument.vue"
  import SendEmail from "../Drawers/SendEmail.vue"
  import ServiceApplication from "./ServiceApplication.vue"
  import { EmitMessages } from "~/scripts/constants/EmitMessages"
  import type { IPropsApplication } from "~/scripts/props/PropsApplication"
  import { DocumentRequestApplicationController } from "~/scripts/components/services/DocumentRequestApplicationController"

  const props = defineProps<IPropsApplication>()

  const resolutionsRef = ref(null)
  const shipApplicationRef = ref(null)
  const serviceApplicationRef = ref(null)
  const uploadeDocumentRef = ref(null)
  const sendEmailRef = ref(null)

  const emit = defineEmits(EmitMessages.APPLICATION_SERVICES)
  const controller = new DocumentRequestApplicationController(props, emit)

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

  watch(
    uploadeDocumentRef,
    (newVal) => {
      controller.setUploadDocumentRef(newVal)
    },
    { immediate: true }
  )

  watch(
    sendEmailRef,
    (newVal) => {
      controller.setSendEmailRef(newVal)
    },
    { immediate: true }
  )

  defineExpose({
    expand: controller.expand.bind(controller),
    collapse: controller.collapse.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Services/DocumentRequestApplication" as *;
</style>
