<template>
  <div id="company-selected-sdn-bhd">
    <template v-if="controller.isLoading.value">
      <LoaderPrepare
        :label="controller.loaderLabel"
        :sublabel="controller.loaderSublabel"
      />
    </template>
    <template v-if="!controller.isLoading.value">
      <div class="company-details">
        <div class="name-logo">
          <div class="name-registration-numbers-logo">
            <div
              class="logo"
              :class="{ 'no-logo': !controller.hasCompanyLogo }"
            >
              <img :src="controller.companyLogo" />
            </div>
            <div class="name-registration-number">
              <div class="company-name">
                {{ controller.companyName }}
                <CopyValue :value="controller.companyName" />
                &nbsp;
                <a
                  :href="controller.companyDashboardUrl"
                  target="_blank"
                  title="Go to Sdn Bhd Dashboard"
                >
                  <i class="fa-regular fa-link" />
                </a>
              </div>
              <div class="registration-numbers">
                {{ controller.company.value.registrationNumberNew }}
                <CopyValue :value="controller.company.value.registrationNumberNew" />
                ({{ controller.company.value.registrationNumberOld }}
                <CopyValue :value="controller.company.value.registrationNumberOld" />
                )
                <br />
                <b>{{ controller.incorporationDateLabel }}</b>
                : {{ controller.incorporationDate }}
                <span
                  class="switch-badge"
                  v-if="controller.isSwitchedCompany"
                  :title="controller.switchToolTip"
                >
                  {{ controller.switchedLabel }}
                </span>
                <br />
                <b>Subscription Status</b>
                :
                <span
                  class="subscription-status"
                  :class="controller.subscriptionStatus"
                >
                  {{ controller.subscriptionExpiryDate }}
                  <span
                    class="clickable edit"
                    @click="controller.onManageSubscriptionClicked()"
                  >
                    <i class="fa-regular fa-edit" />
                  </span>
                </span>
              </div>
            </div>
          </div>
          <div class="options-container">
            <div
              class="actions-button-options"
              :class="{ active: controller.isShowEmailOptions.value }"
            >
              <div
                class="btn btn-submit selected"
                :class="{
                  'is-loading': controller.isUpdatingDetails.value,
                  invert: !controller.isShowEmailOptions.value,
                }"
                :disabled="controller.isUpdatingDetails.value"
                @click="controller.onEmailOptionsClicked()"
              >
                <span class="label">&nbsp; Emails</span>
                <i
                  class="fa-solid fa-caret-down"
                  :class="{ rotate: controller.isShowEmailOptions.value }"
                ></i>
              </div>
              <div
                class="options"
                :class="{ show: controller.isShowEmailOptions.value }"
              >
                <button
                  class="btn btn-submit invert"
                  @click="controller.onSendEmailClicked()"
                >
                  Send General Email
                </button>
                <button
                  class="btn btn-submit invert"
                  @click="controller.onSendTaxAgentNotice()"
                >
                  Forward Notice from HASIL
                </button>
                <button
                  class="btn btn-submit invert"
                  @click="controller.onSendStrikingOff()"
                >
                  Send Striking Off Email
                </button>
                <button
                  class="btn btn-submit invert"
                  @click="controller.onSendSubscriptionEmail()"
                >
                  Send Subscription Reminder (EN)
                </button>
                <button
                  class="btn btn-submit invert"
                  @click="controller.onSendSubscriptionEmailBm()"
                >
                  Send Subscription Reminder (BM)
                </button>
              </div>
            </div>
            <div
              class="actions-button-options"
              :class="{ active: controller.isShowDocumentOptions.value }"
            >
              <div
                class="btn btn-submit selected"
                :class="{
                  'is-loading': controller.isUpdatingDetails.value,
                  invert: !controller.isShowDocumentOptions.value,
                }"
                :disabled="controller.isUpdatingDetails.value"
                @click="controller.onDocumentOptionsClicked()"
              >
                <span class="label">&nbsp; Quick Documents</span>
                <i
                  class="fa-solid fa-caret-down"
                  :class="{ rotate: controller.isShowDocumentOptions.value }"
                ></i>
              </div>
              <div
                class="options"
                :class="{ show: controller.isShowDocumentOptions.value }"
              >
                <button
                  class="btn btn-submit invert"
                  @click="controller.onGenerateAppointCosecClicked()"
                >
                  Generate Appointment of Company Secretary
                </button>

                <button
                  class="btn btn-submit invert"
                  @click="controller.onGenerateLetterCosecResignClicked()"
                >
                  Generate Resignation of Company Secretary
                </button>

                <button
                  class="btn btn-submit invert"
                  @click="controller.onOpenGenerateResignationAndAppointmentOfCosec()"
                >
                  Resign & Appoint Cosec
                </button>

                <button
                  class="btn btn-submit invert"
                  @click="controller.onGenerateSection236Clicked()"
                >
                  Generate Consent to Act as Company Secretary
                </button>

                <button
                  class="btn btn-submit invert"
                  @click="controller.onOpenGenerateAuditExemptionCertificate()"
                >
                  Generate Audit Exemption Certificate
                </button>
              </div>
            </div>
            <div
              class="actions-button-options"
              :class="{ active: controller.isShowOptions.value }"
            >
              <div
                class="btn btn-submit selected"
                :class="{ 'is-loading': controller.isUpdatingDetails.value, invert: !controller.isShowOptions.value }"
                :disabled="controller.isUpdatingDetails.value"
                @click="controller.onOptionsClicked()"
              >
                <span class="label">
                  {{ controller.more }}
                </span>
                <i
                  class="fa-solid fa-caret-down"
                  :class="{ rotate: controller.isShowOptions.value }"
                ></i>
              </div>
              <div
                class="options"
                :class="{ show: controller.isShowOptions.value }"
              >
                <button
                  class="btn btn-submit invert"
                  :class="{ 'is-loading': controller.isPrintingSpine.value }"
                  :disabled="controller.isPrintingSpine.value"
                  @click="controller.onPrintSpineClicked()"
                >
                  {{ controller.printSpine }}
                </button>
                <button
                  class="btn btn-submit invert"
                  :class="{ 'is-loading': controller.isNotifyingRegularise.value }"
                  :disabled="controller.isNotifyingRegularise.value"
                  @click="controller.notifyDocumentRegularised()"
                >
                  {{ controller.notifyRegularise }}
                </button>
                <button
                  class="btn btn-submit invert"
                  :class="{ 'is-loading': controller.isSettingToStrikedOff.value }"
                  :disabled="controller.isSettingToStrikedOff.value"
                  @click="controller.onStrikeOffClicked()"
                >
                  {{ controller.strikeOff }}
                </button>
                <button
                  class="btn btn-submit invert"
                  :class="{ 'is-loading': controller.isSettingToSwitchedOut.value }"
                  :disabled="controller.isSettingToSwitchedOut.value"
                  @click="controller.onSwitchOutClicked()"
                >
                  {{ controller.switchOut }}
                </button>

                <button
                  class="btn btn-submit invert"
                  @click="controller.onAskPaymentClicked()"
                >
                  {{ controller.paymentOrder }}
                </button>
              </div>
            </div>
          </div>
        </div>
        <TransitionGroup
          class="page-tabs"
          name="slide-left"
          tag="div"
        >
          <div
            class="page-tab"
            :class="{ selected: controller.isOverview.value }"
            @click="controller.onOverviewClicked()"
          >
            {{ controller.overview }}
          </div>
          <div
            class="page-tab"
            :class="{ selected: controller.isDocuments.value }"
            @click="controller.onDocumentsClicked()"
          >
            {{ controller.documents }}
          </div>
          <div
            class="page-tab"
            :class="{ selected: controller.isAnnualReturn.value }"
            @click="controller.onAnnualReturnClicked()"
          >
            {{ controller.annualReturn }}
            <TransitionGroup name="fade">
              <span
                class="text-danger"
                v-if="controller.isShowWarningForAnnualReturn"
                :title="`No Payment Received`"
              >
                <i class="fa-solid fa-circle-dollar" />
              </span>
              <span
                class="text-success"
                v-if="controller.isShowPaymentReceived"
                :title="`Payment Received`"
              >
                <i class="fa-solid fa-circle-dollar" />
              </span>
              <span
                class="text-success"
                v-if="controller.hasSubmittedForYear && controller.isSubmittingForYear"
              >
                <i class="fa-solid fa-circle-check" />
              </span>
            </TransitionGroup>
          </div>
          <div
            class="page-tab"
            :class="{ selected: controller.isFinancialStatement.value }"
            @click="controller.onFinancialStatementClicked()"
          >
            {{ controller.financialStatement }}
          </div>
          <div
            class="page-tab"
            :class="{ selected: controller.isRolesAndAccess.value }"
            @click="controller.onRolesAndAccessesClicked()"
          >
            {{ controller.rolesAndAccesses }}
          </div>
          <div
            class="page-tab"
            :class="{ selected: controller.isTransactions.value }"
            @click="controller.onTransactionsClicked()"
          >
            {{ controller.payments }}
          </div>
        </TransitionGroup>
        <TransitionGroup name="slide-left">
          <div
            class="application-contents"
            v-if="controller.isOverview.value"
          >
            <Overview
              :company-id="controller.companyId.value"
              @sendResignationEmail="controller.onSendResignationEmail($event)"
            />
          </div>
          <div
            class="application-contents"
            v-if="controller.isDocuments.value"
          >
            <Documents v-bind="controller.companyDocumentProps" />
          </div>
          <div
            class="application-contents"
            v-if="controller.isAnnualReturn.value"
          >
            <AnnualReturn
              :company="controller.company.value"
              @goToDocuments="controller.onDocumentsClicked()"
            />
          </div>
          <div
            class="application-contents"
            v-if="controller.isFinancialStatement.value"
          >
            <FinancialStatementSubmissions v-bind="controller.financialStatementSubmissionsProp" />
          </div>
          <div
            class="application-contents"
            v-if="controller.isRolesAndAccess.value"
          >
            <RolesAccesses :company-id="controller.companyId.value" />
          </div>
          <div
            class="application-contents"
            v-if="controller.isTransactions.value"
          >
            <TransactionHistory
              :company-id="controller.companyId.value"
              :company-name="controller.company.value.name"
              :application-incorporate-id="controller.company.value.applicationIncorporationId ?? ''"
              :application-switch-id="controller.company.value.applicationSwitchId ?? ''"
            />
          </div>
        </TransitionGroup>
      </div>
      <Teleport to="body">
        <SdnBhdSpine
          ref="spineRef"
          :company-id="controller.companyId.value"
        />
      </Teleport>
      <QuickGenerateAuditExemptionCertificate
        ref="generateAuditExemptionCertificateRef"
        :company-id="controller.companyId.value"
      />
      <QuickGenerateResignationAndAppointmentOfCosec
        ref="generateResignationAndAppointmentOfCosecRef"
        :company-id="controller.companyId.value"
      />
      <Section236Three
        ref="section236ThreeRef"
        :company-id="controller.companyId.value"
        :company-name="controller.company.value.getFullName()"
        :registration-number-new="controller.company.value.registrationNumberNew"
        :registration-number-old="controller.company.value.registrationNumberOld"
      />
      <LetterCosecResign
        ref="letterCosecResignRef"
        :company-id="controller.companyId.value"
      />
      <AppointCosec
        ref="appointCosecRef"
        :company-id="controller.companyId.value"
      />
      <SendPaymentNotice
        ref="sendPaymentNoticeRef"
        v-bind="controller.sendPaymentNoticeProps"
      />
      <SendEmail
        ref="sendEmailRef"
        v-bind="controller.sendEmailProps"
        @close="controller.onEmailClosed()"
      />
    </template>
    <AttachedNotes v-bind="controller.attachedNotesProps" />
    <ManageCompanySubscription
      ref="manageSubscriptionRef"
      v-bind="controller.manageSubscriptionProps"
      @updated="controller.onSubscriptionUpdated($event)"
    />
  </div>
</template>

<script lang="ts" setup>
  import AnnualReturn from "./AnnualReturn.vue"
  import AppointCosec from "../QuickGenerate/AppointCosec.vue"
  import AttachedNotes from "../Drawers/AttachedNotes.vue"
  import BankAccountOpeningService from "@/components/CompanyServices/BankAccountOpeningService.vue"
  import ChangeOfAddressService from "@/components/CompanyServices/ChangeOfBusinessAddressService.vue"
  import ChangeOfBusinessBranchService from "@/components/CompanyServices/ChangeOfBusinessBranchService.vue"
  import ChangeOfNameService from "@/components/CompanyServices/ChangeOfNameService.vue"
  import CopyValue from "@/components/Buttons/CopyValue.vue"
  import Documents from "./Documents.vue"
  import LetterCosecResign from "../QuickGenerate/LetterCosecResign.vue"
  import LoaderPrepare from "@/components/Loaders/Prepare.vue"
  import ManageCompanySubscription from "../Drawers/ManageCompanySubscription.vue"
  import Overview from "@/components/Companies/Overview.vue"
  import PracticeDirective2Service from "@/components/CompanyServices/PracticeDirective2Service.vue"
  import ReceiptInvoiceService from "@/components/CompanyServices/ReceiptInvoiceService.vue"
  import RolesAccesses from "./RolesAccesses.vue"
  import SdnBhdSpine from "@/components/LegalDocuments/SdnBhdSpine.vue"
  import Section236Three from "../QuickGenerate/Section236Three.vue"
  import Section27Service from "@/components/CompanyServices/Section27Service.vue"
  import Section28Service from "@/components/CompanyServices/Section28Service.vue"
  import SendEmail from "../Drawers/SendEmail.vue"
  import SendPaymentNotice from "../Popups/SendPaymentNotice.vue"
  import FinancialStatementSubmissions from "@/components/FinancialStatements/Submissions.vue"
  import TransactionHistory from "../Transactions/TransactionHistory.vue"
  import { SelectedSdnBhdController } from "~/scripts/components/companies/SelectedSdnBhdController"
  import { DocumentTargets } from "~/scripts/constants/DocumentTargets"

  const props = defineProps({
    companyId: {
      type: String,
      required: true,
    },
  })

  const emit = defineEmits([])

  const documentRef = ref(null)
  const spineRef = ref(null)
  const generateAuditExemptionCertificateRef = ref(null)
  const generateResignationAndAppointmentOfCosecRef = ref(null)
  const sendPaymentNoticeRef = ref(null)
  const section236ThreeRef = ref(null)
  const letterCosecResignRef = ref(null)
  const appointCosecRef = ref(null)
  const sendEmailRef = ref(null)
  const manageSubscriptionRef = ref(null)

  const controller = new SelectedSdnBhdController(props.companyId, emit)

  const componentMap: Record<string, any> = {
    [DocumentTargets.TARGET_AMENDMENT_NAME_RESOLUTIONS]: ChangeOfNameService,
    [DocumentTargets.TARGET_AMENDMENT_NAME_SECTION27]: Section27Service,
    [DocumentTargets.TARGET_AMENDMENT_NAME_SECTION28]: Section28Service,
    [DocumentTargets.TARGET_AMENDMENT_ADDRESS_RESOLUTIONS]: ChangeOfAddressService,
    [DocumentTargets.TARGET_AMENDMENT_BRANCH_RESOLUTIONS]: ChangeOfBusinessBranchService,
    [DocumentTargets.TARGET_OPEN_BANK_ACCOUNT_RESOLUTIONS]: BankAccountOpeningService,
    [DocumentTargets.TARGET_PD2]: PracticeDirective2Service,
    [DocumentTargets.TARGET_RECEIPT]: ReceiptInvoiceService,
  }

  const activeDocumentComponent = computed(() => {
    const target = controller.selectedDocumentTarget.value
    return target && componentMap[target] ? componentMap[target] : null
  })

  watch(
    () => props.companyId,
    (newVal) => {
      controller.setCompanyId(newVal)
    }
  )

  watch(
    documentRef,
    (newVal) => {
      controller.setDocumentRef(newVal)
    },
    { immediate: true }
  )

  watch(
    spineRef,
    (newVal) => {
      controller.setSpineRef(newVal)
    },
    { immediate: true }
  )

  watch(
    generateAuditExemptionCertificateRef,
    (newVal) => {
      controller.setGenerateAuditExemptionCertificateRef(newVal)
    },
    { immediate: true }
  )

  watch(
    generateResignationAndAppointmentOfCosecRef,
    (newVal) => {
      controller.setGenerateResignationAndAppointmentOfCosecRef(newVal)
    },
    { immediate: true }
  )

  watch(
    sendPaymentNoticeRef,
    (newVal) => {
      controller.setSendPaymentNoticeRef(newVal)
    },
    { immediate: true }
  )

  watch(
    section236ThreeRef,
    (newVal) => {
      controller.setSection236ThreeRef(newVal)
    },
    { immediate: true }
  )

  watch(
    letterCosecResignRef,
    (newVal) => {
      controller.setLetterCosecResignRef(newVal)
    },
    { immediate: true }
  )

  watch(
    appointCosecRef,
    (newVal) => {
      controller.setAppointCosecRef(newVal)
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
    () => controller.eventManager.isSendingEmail,
    (newVal) => {
      controller.onEmailTriggered()
    },
    { immediate: true }
  )

  watch(
    manageSubscriptionRef,
    (newVal) => {
      controller.setManageSubscriptionRef(newVal)
    },
    { immediate: true }
  )
</script>

<style lang="scss">
  @use "~/assets/scss/components/Companies/SelectedSdnBhd" as *;
</style>
