<template>
  <div id="secretarial-services-application">
    <div
      class="loader-container"
      v-if="controller.isLoading"
    >
      <LoaderPrepare
        :label="controller.loaderLabel"
        :sublabel="controller.loaderSublabel"
      />
    </div>
    <div
      class="application-container"
      :class="{ hide: controller.isLoading }"
    >
      <div class="company-details">
        <div class="company-name">
          <a :href="controller.sdnbhdLink">{{ controller.companyName }}</a>
        </div>
        <div class="company-registration-number">
          {{ controller.company.value.registrationNumberNew }}
          <CopyValue :value="controller.company.value.registrationNumberNew" />
          ({{ controller.company.value.registrationNumberOld }})
          <CopyValue :value="controller.company.value.registrationNumberOld" />
        </div>
      </div>
      <component
        :is="activeDocumentComponent"
        v-bind="props"
        @company="controller.onCompanyUpdated($event)"
      />
    </div>
    <AttachedNotes v-bind="controller.attachedNotesProps" />
  </div>
</template>

<script lang="ts" setup>
  import AttachedNotes from "../Drawers/AttachedNotes.vue"
  import AssetPurchase from "./AssetPurchase.vue"
  import AllotNewShare from "./AllotNewShare.vue"
  import AppointAuditor from "./AppointAuditor.vue"
  import AppointTaxAgent from "./AppointTaxAgent.vue"
  import AppointDirector from "./AppointDirector.vue"
  import BankAccountOpening from "./BankAccountOpening.vue"
  import BankAccountClosure from "./BankAccountClosure.vue"
  import ChangeBankSignatory from "./ChangeBankSignatory.vue"
  import ChangeOfAddress from "./ChangeOfAddress.vue"
  import ChangeOfBranch from "./ChangeOfBranch.vue"
  import ChangeOfDescription from "./ChangeOfDescription.vue"
  import ChangeOfRegisteredAddress from "./ChangeOfRegisteredAddress.vue"
  import ChangeOfName from "./ChangeOfName.vue"
  import CopyValue from "../Buttons/CopyValue.vue"
  import DividendDeclaration from "./DividendDeclaration.vue"
  import DocumentRequest from "./DocumentRequest.vue"
  import LoaderPrepare from "@/components/Loaders/Prepare.vue"
  import PaymentToDirector from "./PaymentToDirector.vue"
  import ResignationOfDirector from "./ResignationOfDirector.vue"
  import StrikingOff from "./StrikingOff.vue"
  import SwitchOut from "./SwitchOut.vue"
  import TekunApplication from "./TekunApplication.vue"
  import TransferOfShare from "./TransferOfShare.vue"
  import { ApplicationController } from "~/scripts/components/secretarial-services/ApplicationController"
  import type { IPropsSecretarialService } from "~/scripts/props/PropsSecretarialService"
  import { CompanyConstants } from "~/scripts/constants/Company"
  import CloseBankAccount from "../ServiceWrappers/CloseBankAccount.vue"

  const props = defineProps<IPropsSecretarialService>()

  const emit = defineEmits([])

  const controller = new ApplicationController(props, emit)

  const componentMap: Record<string, any> = {
    [CompanyConstants.TARGET_AMENDMENT_ADDRESS]: ChangeOfAddress,
    [CompanyConstants.TARGET_AMENDMENT_BRANCH]: ChangeOfBranch,
    [CompanyConstants.TARGET_AMENDMENT_DESCRIPTION]: ChangeOfDescription,
    [CompanyConstants.TARGET_AMENDMENT_REGISTERED_ADDRESS]: ChangeOfRegisteredAddress,
    [CompanyConstants.TARGET_AMENDMENT_NAME]: ChangeOfName,
    [CompanyConstants.TARGET_AUDITOR_APPOINTMENT]: AppointAuditor,
    [CompanyConstants.TARGET_TAX_AGENT_APPOINTMENT]: AppointTaxAgent,
    [CompanyConstants.TARGET_CHANGE_BANK_SIGNATORY]: ChangeBankSignatory,
    [CompanyConstants.TARGET_CLOSE_BANK_ACCOUNT]: BankAccountClosure,
    [CompanyConstants.TARGET_DIRECTOR_APPOINTMENT]: AppointDirector,
    [CompanyConstants.TARGET_DIRECTOR_PAYMENT]: PaymentToDirector,
    [CompanyConstants.TARGET_DIVIDEND_DECLARATION]: DividendDeclaration,
    [CompanyConstants.TARGET_DOCUMENT_REQUEST]: DocumentRequest,
    [CompanyConstants.TARGET_LOAN_APPLICATION]: TekunApplication,
    [CompanyConstants.TARGET_OPEN_BANK_ACCOUNT]: BankAccountOpening,
    [CompanyConstants.TARGET_PURCHASE_ASSET]: AssetPurchase,
    [CompanyConstants.TARGET_DIRECTOR_RESIGNATION]: ResignationOfDirector,
    [CompanyConstants.TARGET_SHAREHOLDER_ALLOTMENT_OF_SHARES]: AllotNewShare,
    [CompanyConstants.TARGET_SHAREHOLDER_TRANSFER_OF_SHARES]: TransferOfShare,
    [CompanyConstants.TARGET_STRIKING_OFF_RESOLUTION]: StrikingOff,
    [CompanyConstants.TARGET_SWITCH_OUT]: SwitchOut,
  }

  const activeDocumentComponent = computed(() => {
    const target = props.target
    return target && componentMap[target] ? componentMap[target] : null
  })

  watch(
    () => props,
    (newVal) => {
      controller.setDataFromProps(newVal)
    },
    { deep: true }
  )
</script>

<style lang="scss">
  @use "~/assets/scss/components/SecretarialServices/Application" as *;
</style>
