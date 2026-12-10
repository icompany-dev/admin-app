<template>
  <div id="services-striking-off-application">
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
          @click="controller.onApplicationDetailsClicked()"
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
              <b>{{ controller.ssm4UAccountDetailsLabel }}</b>
              <div class="ssm-account-details">
                <span>
                  <b>{{ controller.ssm4UIdLabel }}:</b>
                  &nbsp;
                  <span :class="{ placeholder: !controller.hasSsm4uId }">{{ controller.ssm4UId }}</span>
                  <CopyValue :value="controller.ssm4UId" />
                </span>
                <span>
                  <b>{{ controller.ssm4UPasswordLabel }}:</b>
                  &nbsp;
                  <span :class="{ placeholder: !controller.hasSsm4uPassword }">{{ controller.ssm4uPassword }}</span>
                  <CopyValue :value="controller.ssm4uPassword" />
                </span>
              </div>
              <br />
              <b>{{ controller.uploadedDocumentsLabel }}</b>
              <template v-if="!controller.hasUploadedDocuments">
                <br />
                <span class="placeholder">{{ controller.noUploadedDocument }}</span>
              </template>
              <ol v-if="controller.hasUploadedDocuments">
                <li v-for="(file, i) in controller.uploadedDocuments">
                  <span
                    class="clickable"
                    @click="controller.onUploadedDocumentClicked(file)"
                  >
                    {{ file.name }}
                  </span>
                </li>
              </ol>
            </div>
          </template>
          <template #nodeOptions>
            <button
              class="btn btn-pill btn-primary"
              :class="{ 'is-loading': controller.isDownloadingUploadedDocuments.value }"
              :disabled="controller.isDownloadingUploadedDocuments.value || !controller.hasUploadedDocuments"
              @click="controller.onDownloadClicked()"
            >
              {{ controller.downloadLabel }}
            </button>
          </template>
          <template #nodeActions></template>
        </ApplicationNode>
        <ApplicationNode
          v-bind="controller.handoverDocumentsNodeProps"
          @click="controller.onHandoverDetailsClicked()"
        >
          <template #nodeContent>
            <div class="application-container">
              <div class="node-title">
                {{ controller.handoverDocumentsLabel }}
              </div>
              <div class="node-subtitle">
                {{ controller.handoverDocumentsSublabel }}
              </div>
            </div>
            <div class="application-details">
              <template v-if="controller.hasResolutions">
                <b>{{ controller.resolutionsLabel }}</b>
                <ol>
                  <li
                    v-for="(item, i) in controller.resolutions"
                    :key="i"
                  >
                    {{ item.documentName }}
                  </li>
                </ol>
              </template>
              <template v-if="controller.hasStatutories">
                <b>{{ controller.statutoriesLabel }}</b>
                <ol>
                  <li
                    v-for="(item, i) in controller.statutories"
                    :key="i"
                  >
                    {{ item.documentName }}
                  </li>
                </ol>
              </template>
              <template v-if="controller.hasOthers">
                <b>{{ controller.othersLabel }}</b>
                <ol>
                  <li
                    v-for="(item, i) in controller.others"
                    :key="i"
                  >
                    {{ item.documentName }}
                  </li>
                </ol>
              </template>
              <template v-if="controller.hasVouchers">
                <b>{{ controller.vouchersLabel }}</b>
                <ol>
                  <li
                    v-for="(item, i) in controller.vouchers"
                    :key="i"
                  >
                    {{ item.documentName }}
                  </li>
                </ol>
              </template>
            </div>
          </template>
          <template #nodeOptions>
            <button
              class="btn btn-pill btn-primary"
              @click="controller.onDownloadClicked()"
            >
              {{ controller.downloadLabel }}
            </button>
          </template>
          <template #nodeActions>
            <button
              class="btn btn-pill btn-submit"
              @click="controller.onShippedClicked()"
            >
              {{ controller.shipLabel }}
            </button>
            &nbsp;
            <button
              class="btn btn-pill btn-submit invert"
              :class="{ 'is-loading': controller.isSendingZipEmail.value }"
              :disabled="controller.isSendingZipEmail.value"
              @click="controller.onSendEmailClicked()"
            >
              <i class="fa-regular fa-envelope" />
              &nbsp;
              {{ controller.sendEmailLabel }}
            </button>
          </template>
        </ApplicationNode>
        <ApplicationNode
          v-bind="controller.completedNodeProps"
          @click="controller.onApplicationDetailsClicked()"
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
              :class="{ 'is-loading': controller.isCompleting.value }"
              :disabled="controller.isCompleting.value"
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
    <SendEmail
      v-bind="controller.sendEmailProps"
      ref="sendEmailRef"
      @close="controller.onSendEmailCompleted()"
    />
  </div>
</template>

<script lang="ts" setup>
  import ApplicationNode from "./ApplicationNode.vue"
  import CopyValue from "../Buttons/CopyValue.vue"
  import PopupShipApplication from "@/components/Popups/ShipApplication.vue"
  import PopupUploadDocument from "@/components/Popups/UploadDocument.vue"
  import SendEmail from "@/components/Drawers/SendEmail.vue"
  import ServiceApplication from "./ServiceApplication.vue"
  import { StrikingOffApplicationController } from "~/scripts/components/services/StrikingOffApplicationController"
  import { EmitMessages } from "~/scripts/constants/EmitMessages"
  import type { IPropsApplication } from "~/scripts/props/PropsApplication"

  const props = defineProps<IPropsApplication>()

  const emit = defineEmits(EmitMessages.APPLICATION_SERVICES)

  const controller = new StrikingOffApplicationController(props, emit)
</script>

<style lang="scss">
  @use "~/assets/scss/components/Services/StrikingOffApplication" as *;
</style>
