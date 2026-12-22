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
      <template v-if="controller.companyFinancialPeriods.value.length > 0">
        <template
          v-for="(financialPeriod, index) in controller.currentOngoingFinancialPeriods"
          :key="financialPeriod.id || `${financialPeriod.startDate}-${financialPeriod.endDate}`"
        >
          <Submission
            v-bind="controller.getSubmissionProps(financialPeriod)"
            @paymentOrder="controller.onPaymentOrderClicked(financialPeriod)"
            @sendReminder="controller.onSendReminderClicked()"
            @applyEot="controller.onApplyEotClicked(financialPeriod)"
            @notifyLodged="controller.onSendEmailClicked(financialPeriod)"
            @updated="controller.onCompanyFinancialPeriodUpdated(financialPeriod, $event)"
          />
        </template>
        <div
          class="past-financial-period-title"
          v-if="controller.hasPastFinancialPeriods"
        >
          Past Financial Years
        </div>
        <template v-for="(financialPeriod, index) in controller.pastFinancialPeriods">
          <Submission
            v-bind="controller.getSubmissionProps(financialPeriod)"
            @paymentOrder="controller.onPaymentOrderClicked(financialPeriod)"
            @sendReminder="controller.onSendReminderClicked()"
            @notifyLodged="controller.onSendEmailClicked(financialPeriod)"
          />
        </template>
      </template>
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
    <ApplyExtensionOfTime
      ref="applyEotRef"
      v-bind="controller.applyExtensionOfTimeProps"
    />
  </div>
</template>

<script lang="ts" setup>
  import ActionTray from "../ActionTrays/ActionTray.vue"
  import ApplyExtensionOfTime from "../Drawers/ApplyExtensionOfTime.vue"
  import LoaderPrepare from "@/components/Loaders/Prepare.vue"
  import NoRecord from "../Placeholders/NoRecord.vue"
  import PdfViewer from "../DocumentViewers/PdfViewer.vue"
  import SendEmail from "../Drawers/SendEmail.vue"
  import SendPaymentNotice from "../Popups/SendPaymentNotice.vue"
  import SendReminder from "../Drawers/SendReminder.vue"
  import Submission from "./Submission.vue"
  import UnauditedFinancialStatement from "@/components/LegalDocuments/UnauditedFinancialStatement.vue"
  import { SubmissionsController } from "~/scripts/components/financial-statements/SubmissionsController"
  import type { IPropsFinancialStatementSubmissions } from "~/scripts/props/PropsFinancialStatementSubmissions"

  const props = defineProps<IPropsFinancialStatementSubmissions>()

  const emit = defineEmits([])

  const sendPaymentNoticeRef = ref(null)
  const sendReminderRef = ref(null)
  const sendEmailRef = ref(null)
  const applyEotRef = ref(null)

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

  watch(
    applyEotRef,
    (newVal) => {
      controller.setApplyEotRef(newVal)
    },
    { immediate: true }
  )
</script>

<style lang="scss">
  @use "~/assets/scss/components/FinancialStatements/Submissions" as *;
</style>
