<template>
  <div id="financial-statements-submissions">
    <div
      v-if="controller.isLoading.value"
      class="loader-container"
    >
      <LoaderPrepare
        :label="controller.loaderLabel"
        :sublabel="controller.loaderSublabel"
      />
    </div>
    <div
      v-if="!controller.isLoading.value"
      class="submissions"
    >
      <NoRecord
        v-if="controller.companyFinancialPeriods.value.length <= 0"
        :title="controller.noRecordLabel"
        :subtitle="controller.noRecordSublabel"
      />
      <div
        v-for="(financialPeriod, index) in controller.companyFinancialPeriods.value"
        class="submission"
      >
        <div class="details">
          <span>
            <b>Start Date:</b>
            {{ controller.getStartDate(financialPeriod) }}
          </span>
          <span>
            <b>End Date:</b>
            {{ controller.getEndDate(financialPeriod) }}
          </span>
          <span>
            <b>Type of Submission:</b>
            {{ controller.getTypeOfSubmission(financialPeriod) }}
          </span>
          <span>
            <b>Status:</b>
            {{ controller.getStatusOfSubmission(financialPeriod) }}
          </span>
          <span>
            <b>Payment:</b>
            {{ controller.getLodgementPaymentStatus(financialPeriod) }}
          </span>
          <div class="action-buttons">
            <button
              class="btn btn-pill btn-primary"
              :class="{ invert: controller.isShowingDetails(financialPeriod) }"
              @click="controller.onFinancialPeriodClicked(financialPeriod)"
            >
              <i
                class="fa-regular"
                :class="controller.isShowingDetails(financialPeriod) ? 'fa-eye' : 'fa-eye-closed'"
              />
              View Documents
            </button>
            <button
              class="btn btn-pill btn-primary"
              @click="controller.onSendReminderClicked()"
            >
              <i class="fa-regular fa-envelope" />
              Send Reminder
            </button>
            <button
              class="btn btn-pill btn-primary"
              @click="controller.onSendEmailClicked(financialPeriod)"
            >
              <i class="fa-regular fa-envelope" />
              Notify Lodged
            </button>
            <template v-if="!controller.isPaid(financialPeriod)">
              <button
                class="btn btn-pill btn-submit invert"
                :class="{ 'is-loading': controller.isAskingForPaymentFor(financialPeriod) }"
                :disabled="controller.isAskingForPaymentFor(financialPeriod)"
                @click="controller.onPaymentOrderClicked(financialPeriod)"
              >
                + Payment Order
              </button>
            </template>
          </div>
        </div>
        <Transition name="fade">
          <div
            class="statement-details"
            v-if="controller.isShowingDetails(financialPeriod)"
          >
            <template v-if="controller.hasUploadedDocuments(financialPeriod)">
              <div class="submission-documents">
                <div
                  class="management-account"
                  v-if="controller.hasUploadedManagementAccount(financialPeriod)"
                >
                  <Teleport
                    to="body"
                    :disabled="!controller.getIsManagementAccountEnlarged(financialPeriod)"
                  >
                    <div
                      :class="{ 'document-view show': controller.getIsManagementAccountEnlarged(financialPeriod) }"
                      @click.self="controller.onManagementAccountClicked()"
                    >
                      <PdfViewer
                        :company-id="controller.companyId.value ?? ''"
                        :pdf-url="controller.getManagementAccountUrl(financialPeriod)"
                        :filename="'managementaccount.pdf'"
                        :can-zoom="false"
                        :zoom-level="controller.getIsManagementAccountEnlarged(financialPeriod) ? 1 : 0"
                        @click="controller.onManagementAccountClicked()"
                      />
                      <ActionTray
                        v-if="controller.getIsManagementAccountEnlarged(financialPeriod)"
                        :actions="controller.actionTrayElementForFS"
                      />
                    </div>
                  </Teleport>
                  <div class="action-buttons">
                    <button
                      class="btn btn-submit invert"
                      :class="{ 'is-loading': controller.isDownloadingManagementAccount.value }"
                      :disabled="controller.isDownloadingManagementAccount.value"
                      @click="controller.onDownloadManagementAccount()"
                    >
                      Download
                    </button>
                    <button
                      v-if="controller.getIsShowGenerateUFSButton(financialPeriod)"
                      class="btn btn-submit"
                      :class="{ 'is-loading': controller.getIsGeneratingUFS(financialPeriod) }"
                      :disabled="controller.isGeneratingUFS.value"
                      @click="controller.onGenerateUFSClicked(financialPeriod)"
                    >
                      Generate UFS
                    </button>
                  </div>
                </div>
                <div
                  class="financial-statement"
                  @click="controller.onFinancialStatementClicked()"
                >
                  <Teleport
                    to="body"
                    :disabled="!controller.getIsFinancialStatementEnlarged(financialPeriod)"
                  >
                    <div
                      :class="{
                        'document-view show': controller.getIsFinancialStatementEnlarged(financialPeriod),
                        'financial-statement-document': !controller.getIsFinancialStatementEnlarged(financialPeriod),
                      }"
                      @click.self="controller.onFinancialStatementClicked()"
                    >
                      <template v-if="controller.getIsShowEditableUFS(financialPeriod)">
                        <UnauditedFinancialStatement
                          :ref="
                            (el) => {
                              if (controller.getIsFinancialStatementEnlarged(financialPeriod)) {
                                controller.setUfsRef(el)
                              }
                            }
                          "
                          v-bind="controller.getPropsForFinancialStatement(financialPeriod)"
                        />
                      </template>
                      <template v-if="controller.getIsShowUploadedFinancialStatementUrl(financialPeriod)">
                        <PdfViewer
                          :company-id="controller.companyId.value ?? ''"
                          :pdf-url="controller.getFinancialStatementUrl(financialPeriod)"
                          :filename="'financialstatement.pdf'"
                          :can-zoom="false"
                          :zoom-level="controller.getIsFinancialStatementEnlarged(financialPeriod) ? 1 : 0"
                        />
                      </template>
                      <template v-if="controller.getIsShowFinancialStatementNotUploaded(financialPeriod)">
                        <NoRecord
                          :title="controller.noRecordFinancialStatementLabel"
                          :subtitle="controller.noRecordFinancialStatementSublabel"
                        />
                      </template>
                      <ActionTray
                        v-if="controller.getIsFinancialStatementEnlarged(financialPeriod)"
                        :actions="controller.actionTrayElementForFS"
                      />
                    </div>
                  </Teleport>
                </div>
              </div>
            </template>
            <template v-if="!controller.hasUploadedDocuments(financialPeriod)">
              <NoRecord
                :title="controller.noRecordFinancialStatementLabel"
                :subtitle="controller.noRecordFinancialStatementSublabel"
              />
            </template>
          </div>
        </Transition>
      </div>
    </div>
    <SendPaymentNotice
      ref="sendPaymentNoticeRef"
      v-bind="controller.sendPaymentNoticeProps"
    />
    <SendReminder
      ref="sendReminderRef"
      v-bind="controller.sendReminderProps"
    />
    <SendEmail
      ref="sendEmailRef"
      v-bind="controller.sendEmailProps"
    />
  </div>
</template>

<script lang="ts" setup>
  import ActionTray from "../ActionTrays/ActionTray.vue"
  import LoaderPrepare from "@/components/Loaders/Prepare.vue"
  import NoRecord from "../Placeholders/NoRecord.vue"
  import PdfViewer from "../DocumentViewers/PdfViewer.vue"
  import SendEmail from "../Drawers/SendEmail.vue"
  import SendPaymentNotice from "../Popups/SendPaymentNotice.vue"
  import SendReminder from "../Drawers/SendReminder.vue"
  import UnauditedFinancialStatement from "@/components/LegalDocuments/UnauditedFinancialStatement.vue"
  import { SubmissionsController } from "~/scripts/components/financial-statements/SubmissionsController"
  import type { IPropsFinancialStatementSubmissions } from "~/scripts/props/PropsFinancialStatementSubmissions"

  const props = defineProps<IPropsFinancialStatementSubmissions>()

  const emit = defineEmits([])

  const sendPaymentNoticeRef = ref(null)
  const sendReminderRef = ref(null)
  const sendEmailRef = ref(null)

  const controller = new SubmissionsController(props, emit)

  watch(
    () => props,
    (newVal) => {
      controller.setDataFromProps(newVal)
    },
    { deep: true }
  )

  watch(
    sendPaymentNoticeRef,
    (newVal) => {
      controller.setSendPaymentNoticeRef(newVal)
    },
    { immediate: true }
  )

  watch(
    sendReminderRef,
    (newVal) => {
      controller.setSendReminderRef(newVal)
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
</script>

<style lang="scss">
  @use "~/assets/scss/components/FinancialStatements/Submissions" as *;
</style>
