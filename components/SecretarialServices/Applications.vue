<template>
  <div id="secretarial-services-applications">
    <div
      class="loader-container"
      v-if="controller.tableDataFetcher.value?.isLoading"
    >
      <LoaderPrepare
        :label="controller.loaderLabel"
        :sublabel="controller.loaderSublabel"
      />
    </div>
    <div
      class="applications"
      v-if="!controller.tableDataFetcher.value?.isLoading"
    >
      <NoRecord
        v-if="controller.tableDataFetcher.value?.hasNoRecord"
        :title="controller.noRecordTitle"
        :subtitle="controller.noRecordSubtitle"
      />
      <div
        class="form-check"
        v-for="(application, i) in controller.tableDataFetcher.value?.data"
        :key="i"
      >
        <!-- <input
          type="checkbox"
          class="form-check-input"
          :checked="controller.isApplicationSelected(application.id)"
          @click="controller.onCheckboxClicked(application.id)"
        /> -->
        <div class="application">
          <div class="application-details">
            <div class="application-information">
              <div
                class="company-name"
                @click="controller.onCompanyNameClicked(application.companyId)"
              >
                <NuxtLink :to="`/sdnbhds/${application.companyId}`">{{ controller.companyName(application) }}</NuxtLink>
              </div>
              <div
                v-if="controller.isShowDetails.value"
                class="app-info"
                v-html="controller.applicationDetails(application)"
              />
            </div>
            <div class="application-date">
              {{ controller.applicationDate(application) }}
            </div>
            <div
              class="application-status"
              :class="controller.applicationStatusClass(application)"
            >
              {{ controller.applicationStatus(application) }}
            </div>
          </div>
          <div class="application-actions">
            <button
              class="btn btn-submit btn-pill"
              @click="controller.onApplicationClicked(application)"
            >
              <NuxtLink :to="controller.getApplicationFullPath(application)">
                {{ controller.viewApplicationLabel }}
              </NuxtLink>
            </button>
            <button
              class="btn btn-danger btn-pill"
              @click="controller.onRemoveClicked(application)"
            >
              {{ controller.removeApplicationLabel }}
            </button>
            <button
              class="btn btn-primary btn-pill"
              @click="controller.onSendPaymentNoticeClicked(application)"
            >
              {{ controller.askPaymentApplicationLabel }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <CreateDocumentRequest
      ref="createDocumentRequestRef"
      v-bind="controller.uploadDocumentsProps"
    />
    <ConfirmToDelete
      ref="confirmToDeleteRef"
      :remove-item-name="controller.itemToRemoveName"
      @proceed="controller.onProceedRemove()"
    />
    <SendPaymentNotice
      ref="sendPaymentNoticeRef"
      v-bind="controller.sendPaymentNoticeProps"
    />
  </div>
</template>

<script lang="ts" setup>
  import ConfirmToDelete from "../Popups/ConfirmToDelete.vue"
  import LoaderPrepare from "@/components/Loaders/Prepare.vue"
  import NoRecord from "@/components/Placeholders/NoRecord.vue"
  import CreateDocumentRequest from "../Popups/CreateDocumentRequest.vue"
  import SendPaymentNotice from "../Popups/SendPaymentNotice.vue"
  import { AllotNewSharesController } from "~/scripts/components/secretarial-services/AllotNewSharesController"
  import { ApplicationsController } from "~/scripts/components/secretarial-services/ApplicationsController"
  import { AppointAuditorsController } from "~/scripts/components/secretarial-services/AppointAuditorsController"
  import { AppointTaxAgentsController } from "~/scripts/components/secretarial-services/AppointTaxAgentsController.js"
  import { AppointDirectorsController } from "~/scripts/components/secretarial-services/AppointDirectorsController"
  import { BankAccountOpeningsController } from "~/scripts/components/secretarial-services/BankAccountOpeningsController"
  import { BankAccountClosuresController } from "~/scripts/components/secretarial-services/BankAccountClosuresController"
  import { ChangeBankSignatoriesController } from "~/scripts/components/secretarial-services/ChangeBankSignatoriesController"
  import { ChangeOfAddressesController } from "~/scripts/components/secretarial-services/ChangeOfAddressesController"
  import { ChangeOfBranchesController } from "~/scripts/components/secretarial-services/ChangeOfBranchesController"
  import { ChangeOfDescriptionsController } from "~/scripts/components/secretarial-services/ChangeOfDescriptionsController"
  import { ChangeOfRegisteredAddressesController } from "~/scripts/components/secretarial-services/ChangeOfRegisteredAddressesController"
  import { ChangeOfNamesController } from "~/scripts/components/secretarial-services/ChangeOfNamesController"
  import { DividendDeclarationsController } from "~/scripts/components/secretarial-services/DividendDeclarationsController"
  import { DocumentRequestsController } from "~/scripts/components/secretarial-services/DocumentRequestsController"
  import { PaymentToDirectorsController } from "~/scripts/components/secretarial-services/PaymentToDirectorsController"
  import { PurchaseAssetsController } from "~/scripts/components/secretarial-services/PurchaseAssetsController"
  import { ResignationOfDirectorsController } from "~/scripts/components/secretarial-services/ResignationOfDirectorsController"
  import { SecretarialServicesController } from "~/scripts/components/secretarial-services/SecretarialServicesController"
  import { StrikingOffsController } from "~/scripts/components/secretarial-services/StrikingOffsController"
  import { SwitchOutsController } from "~/scripts/components/secretarial-services/SwitchOutsController"
  import { TransferOfSharesController } from "~/scripts/components/secretarial-services/TransferOfSharesController"
  import { CompanyConstants } from "~/scripts/constants/Company"
  import type { Application } from "~/scripts/models/Application"
  import type { IPropsSecretarialServices } from "~/scripts/props/PropsSecretarialServices"
  import { TekunApplicationsController } from "~/scripts/components/secretarial-services/TekunApplicationsController"

  const props = defineProps<IPropsSecretarialServices>()

  const emit = defineEmits([])

  const createDocumentRequestRef = ref(null)
  const confirmToDeleteRef = ref(null)
  const sendPaymentNoticeRef = ref(null)

  let controller: SecretarialServicesController<Application> // = new ApplicationsController(props, emit)

  switch (props.target) {
    case CompanyConstants.TARGET_AMENDMENT_ADDRESS:
      controller = new ChangeOfAddressesController(props, emit)
      break
    case CompanyConstants.TARGET_AMENDMENT_BRANCH:
      controller = new ChangeOfBranchesController(props, emit)
      break
    case CompanyConstants.TARGET_AMENDMENT_REGISTERED_ADDRESS:
      controller = new ChangeOfRegisteredAddressesController(props, emit)
      break
    case CompanyConstants.TARGET_AMENDMENT_DESCRIPTION:
      controller = new ChangeOfDescriptionsController(props, emit)
      break
    case CompanyConstants.TARGET_AMENDMENT_NAME:
      controller = new ChangeOfNamesController(props, emit)
      break
    case CompanyConstants.TARGET_AUDITOR_APPOINTMENT:
      controller = new AppointAuditorsController(props, emit)
      break
    case CompanyConstants.TARGET_CLOSE_BANK_ACCOUNT:
      controller = new BankAccountClosuresController(props, emit)
      break
    case CompanyConstants.TARGET_TAX_AGENT_APPOINTMENT:
      controller = new AppointTaxAgentsController(props, emit)
      break
    case CompanyConstants.TARGET_DIRECTOR_APPOINTMENT:
      controller = new AppointDirectorsController(props, emit)
      break
    case CompanyConstants.TARGET_CHANGE_BANK_SIGNATORY:
      controller = new ChangeBankSignatoriesController(props, emit)
      break
    case CompanyConstants.TARGET_DIRECTOR_PAYMENT:
      controller = new PaymentToDirectorsController(props, emit)
      break
    case CompanyConstants.TARGET_DIVIDEND_DECLARATION:
      controller = new DividendDeclarationsController(props, emit)
      break
    case CompanyConstants.TARGET_SHAREHOLDER_TRANSFER_OF_SHARES:
      controller = new TransferOfSharesController(props, emit)
      break
    case CompanyConstants.TARGET_DOCUMENT_REQUEST:
      controller = new DocumentRequestsController(props, emit)
      break
    case CompanyConstants.TARGET_OPEN_BANK_ACCOUNT:
      controller = new BankAccountOpeningsController(props, emit)
      break
    case CompanyConstants.TARGET_PURCHASE_ASSET:
      controller = new PurchaseAssetsController(props, emit)
      break
    case CompanyConstants.TARGET_SHAREHOLDER_ALLOTMENT_OF_SHARES:
      controller = new AllotNewSharesController(props, emit)
      break
    case CompanyConstants.TARGET_LOAN_APPLICATION:
      controller = new TekunApplicationsController(props, emit)
      break
    case CompanyConstants.TARGET_SWITCH_OUT:
      controller = new SwitchOutsController(props, emit)
      break
    case CompanyConstants.TARGET_DIRECTOR_RESIGNATION:
      controller = new ResignationOfDirectorsController(props, emit)
      break
    case CompanyConstants.TARGET_STRIKING_OFF_RESOLUTION:
      controller = new StrikingOffsController(props, emit)
      break
    default:
      controller = new ApplicationsController(props, emit)
  }

  watch(
    () => props,
    (newVal) => {
      controller.setDataFromProps(newVal)
    },
    { deep: true }
  )

  watch(
    createDocumentRequestRef,
    (newVal) => {
      controller.setCreateDocumentRequestRef(newVal)
    },
    { immediate: true }
  )

  watch(
    confirmToDeleteRef,
    (newVal) => {
      controller.setConfirmToDeleteRef(newVal)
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

  defineExpose({
    init: controller.init.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/SecretarialServices/Applications" as *;
</style>
