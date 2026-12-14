<template>
  <div ref="documentsElement">
    <TransitionGroup
      name="flip"
      tag="div"
      class="documents"
    >
      <StrikingOffProgressChecklist
        key="striking-off-progress-checklist"
        :company-id="props.companyId"
        :application="props.application"
        :is-covering-letter-information-complete="props.isCoveringLetterInformationComplete"
        :is-declaration-information-complete="props.isDeclarationInformationComplete"
        :supporting-items="props.supportingItems"
        :is-show-ssm4u-inputs="
          controller.isShowSsm4uInputs(props.application.status, props.isShowSupportingChecklistItems)
        "
        @checklist-item-clicked="controller.onChecklistItemClicked($event, props.hasPaid)"
        @upload-management-account="emit('uploadManagementAccount', $event)"
        @remove-management-account="emit('removeManagementAccount', $event)"
      />

      <!-- <div
        v-show="controller.isShowEnclosuresDocument(props.hasPaid)"
        key="striking-off-enclosures-checklist"
        data-checklist-item="striking-off-enclosures-checklist"
      >
        <StrikingOffChecklist
          :company-id="props.companyId"
          :application-id="props.application.id"
          :is-in-preview-mode="props.resolutionDocument.isInPreviewMode"
          :show-watermark-text="props.resolutionDocument.showWatermark"
          :watermark-text="props.resolutionDocument.watermarkText"
          @coverLetter="controller.onChecklistItemClicked(StrikingOffDocument.CoverLetter, props.hasPaid)"
          @declaration="controller.onChecklistItemClicked(StrikingOffDocument.Section550, props.hasPaid)"
          @resolutions="controller.onChecklistItemClicked('striking-off-mcr', props.hasPaid)"
          @application-updated="emit(EmitMessages.APPLICATION_UPDATED, $event)"
        />
      </div> -->

      <div
        v-if="props.hasPaid"
        v-show="controller.selectedDocumentId.value === StrikingOffDocument.CoverLetter"
        :key="StrikingOffDocument.CoverLetter"
        :data-checklist-item="StrikingOffDocument.CoverLetter"
      >
        <StrikingOffSupportingLetter
          :company-id="props.companyId"
          :application-id="props.application.id"
          :is-in-preview-mode="props.resolutionDocument.isInPreviewMode"
          :show-watermark-text="props.resolutionDocument.showWatermark"
          :watermark-text="props.resolutionDocument.watermarkText"
          @application-updated="emit(EmitMessages.APPLICATION_UPDATED, $event)"
          @information-complete-changed="emit('informationCompleteChanged', StrikingOffDocument.CoverLetter, $event)"
        />
      </div>

      <div
        v-if="props.hasPaid"
        v-show="controller.selectedDocumentId.value === StrikingOffDocument.Section550"
        :key="StrikingOffDocument.Section550"
        :data-checklist-item="StrikingOffDocument.Section550"
      >
        <StrikingOffSection550
          ref="section550DocumentRef"
          :company-id="props.companyId"
          :application-id="props.application.id"
          :is-in-preview-mode="props.resolutionDocument.isInPreviewMode"
          :show-watermark-text="props.resolutionDocument.showWatermark"
          :watermark-text="props.resolutionDocument.watermarkText"
          @application-updated="emit(EmitMessages.APPLICATION_UPDATED, $event)"
          @information-complete-changed="emit('informationCompleteChanged', StrikingOffDocument.Section550, $event)"
        />
      </div>

      <div
        v-if="props.hasPaid"
        v-show="controller.isShowResolutionDocument"
        key="striking-off-resolutions"
        data-checklist-item="striking-off-resolutions"
      >
        <StrikingOffResolutions
          v-if="controller.isShowResolutionDocument"
          :company-id="props.companyId"
          :application-id="props.application.id"
          :is-in-preview-mode="props.resolutionDocument.isInPreviewMode"
          :show-watermark-text="props.resolutionDocument.showWatermark"
          :watermark-text="props.resolutionDocument.watermarkText"
          :selected-document-id="controller.selectedDocumentId.value"
          @application-updated="emit(EmitMessages.APPLICATION_UPDATED, $event)"
        />
      </div>

      <div
        v-if="props.hasPaid"
        v-show="controller.selectedDocumentId.value === 'striking-off-clearance-letter'"
        key="striking-off-clearance-letter"
        data-checklist-item="striking-off-clearance-letter"
      >
        <StrikingOffClearanceLetter
          v-if="controller.selectedDocumentId.value === 'striking-off-clearance-letter'"
          :company-id="props.companyId"
          :application-id="props.application.id"
          :is-in-preview-mode="props.resolutionDocument.isInPreviewMode"
          :show-watermark-text="props.resolutionDocument.showWatermark"
          :watermark-text="props.resolutionDocument.watermarkText"
          @application-updated="emit(EmitMessages.APPLICATION_UPDATED, $event)"
        />
      </div>

      <div
        v-if="props.isShowSupportingChecklistItems"
        v-show="controller.selectedDocumentId.value === 'striking-off-bank-closure'"
        key="striking-off-bank-closure"
        data-checklist-item="striking-off-bank-closure"
      >
        <div
          v-if="props.bankClosureDocuments.length === 0"
          class="step-content"
        >
          No company bank accounts are available for closure.
        </div>

        <div
          v-if="props.bankClosureDocuments.length > 1"
          class="step-content"
        >
          <label for="striking-off-company-bank">Bank account</label>
          <select
            id="striking-off-company-bank"
            v-model="selectedCompanyBankId"
            class="form-select"
          >
            <option value="">Select a bank account</option>
            <option
              v-for="closure in props.bankClosureDocuments"
              :key="closure.companyBankId || closure.companyBank?.id"
              :value="closure.companyBankId || closure.companyBank?.id"
            >
              {{ closure.companyBank?.bank?.name || closure.bankName }}
              {{ closure.companyBank?.accountNumber || closure.bankAccountNo }}
            </option>
          </select>
        </div>

        <template
          v-for="closure in props.bankClosureDocuments"
          :key="closure.companyBankId || closure.companyBank?.id"
        >
          <CloseBankAccount
            v-if="
              controller.selectedDocumentId.value === 'striking-off-bank-closure' &&
              (props.bankClosureDocuments.length === 1 ||
                selectedCompanyBankId === (closure.companyBankId || closure.companyBank?.id))
            "
            :company-id="props.companyId"
            :application-id="closure.id"
            :application="closure"
            :is-in-preview-mode="props.resolutionDocument.isInPreviewMode"
            :is-acknowledge-service="props.isShowSupportingChecklistItems"
            :save-new-closure-on-edit="true"
            @application-updated="emit('bankClosureUpdated', $event)"
          />
        </template>
      </div>

      <div
        v-if="props.isShowSupportingChecklistItems"
        v-show="controller.selectedDocumentId.value === 'striking-off-management-account'"
        key="striking-off-management-account"
        data-checklist-item="striking-off-management-account"
      >
        <ManagementAccountForStrikingOff
          v-if="controller.selectedDocumentId.value === 'striking-off-management-account'"
          :company-id="props.companyId"
          :financial-year-start-date="props.financialYearStartDate"
          :financial-year-end-date="props.financialYearEndDate"
          :can-use-management-account="!props.application.hasUploadedManagementAccount"
          :is-uploading-management-account="props.isUploadingManagementAccount"
          @file-uploaded="emit('uploadManagementAccount', $event)"
        />
      </div>
    </TransitionGroup>
  </div>
</template>

<script lang="ts" setup>
  import StrikingOffProgressChecklist from "../LegalDocuments/StrikingOffProgressChecklist.vue"
  import StrikingOffClearanceLetter from "./StrikingOffClearanceLetter.vue"
  import StrikingOffResolutions from "./StrikingOffResolutions.vue"
  import StrikingOffSection550 from "./StrikingOffSection550.vue"
  import StrikingOffSupportingLetter from "./StrikingOffSupportingLetter.vue"
  import CloseBankAccount from "./CloseBankAccount.vue"
  import ManagementAccountForStrikingOff from "@/components/LegalDocuments/ManagementAccountForStrikingOff.vue"

  import type { PropType } from "vue"
  import { serviceDocumentPropDefinitions } from "~/scripts/props/PropsServiceDocument"
  import type { CompanyBankAccountClosure } from "~/scripts/models/CompanyBankAccountClosure"
  import type { CompanyStrikingOffResolution } from "~/scripts/models/CompanyStrikingOffResolution"
  import type { PropsResolutionDocument } from "~/scripts/props/PropsResolutionDocument"
  import { EmitMessages } from "~/scripts/constants/EmitMessages"
  import { StrikingOffDocument } from "~/scripts/constants/StrikingOff"
  import { StrikingOffDocumentsController } from "~/scripts/components/service-wrappers/StrikingOffDocumentsController"

  const props = defineProps({
    ...serviceDocumentPropDefinitions,

    application: {
      type: Object as PropType<CompanyStrikingOffResolution>,
      required: true,
    },
    hasPaid: { type: Boolean, required: true },
    resolutionDocument: {
      type: Object as PropType<PropsResolutionDocument<CompanyStrikingOffResolution>>,
      required: true,
    },
    isShowSupportingChecklistItems: { type: Boolean, required: true },
    isCoveringLetterInformationComplete: { type: Boolean, required: true },
    isDeclarationInformationComplete: { type: Boolean, required: true },
    supportingItems: {
      type: Array as PropType<
        {
          id: string
          title: string
          description: string
          statusLabel: string
          actionLabel: string
          isComplete: boolean
        }[]
      >,
      required: true,
    },
    financialYearStartDate: { type: String, required: true },
    financialYearEndDate: { type: String, required: true },
    isUploadingManagementAccount: { type: Boolean, required: true },
    bankClosureDocuments: {
      type: Array as PropType<CompanyBankAccountClosure[]>,
      required: true,
    },
  })

  const emit = defineEmits([
    EmitMessages.APPLICATION_UPDATED,
    "informationCompleteChanged",
    "section550DocumentRefChanged",
    "bankClosureUpdated",
    "removeManagementAccount",
    "uploadManagementAccount",
  ])

  const controller = new StrikingOffDocumentsController(emit)

  const documentsElement = controller.documentsElement
  const section550DocumentRef = ref(null)
  const selectedCompanyBankId = ref("")

  watch(
    section550DocumentRef,
    (newVal) => {
      controller.setSection550DocumentRef(newVal)
    },
    { immediate: true }
  )
</script>
