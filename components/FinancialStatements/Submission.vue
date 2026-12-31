<template>
  <div
    id="financial-statements-submission"
    class="submission"
    :class="{
      past: controller.isPastFinancialPeriod,
      'to-lodge': controller.isToBeLodged,
      'archived-data': controller.isArchivedData,
    }"
  >
    <div class="details">
      <span class="detail">
        <span class="detail-label"><b>Start Date:</b></span>
        <span class="detail-content">{{ controller.startDate }}</span>
      </span>
      <span class="detail">
        <span class="detail-label"><b>End Date:</b></span>
        <span class="detail-content">{{ controller.endDate }}</span>
      </span>

      <span class="detail">
        <span class="detail-label"><b>Last Permissible Circulation Date:</b></span>
        <span class="detail-content">{{ controller.circulationDeadline }}</span>
      </span>

      <div
        class="eot"
        v-if="controller.hasEot"
      >
        <span class="detail">
          <span class="detail-label"><b>Extension of Time Applied for</b></span>
          <span class="detail-content">{{ controller.eotType }} of Financial Statements</span>
        </span>
        <span
          class="detail"
          v-if="controller.hasEotForCirculation"
        >
          <span class="detail-label"><b>New Circulation Date:</b></span>
          <span class="detail-content">{{ controller.newCirculationDate }}</span>
        </span>
        <span class="detail">
          <span class="detail-label"><b>Lodgement Due Date with EOT:</b></span>
          <span class="detail-content">{{ controller.newLodgementDate }}</span>
        </span>
        <span class="detail">
          <span class="detail-label"><b>Reason:</b></span>
          <span class="detail-content">{{ controller.ongoingEot.value.reasons }}</span>
        </span>
        <span class="detail">
          <span class="detail-label"><b>Payment for EOT:</b></span>
          <span class="detail-content">{{ controller.eotPaymentStatus }}</span>
        </span>
      </div>

      <span class="detail">
        <span class="detail-label"><b>Type of Submission:</b></span>
        <template v-if="!controller.isArchivedData">
          <span class="form-check">
            <input
              type="checkbox"
              class="form-check-input"
              :disabled="controller.isLodgedWithSSM"
              :checked="controller.companyFinancialPeriod.value.isSubmittingAudited ?? false"
              @click="controller.onSubmissionTypeChanged(true)"
            />
            <span>Audited</span>
          </span>
          <span class="form-check">
            <input
              type="checkbox"
              class="form-check-input"
              :disabled="controller.isLodgedWithSSM"
              :checked="!controller.companyFinancialPeriod.value.isSubmittingAudited"
              @click="controller.onSubmissionTypeChanged(false)"
            />
            <span>Unaudited</span>
          </span>
        </template>
        <template v-if="controller.isArchivedData">
          This record is retrieved from MyData-SSM. The type of submission is unclear.
        </template>
      </span>
      <span class="detail">
        <span class="detail-label"><b>Status:</b></span>
        <span class="detail-content">{{ controller.statusOfSubmission }}</span>
      </span>
      <span class="detail">
        <span class="detail-label"><b>Payment:</b></span>
        <span class="detail-content">{{ controller.lodgementPaymentStatus }}</span>
      </span>
      <span class="detail">
        <span class="detail-label"><b>XBRL Package:</b></span>
        <span class="detail-content">
          <template v-if="!controller.hasUploadedXBRLPackage">
            {{ controller.xbrlPackageName }}
          </template>
          <template v-if="controller.hasUploadedXBRLPackage">
            <span
              class="action-clickable"
              @click="controller.onDownloadXBRLPackage()"
            >
              <i
                class="fa-regular"
                :class="controller.isDownloadingXBRLFile.value ? 'fa-spinner fa-spin' : 'fa-cloud-arrow-down'"
              />
              &nbsp;
              {{ controller.xbrlPackageName }}
            </span>
            &nbsp; &nbsp;
            <span
              class="action-clickable remove"
              @click="controller.onRemoveXBRLPackage()"
            >
              <i
                class="fa-regular"
                :class="controller.isRemovingXBRLFile.value ? 'fa-spinner fa-spin' : 'fa-trash-alt'"
              />
            </span>
          </template>
        </span>
      </span>
      <div class="action-buttons">
        <button
          class="btn btn-primary"
          :class="{ invert: controller.isShowingDetails.value }"
          @click="controller.onFinancialPeriodClicked()"
        >
          <i
            class="fa-regular"
            :class="controller.isShowingDetails.value ? 'fa-eye' : 'fa-eye-closed'"
          />
          View Documents
        </button>
        <div
          class="actions-button-options"
          :class="{ active: controller.isShowEmailOptions.value }"
          @click="controller.onEmailOptionsClicked()"
        >
          <div
            class="btn btn-primary selected"
            :class="{ 'is-loading': controller.isEmailOptionsLoading, invert: controller.isShowEmailOptions.value }"
          >
            <span class="label">Notify</span>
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
              class="btn btn-primary"
              @click="controller.onSendReminderClicked()"
            >
              Send Reminder
            </button>
            <button
              class="btn btn-primary"
              @click="controller.onNotifyLodgedClicked()"
            >
              Notify Lodged
            </button>
          </div>
        </div>
        <div
          class="actions-button-options"
          :class="{ active: controller.isShowStatusOptions.value }"
          @click="controller.onStatusOptionsClicked()"
        >
          <div
            class="btn btn-primary selected"
            :class="{ 'is-loading': controller.isStatusOptionsLoading, invert: controller.isShowStatusOptions.value }"
          >
            <span class="label">Status</span>
            <i
              class="fa-solid fa-caret-down"
              :class="{ rotate: controller.isShowStatusOptions.value }"
            ></i>
          </div>
          <div
            class="options"
            :class="{ show: controller.isShowStatusOptions.value }"
          >
            <button
              v-if="!controller.isLodgedWithSSM"
              class="btn btn-primary"
              :class="{ 'is-loading': controller.isUpdatingStatus.value }"
              :disabled="controller.isUpdatingStatus.value"
              @click="controller.updateStatus('lodged')"
            >
              Mark Lodged
            </button>
            <button
              v-if="controller.canApplyForEOT"
              class="btn btn-primary"
              @click="controller.onApplyEOTClicked()"
            >
              Apply EOT
            </button>
          </div>
        </div>
        <div
          class="actions-button-options"
          :class="{ active: controller.isShowDocumentUploadOptions.value }"
          @click="controller.onDocumentUploadOptionsClicked()"
        >
          <div
            class="btn btn-primary selected"
            :class="{
              'is-loading': controller.isDocumentUploadOptionsLoading,
              invert: controller.isShowDocumentUploadOptions.value,
            }"
          >
            <span class="label">Upload</span>
            <i
              class="fa-solid fa-caret-down"
              :class="{ rotate: controller.isShowDocumentUploadOptions.value }"
            ></i>
          </div>
          <div
            class="options"
            :class="{ show: controller.isShowDocumentUploadOptions.value }"
          >
            <button
              class="btn btn-primary"
              :class="{ 'is-loading': controller.isUploadingFinancialStatement.value }"
              :disabled="controller.isUploadingFinancialStatement.value"
              @click="controller.onUploadFinancialStatement()"
            >
              Financial Statement
            </button>
            <button
              class="btn btn-primary"
              @click="controller.onUploadXBRLFile()"
            >
              XBRL Package
            </button>
          </div>
        </div>

        <button
          class="btn btn-primary"
          @click="controller.onGenerateXBRLClicked()"
        >
          Generate XBRL
        </button>

        <template v-if="!controller.isPaid">
          <button
            class="btn btn-submit"
            @click="emit('paymentOrder')"
          >
            + Payment Order
          </button>
        </template>

        <input
          type="file"
          ref="xbrlFileInputRef"
          class="hidden"
          accept=".zip,application/zip,application/x-zip-compressed"
          @change="controller.onUploadedXBRLFile($event)"
        />
      </div>
    </div>
    <Transition name="fade">
      <div
        class="statement-details"
        v-if="controller.isShowingDetails.value"
      >
        <template v-if="controller.hasUploadedDocuments">
          <div class="submission-documents">
            <div
              class="management-account"
              v-if="controller.hasUploadedManagementAccount"
            >
              <Teleport
                to="body"
                :disabled="!controller.isManagementAccountEnlarged.value"
              >
                <div
                  :class="{ 'document-view show': controller.isManagementAccountEnlarged.value }"
                  @click.self="controller.onManagementAccountClicked()"
                >
                  <PdfViewer
                    :company-id="controller.companyId ?? ''"
                    :pdf-url="controller.managementAccountUrl"
                    :filename="'managementaccount.pdf'"
                    :can-zoom="false"
                    :zoom-level="controller.isManagementAccountEnlarged.value ? 1 : 0"
                    @click="controller.onManagementAccountClicked()"
                  />
                  <ActionTray
                    v-if="controller.isManagementAccountEnlarged.value"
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
                  v-if="controller.isShowGenerateUFSButton"
                  class="btn btn-submit"
                  :class="{ 'is-loading': controller.isGeneratingUFS.value }"
                  :disabled="controller.isGeneratingUFS.value"
                  @click="controller.onGenerateUFSClicked()"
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
                :disabled="!controller.isFinancialStatementEnlarged.value"
              >
                <div
                  :class="{
                    'document-view show': controller.isFinancialStatementEnlarged.value,
                    'financial-statement-document': !controller.isFinancialStatementEnlarged.value,
                  }"
                  @click.self="controller.onFinancialStatementClicked()"
                >
                  <template v-if="controller.isShowEditableUFS">
                    <UnauditedFinancialStatement
                      :ref="
                        (el: any) => {
                          if (controller.isFinancialStatementEnlarged.value) {
                            controller.setUfsRef(el)
                          }
                        }
                      "
                      v-bind="controller.propsForFinancialStatement"
                    />
                  </template>
                  <template v-if="controller.isShowUploadedFinancialStatementUrl">
                    <PdfViewer
                      :company-id="controller.companyId ?? ''"
                      :pdf-url="controller.financialStatementUrl"
                      :filename="'financialstatement.pdf'"
                      :can-zoom="false"
                      :zoom-level="controller.isFinancialStatementEnlarged.value ? 1 : 0"
                    />
                  </template>
                  <template v-if="controller.isShowFinancialStatementNotUploaded">
                    <NoRecord
                      :title="controller.noRecordFinancialStatementLabel"
                      :subtitle="controller.noRecordFinancialStatementSublabel"
                    />
                  </template>
                  <ActionTray
                    v-if="controller.isFinancialStatementEnlarged.value"
                    :actions="controller.actionTrayElementForFS"
                  />
                </div>
              </Teleport>
            </div>
          </div>
        </template>
        <template v-if="!controller.hasUploadedDocuments">
          <NoRecord
            :title="controller.noRecordFinancialStatementLabel"
            :subtitle="controller.noRecordFinancialStatementSublabel"
          >
            <template #cta>
              <div class="action-buttons">
                <button
                  class="btn btn-primary"
                  :disabled="controller.isUploadManagementAccount.value"
                  @click="controller.onPrepareManagementAccountClicked()"
                >
                  Prepare Management Account
                </button>
                <button
                  class="btn btn-submit"
                  :class="{ 'is-loading': controller.isUploadManagementAccount.value }"
                  :disabled="controller.isUploadManagementAccount.value"
                  @click="controller.onUploadManagementAccountClicked()"
                >
                  Upload Management Account
                </button>
              </div>
            </template>
          </NoRecord>
          <input
            type="file"
            ref="fileInputRef"
            class="hidden"
            @change="controller.onUploadManagementAccount($event)"
          />
        </template>
      </div>
    </Transition>
    <Teleport to="body">
      <TransitionGroup name="fade">
        <div
          class="document-view show"
          v-if="controller.isPrepareManagementAccount.value"
          @click.self="controller.onHidePrepareManagementAccountClicked()"
        >
          <div class="cosec-service-documents">
            <ManagementAccount
              ref="managementAccountRef"
              v-bind="controller.managementAccountDocumentProps"
            />
          </div>
          <ActionTray :actions="controller.prepareManagementAccountTray" />
        </div>
      </TransitionGroup>
    </Teleport>
    <UploadDocument
      ref="uploadDocumentRef"
      v-bind="controller.uploadDocumentProps"
      @proceed="controller.onUploadedFinancialStatement($event)"
    />
    <GenerateXBRLForFinancialStatement
      ref="generateXbrlForFsRef"
      v-bind="controller.generateXbrlForFsProps"
      @dataMapped="controller.onFsXBRLDataMapped($event)"
    />
  </div>
</template>

<script lang="ts" setup>
  import ActionTray from "../ActionTrays/ActionTray.vue"
  import GenerateXBRLForFinancialStatement from "../Drawers/GenerateXBRLForFinancialStatement.vue"
  import ManagementAccount from "@/components/ManagementAccounts/Document.vue"
  import NoRecord from "../Placeholders/NoRecord.vue"
  import PdfViewer from "../DocumentViewers/PdfViewer.vue"
  import UnauditedFinancialStatement from "../LegalDocuments/UnauditedFinancialStatement.vue"
  import UploadDocument from "../Popups/UploadDocument.vue"
  import { SubmissionController } from "~/scripts/components/financial-statements/SubmissionController"
  import type { IPropsFinancialStatementSubmission } from "~/scripts/props/PropsFinancialStatementSubmission"

  const props = defineProps<IPropsFinancialStatementSubmission>()

  const emit = defineEmits(["paymentOrder", "sendReminder", "applyEot", "notifyLodged", "show", "hide", "updated"])

  const managementAccountRef = ref(null)
  const fileInputRef = ref(null)
  const xbrlFileInputRef = ref(null)
  const uploadDocumentRef = ref(null)
  const generateXbrlForFsRef = ref(null)

  const controller = new SubmissionController(props, emit)

  const handleOutsideClick = controller.handleMouseClick.bind(controller)
  onMounted(() => {
    window.addEventListener("click", handleOutsideClick)
  })

  onBeforeUnmount(() => {
    window.removeEventListener("click", handleOutsideClick)
  })

  watch(
    () => props,
    (newVal) => {
      controller.setDataFromProps(newVal)
    },
    { deep: true }
  )

  watch(
    managementAccountRef,
    (newVal) => {
      controller.setManagementAccountRef(newVal)
    },
    { immediate: true }
  )

  watch(
    fileInputRef,
    (newVal) => {
      controller.setFileInputRef(newVal)
    },
    { immediate: true }
  )

  watch(
    uploadDocumentRef,
    (newVal) => {
      controller.setUploadDocumentRef(newVal)
    },
    { immediate: true }
  )

  watch(
    xbrlFileInputRef,
    (newVal) => {
      controller.setXbrlFileInputRef(newVal)
    },
    { immediate: true }
  )

  watch(
    generateXbrlForFsRef,
    (newVal) => {
      controller.setGenerateXbrlForFsRef(newVal)
    },
    { immediate: true }
  )

  defineExpose({
    hideDetails: controller.hideDetails.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/FinancialStatements/Submission" as *;
</style>
