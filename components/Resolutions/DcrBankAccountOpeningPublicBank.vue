<template>
  <div
    id="dcr-bank-account-opening-public-bank"
    ref="resolutionContent"
  >
    <Paper
      :paper-orientation="PaperOrientation.Portrait"
      :is-loader="true"
      :show-page-number="false"
      v-if="controller.isLoading.value"
    >
      <template #paperContent>
        <LoaderPrepare
          :label="controller.loaderLabel"
          :sublabel="controller.loaderSublabel"
        />
      </template>
    </Paper>
    <template v-if="!controller.isLoading.value">
      <Paper
        :paper-orientation="PaperOrientation.Portrait"
        :show-page-number="true"
        :page-number="1"
        :total-pages="controller.totalPages()"
        :additional-css-class="controller.additionalCssClass"
        :show-ear-mark="true"
        :ear-mark-text="'DCR'"
        :show-watermark="props.showWatermark"
        :watermark-text="props.watermarkText"
      >
        <template
          #paperMargins
          v-if="props.isShowTag"
        >
          <div class="paper-tag point-left account-type">Insert Information</div>
          <div class="paper-tag point-right branch-input">Insert Information</div>
        </template>
        <template #paperContent>
          <div class="company-detail-head">
            <div class="company-name">
              {{ controller.companyName() }}
            </div>
            <div class="company-registration-number">
              Company No: [{{ controller.registrationNumberNew() }} ({{ controller.registrationNumberOld() }})]
            </div>
            <div class="company-incorporated-in-malaysia">
              <br />
              (Incorporated in Malaysia)
            </div>
            <div class="refer-as-company">
              <br />
              (also referred to as the “
              <b>Company</b>
              ”)
            </div>
          </div>
          <div class="resolution-title">
            DIRECTORS’ RESOLUTION IN WRITING PURSUANT TO
            {{ controller.constitutionResolutionTitle }}
          </div>
          <hr class="resolution-separator" />
          <p>
            <b>RESOLVED THAT:</b>
          </p>
          <div class="resolution-item">
            <div class="number">1.</div>
            <div class="content">
              Approval and authority be and is hereby given for the Company to accept the Letter of Offer, Service
              Agreement and to subscribe, utilize and/or terminate any of the electronic facilities, internet banking,
              cash management services, and any other services or transactions (collectively, “Services”) which may from
              time to time be offered by
              <span
                class="value-placeholder"
                v-if="controller.isInPreviewMode.value || !controller.application.value"
              >
                SELECT BANK
              </span>
              <select
                v-if="!controller.isInPreviewMode.value && controller.isDocumentEditable()"
                class="form-select form-control in-resolution"
                v-model="controller.publicBankApplicationDetails.value.selectedAccountType"
                @change="controller.onSelectedAccountTypeChanged()"
              >
                <option value="conventional">Public Bank Berhad</option>
                <option value="islamic">Public Islamic Bank Berhad</option>
              </select>
              <span v-if="!controller.isInPreviewMode.value && !controller.isDocumentEditable()">
                {{
                  controller.publicBankApplicationDetails.value.selectedAccountType === "islamic"
                    ? "Public Islamic Bank Berhad"
                    : "Public Bank Berhad"
                }}
              </span>
              (“Bank”) at
              <span
                class="value-placeholder"
                v-if="controller.isInPreviewMode.value || !controller.application.value"
              >
                BANK BRANCH
              </span>
              <BranchDropdown
                v-if="!controller.isInPreviewMode.value && controller.isDocumentEditable()"
                :bank-id="controller.bank.value.id"
                :selected-branch-id="controller.getBranchId()"
                :is-disabled="controller.isInPreviewMode.value"
                :is-show-address="true"
                @branch-selected="controller.onBranchOptionSelected($event)"
              />
              <span v-if="!controller.isInPreviewMode.value && !controller.isDocumentEditable()">
                <b>{{ controller.application.value?.bankBranch.address ?? "" }}</b>
              </span>
              .
            </div>
          </div>
          <div class="resolution-item">
            <div class="number">2.</div>
            <div class="content">
              Approval and authority be given to the persons specified below and acting in accordance with signing
              conditions set out thereto (“Authorised Persons”) for and behalf of the Company:
            </div>
          </div>
          <div class="resolution-item">
            <div class="number"></div>
            <div class="content">
              <div class="resolution-item">
                <div class="number">a)</div>
                <div class="content">
                  that approval and authority be given for the affixation of the Common Seal of the Company, wherever
                  necessary or required by the Bank on any instrument document and agreement in accordance with the
                  Companies Act 2016;
                </div>
              </div>

              <div class="resolution-item">
                <div class="number">b)</div>
                <div class="content">
                  to agree to such terms and conditions may be required, apply for, enter into, accept, sign and execute
                  any relevant agreements, forms or documents on behalf of the Company including any negotiations,
                  amendments, variations, modifications or supplements thereof in respect of the Services;
                </div>
              </div>

              <div class="resolution-item">
                <div class="number">c)</div>
                <div class="content">
                  to issue all notices and instructions to the Bank in connection with the respective Services;
                </div>
              </div>

              <div class="resolution-item">
                <div class="number">d)</div>
                <div class="content">
                  to appoint/terminate Corporate Administrators/Authorisers/Users to access, transfer funds and conduct
                  other banking transactions from designated account(s); and
                </div>
              </div>

              <div class="resolution-item">
                <div class="number">e)</div>
                <div class="content">
                  to select, submit application, to add, modify and delete Company’s account(s) and any additional
                  modules and services made available under the respective Services from time to time
                </div>
              </div>
            </div>
          </div>
          <div class="resolution-item">
            <div class="number">3.</div>
            <div class="content">
              This Resolution shall be in force in conjunction and concurrent with the resolution(s) passed by the Board
              of Directors or any other amending Resolutions thereto passed by the Board of Directors from time to time.
              The Company undertakes to notify the Bank of any changes on the Resolution given to operate the respective
              Services in the future.
            </div>
          </div>
          <div class="resolution-item">
            <div class="number">4.</div>
            <div class="content">
              This Resolution be communicated to the Bank and shall remain in force until an amending resolution passed
              by the Board of Directors and certified true copy thereof communicated to the Bank and received by the
              Bank and the Company shall indemnify save harmless the Bank from any loss suffered or liability incurred
              by it continuing to act in pursuance of this Resolution.
            </div>
          </div>
        </template>
      </Paper>
      <Paper
        :paper-orientation="PaperOrientation.Portrait"
        :show-page-number="true"
        :page-number="2"
        :total-pages="controller.totalPages()"
        :additional-css-class="controller.additionalCssClass"
        :show-ear-mark="true"
        :ear-mark-text="'DCR'"
        :show-watermark="props.showWatermark"
        :watermark-text="props.watermarkText"
      >
        <template
          #paperMargins
          v-if="props.isShowTag"
        >
          <div class="paper-tag point-left signatory-table">Insert Information</div>
        </template>
        <template #paperContent>
          <div class="resolution-header continuation-header">
            <b>{{ controller.companyName() }}</b>
            <br />
            <b>
              Company No: {{ controller.registrationNumberNew() }}
              <span v-if="controller.registrationNumberOld()">({{ controller.registrationNumberOld() }})</span>
            </b>
            <br />
            Director’s Resolution in Writing Re:
            <span
              class="value-placeholder"
              v-if="controller.isInPreviewMode.value || !controller.application.value"
            >
              SELECTED BANK
            </span>
            <span v-if="!controller.isInPreviewMode.value">
              {{
                controller.publicBankApplicationDetails.value.selectedAccountType === "islamic"
                  ? "Open Islamic Account Bank"
                  : "Open Account Bank"
              }}
            </span>
          </div>
          <hr class="resolution-separator" />
          <table class="signatory-details public-bank-signatories service-signatories">
            <thead>
              <tr>
                <th class="authorised-representative">Name</th>
                <th class="authorised-identification">NRIC/Passport No.</th>
                <th class="authorised-designation">Designation</th>
                <th class="authorised-signature">Specimen Signature</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="i in 2"
                v-if="controller.isInPreviewMode.value || !controller.application.value"
                class="person-row"
              >
                <td class="authorised-representative">
                  <span class="value-placeholder">Signatory name</span>
                </td>
                <td class="authorised-identification">
                  <span class="value-placeholder">Identification</span>
                </td>
                <td class="authorised-designation">
                  <span class="value-placeholder">Designation</span>
                </td>
                <td class="authorised-signature">
                  <span class="value-placeholder">Sign after you received the document</span>
                </td>
              </tr>
              <template v-if="!controller.isInPreviewMode.value && controller.application.value">
                <tr
                  v-for="(signatory, index) in controller.signatoryPlaceholders.value"
                  :key="index"
                  class="person-row"
                >
                  <td class="authorised-representative">
                    <div
                      class="action-link remove"
                      v-if="!controller.isInPreviewMode.value"
                      v-keyboard-click
                      @click="controller.onRemoveSignatory(index)"
                    >
                      <i class="fa-regular fa-trash-alt"></i>
                    </div>
                    <div class="form-group">
                      <input
                        v-if="!controller.isInPreviewMode.value && controller.isDocumentEditable()"
                        type="text"
                        class="form-control name-input"
                        v-model="signatory.name"
                        :list="`pb-services-${index}`"
                        placeholder="NAME"
                        :disabled="controller.isInPreviewMode.value"
                        @change="controller.onSignatoryNameChange(signatory)"
                      />
                      <span v-if="!controller.isInPreviewMode.value && !controller.isDocumentEditable()">
                        {{ signatory.name }}
                      </span>
                      <datalist :id="`pb-services-${index}`">
                        <option
                          v-for="(name, i) in controller.directorDataList(signatory.name ?? '')"
                          :key="i"
                        >
                          {{ name }}
                        </option>
                      </datalist>
                    </div>
                  </td>
                  <td class="authorised-identification">
                    <div class="form-group">
                      <input
                        v-if="!controller.isInPreviewMode.value"
                        type="text"
                        class="form-control"
                        v-model="signatory.identification"
                        placeholder="NRIC / PASSPORT NO."
                        :disabled="controller.isInPreviewMode.value"
                        :readonly="controller.isReadOnlyField(signatory)"
                        @change="controller.onCompanySignatoryChanged()"
                      />
                      <span v-else>{{ signatory.identification }}</span>
                    </div>
                  </td>
                  <td class="authorised-designation">
                    <div class="form-group">
                      <input
                        v-if="!controller.isInPreviewMode.value"
                        type="text"
                        class="form-control designation-input"
                        v-model="signatory.designation"
                        placeholder="DESIGNATION"
                        :disabled="controller.isInPreviewMode.value"
                        :readonly="controller.isReadOnlyField(signatory)"
                        @change="controller.onCompanySignatoryChanged()"
                      />
                      <span v-else>{{ signatory.designation }}</span>
                    </div>
                  </td>
                  <td class="authorised-signature">
                    <span
                      class="placeholder"
                      v-if="signatory.name && !controller.isInPreviewMode.value"
                    >
                      Sign after you received the document
                    </span>
                  </td>
                </tr>
              </template>
              <tr class="signing-condition-title">
                <td colspan="4">Signing Condition: (Please indicate by ticking in the box)</td>
              </tr>

              <tr
                class="signing-condition-row"
                v-for="condition in controller.getSigningConditionRows()"
              >
                <td colspan="4">
                  <div class="signing-condition-option">
                    <span class="condition-checkbox">
                      <i
                        class="fa-sharp fa-solid fa-slash-forward"
                        v-if="
                          !controller.isDocumentEditable() &&
                          controller.isSignatoryTypeSelected(condition.value as string)
                        "
                      />
                      <input
                        v-if="controller.isDocumentEditable()"
                        type="checkbox"
                        class="form-check-input"
                        :disabled="controller.isInPreviewMode.value"
                        :checked="controller.isSignatoryTypeSelected(condition.value as string)"
                        v-keyboard-click
                        @click="controller.onSignatoryTypeChanged(condition.value as string)"
                      />
                    </span>
                    <span class="condition-description">
                      {{ condition.label }}
                    </span>
                  </div>
                </td>
              </tr>

              <tr class="signing-condition-row">
                <td colspan="4">
                  <div class="signing-condition-option">
                    <span class="condition-checkbox">
                      <i
                        class="fa-sharp fa-solid fa-slash-forward"
                        v-if="!controller.isDocumentEditable() && controller.isSignatoryTypeSelected('all')"
                      />
                      <input
                        v-if="controller.isDocumentEditable()"
                        type="checkbox"
                        class="form-check-input"
                        :disabled="controller.isInPreviewMode.value"
                        :checked="controller.isSignatoryTypeSelected('all')"
                        v-keyboard-click
                        @click="controller.onSignatoryTypeChanged('all')"
                      />
                    </span>
                    <span class="condition-description">All of the above Authorised Persons</span>
                  </div>
                </td>
              </tr>

              <tr class="signing-condition-row">
                <td colspan="4">
                  <div class="signing-condition-option">
                    <span class="condition-checkbox">
                      <i
                        class="fa-sharp fa-solid fa-slash-forward"
                        v-if="!controller.isDocumentEditable() && controller.isSignatoryTypeSelected('others')"
                      />
                      <input
                        v-if="controller.isDocumentEditable()"
                        type="checkbox"
                        class="form-check-input"
                        :disabled="controller.isInPreviewMode.value"
                        :checked="controller.isSignatoryTypeSelected('others')"
                        v-keyboard-click
                        @click="controller.onSignatoryTypeChanged('others')"
                      />
                    </span>
                    <div class="condition-description">
                      <div class="custom-signing-condition">
                        <div v-if="controller.isDocumentEditable()">Others:</div>
                        <div
                          v-if="controller.isInPreviewMode.value || !controller.application.value"
                          class="value-placeholder"
                        >
                          WRITE YOUR OWN CONDITION.
                        </div>
                        <input
                          v-if="!controller.isInPreviewMode.value && controller.isDocumentEditable()"
                          placeholder="WRITE YOUR OWN CONDITION"
                          class="form-control in-resolution"
                          v-model="controller.publicBankApplicationDetails.value.otherCondition"
                          @change="controller.onOtherConditionChange()"
                        />
                        <span v-if="!controller.isInPreviewMode.value && !controller.isDocumentEditable()">
                          {{ controller.publicBankApplicationDetails.value.otherCondition }}
                        </span>
                      </div>

                      <div
                        v-if="controller.isDocumentEditable()"
                        class="condition-notes required"
                      >
                        Please consult with your bank.
                      </div>
                    </div>
                  </div>
                </td>
              </tr>

              <tr v-if="!controller.isInPreviewMode.value">
                <td
                  colspan="4"
                  class="add-more-signatory"
                >
                  <span
                    class="action-link add-more"
                    v-keyboard-click
                    @click="controller.onAddSignatory()"
                  >
                    Add Another Authorised Person
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
          <p>
            It is hereby duly certified that this is a certified true extract of the resolutions duly passed by the
            Board of Directors in accordance with the constituent documents of the Company.
          </p>

          <div
            class="signature-section"
            v-if="2 >= controller.signatureStartOnPage.value"
          >
            <div class="signature-title">
              {{ controller.signatureTitle() }}
            </div>
            <div
              class="signature-item"
              v-for="(signatureItem, i) in controller.getSignatureOnCurrentPage(2)"
              :key="2"
            >
              <Signature
                :signature-item="signatureItem"
                :is-tinted="true"
                :tint-label="'Sign after you received the document'"
              />
            </div>
            <div
              class="signature-item"
              v-if="controller.totalPages() === 2"
            >
              <Signature
                :signature-item="controller.getSecretarySignatureItem()"
                :is-tinted="true"
                :tint-label="'Sign after you received the document'"
              />
            </div>
          </div>

          <div
            v-if="controller.totalPages() === 2"
            class="resolution-date"
          >
            <b>Dated:</b>
            <br />
            <span
              class="date"
              :class="{ unknown: controller.resolutionDate().toLowerCase() === 'to be determined' }"
              v-html="controller.resolutionDate()"
            />
          </div>
        </template>
      </Paper>

      <Paper
        v-for="(page, index) in controller.pageRangeForSignatures()"
        :paper-orientation="PaperOrientation.Portrait"
        :additional-css-class="'resolution'"
        :total-pages="controller.totalPages()"
        :page-number="page"
        :show-ear-mark="true"
        :ear-mark-text="'DCR'"
        :show-watermark="props.showWatermark"
        :watermark-text="props.watermarkText"
      >
        <template #paperContent>
          <div class="resolution-header continuation-header">
            <b>{{ controller.companyName() }}</b>
            <br />
            <b>
              Company No: {{ controller.registrationNumberNew() }}
              <span v-if="controller.registrationNumberOld()">({{ controller.registrationNumberOld() }})</span>
            </b>
            <br />
            Director’s Resolution in Writing Re:
            {{
              controller.publicBankApplicationDetails.value.selectedAccountType === "islamic"
                ? "Open Islamic Account Bank"
                : "Open Account Bank"
            }}
          </div>
          <hr class="resolution-separator" />
          <div class="signature-section">
            <div
              class="signature-item"
              v-for="(signatureItem, i) in controller.getSignatureOnCurrentPage(page)"
              :key="index"
            >
              <Signature
                :signature-item="signatureItem"
                :is-tinted="true"
                :tint-label="'Sign after you received the document'"
              />
            </div>
            <div
              class="signature-item"
              v-if="controller.totalPages() === page"
            >
              <Signature
                :signature-item="controller.getSecretarySignatureItem()"
                :is-tinted="true"
                :tint-label="'Sign after you received the document'"
              />
            </div>
          </div>

          <div
            v-if="controller.totalPages() === page"
            class="resolution-date"
          >
            <b>Dated:</b>
            <br />
            <span
              class="date"
              :class="{ unknown: controller.resolutionDate().toLowerCase() === 'to be determined' }"
              v-html="controller.resolutionDate()"
            />
          </div>
        </template>
      </Paper>
    </template>
  </div>
</template>

<script lang="ts" setup>
  import LoaderPrepare from "@/components/Loaders/Prepare.vue"
  import Paper from "@/components/Papers/Paper.vue"
  import Signature from "../Signatures/Signature.vue"
  import BranchDropdown from "@/components/Banks/BranchDropdown.vue"
  import type { CompanyBankAccountOpening } from "~/scripts/models/CompanyBankAccountOpening"
  import type { IPropsResolutionDocument } from "~/scripts/props/PropsResolutionDocument"
  import { StringUtil } from "~/scripts/utils/String"
  import { PaperOrientation } from "~/scripts/constants/Paper"
  import { DcrBankAccountOpeningPublicBankController } from "~/scripts/components/resolutions/DcrBankAccountOpeningPublicBankController"

  const props = defineProps<IPropsResolutionDocument<CompanyBankAccountOpening>>()

  const emit = defineEmits(["startLoading", "doneLoading", "signed", "updated"])

  const resolutionContent = ref(null)

  const controller = new DcrBankAccountOpeningPublicBankController(props, emit)

  watch(
    () => props.applicationId,
    (newVal) => {
      if (!StringUtil.isNullOrEmpty(newVal)) {
        controller.fetchApplication(newVal ?? "")
      }
    }
  )

  watch(
    () => props.isInPreviewMode,
    (newVal) => {
      controller.setIsInPreviewMode(newVal)
      controller.setContent()
    }
  )

  watch(
    resolutionContent,
    (newVal) => {
      if (newVal) {
        controller.setResolutionContentRef(newVal)
      }
    },
    { immediate: true }
  )

  watch(
    () => props.showWatermark,
    (newVal) => {
      controller.setShowWatermark(newVal)
    }
  )

  watch(
    () => props.watermarkText,
    (newVal) => {
      controller.setWatermarkText(newVal)
    }
  )

  watch(
    () => props.application,
    (newVal) => {
      if (!newVal) {
        return
      }

      controller.updateApplicationContent(newVal)
    },
    { deep: true }
  )

  defineExpose({
    totalPages: controller.totalPages.bind(controller),
    getApplication: controller.getApplication.bind(controller),
    updateApplicationContent: controller.updateApplicationContent.bind(controller),
    isLoading: controller.isLoading.value,
    getAuthorisedPersonsForOnlineBanking: controller.getAuthorisedPersonsForOnlineBanking.bind(controller),
    getSignatoryType: controller.getSignatoryType.bind(controller),
    getSignatories: controller.getSignatories.bind(controller),
    getBranchId: controller.getBranchId.bind(controller),
    getOtherDetails: controller.getOtherDetails.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Resolutions/DcrBankAccountOpeningPublicBank" as *;
</style>
