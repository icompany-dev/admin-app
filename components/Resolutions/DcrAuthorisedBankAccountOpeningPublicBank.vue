<template>
  <div
    id="dcr-authorised-bank-account-opening-public-bank"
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
            DIRECTOR’S RESOLUTION PASSED ON
            <span class="value-placeholder">DATE TO BE DETERMINED</span>
            PURSUANT TO
            {{ controller.constitutionResolutionTitle }}
          </div>
          <hr class="resolution-separator" />

          <p>
            <b>RESOLVED :-</b>
          </p>

          <div class="resolution-item">
            <div class="number">1.</div>
            <div class="content">
              <b>OPENING OF ACCOUNT WITH PUBLIC BANK BERHAD</b>
            </div>
          </div>
          <div class="resolution-item">
            <div class="number">1.1.</div>
            <div class="content">
              <b>THAT</b>
              approval be and is hereby given for the Company to open and maintain current account (“the Account”) with
              Public Bank Berhad (“the Bank”) at
              <span
                v-if="controller.isInPreviewMode.value"
                class="placeholder"
              >
                BANK BRANCH.
              </span>
              <span v-if="!controller.isInPreviewMode.value">
                {{ controller.application.value?.bankBranch.address ?? "" }}.
              </span>
            </div>
          </div>
          <div class="resolution-item">
            <div class="number">1.2.</div>
            <div class="content">
              <b>THAT</b>
              the following persons be and are hereby authorised to do such acts and execute any and/or all such
              documents as may be required by the Bank in respect of the opening and operation of the Account:
            </div>
          </div>
          <table class="signatory-details account-signatories">
            <thead>
              <tr>
                <th>Name of Authorised Persons</th>
                <th>NRIC No.</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!controller.isDocumentEditable() || !controller.application.value">
                <td class="authorised-representative">
                  <span class="placeholder">Authorised Person</span>
                </td>
                <td>
                  <span class="placeholder">Identification</span>
                </td>
              </tr>
              <tr v-if="!controller.isDocumentEditable() || !controller.application.value">
                <td class="authorised-representative">
                  <span class="placeholder">Authorised Person</span>
                </td>
                <td>
                  <span class="placeholder">Identification</span>
                </td>
              </tr>
              <template v-if="controller.isDocumentEditable() && controller.application.value">
                <tr
                  v-for="(signatory, i) in controller.signatoryPlaceholders.value"
                  :key="i"
                >
                  <td class="authorised-representative">
                    <span>{{ signatory.name }}</span>
                  </td>
                  <td>
                    <span>{{ signatory.identification }}</span>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>

          <div class="resolution-item">
            <div class="number">1.3.</div>
            <div class="content">
              <b>THAT</b>
              the mandate for the operation of the Account shall be:
            </div>
          </div>

          <div class="resolution-item">
            <div class="number"></div>
            <div class="content">
              <b>
                <span v-if="controller.isSignatoryTypeSelected('all')">All of the above Authorised Persons</span>
                <span v-if="controller.isSignatoryTypeSelected('others')">
                  {{ controller.publicBankApplicationDetails.value.otherCondition ?? "-" }}
                </span>
                <span
                  v-if="!controller.isSignatoryTypeSelected('all') && !controller.isSignatoryTypeSelected('others')"
                >
                  {{ controller.getSignCondition() }}
                </span>
              </b>
            </div>
          </div>

          <div class="resolution-item">
            <div class="number">1.4.</div>
            <div class="content">
              <b>THAT</b>
              the Bank be and is hereby empowered, whether the Company's Account is in credit or not, to honour Cheques,
              Bills of Exchange and Promissory Notes drawn, accepted or made on behalf of the Company and to act on any
              instructions and accept any receipts or other documents relating to the account, transactions or affairs
              of the Company provided they are signed on behalf of the Company as mentioned above.
            </div>
          </div>

          <div class="resolution-item">
            <div class="number">1.5.</div>
            <div class="content">
              <b>THAT</b>
              the authorised persons provide the Bank with their personal particulars, their specimen signatures,
              specimen chop or rubber stamp of the company and any other information as may be required by the Bank for
              the purposes of opening and operating the Account.
            </div>
          </div>

          <div class="resolution-item">
            <div class="number">1.6.</div>
            <div class="content">
              <b>THAT</b>
              the authorised persons be and are hereby authorised to instruct in writing the transfer of funds from the
              Account to any other account on behalf of the Company.
            </div>
          </div>

          <p>
            <b v-if="controller.hasConstitution">
              We hereby confirm that we have adopted a constitution and provide a copy of the said constitution to the
              Bank for its safekeeping.
            </b>
            <b v-if="!controller.hasConstitution">
              We hereby confirm that we had not adopted a constitution at the point of the company's incorporation.
              Should the company, in the future, decide to adopt a constitution, we undertake to forward to the Bank the
              copy of the Special Resolution for adopting a constitution (as stipulated under Section 32 (1) of the
              Companies Act 2016) and a copy of the constitution for the Bank's safekeeping.
            </b>
          </p>

          <div
            class="signature-section"
            v-if="1 >= controller.signatureStartOnPage.value"
          >
            <div
              class="signature-title"
              v-if="!controller.showSignatureTitleOnSecondPage()"
            >
              {{ controller.signatureTitle() }}
            </div>
            <div
              class="signature-item"
              v-for="(signatureItem, i) in controller.getSignatureOnCurrentPage(1)"
              :key="i"
            >
              <Signature
                :signature-item="signatureItem"
                :is-tinted="true"
                :tint-label="'Sign after you received the document'"
              />
            </div>
          </div>

          <div
            class="resolution-date"
            v-if="controller.totalPages() === 1"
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
              class="signature-title"
              v-if="controller.showSignatureTitleOnSecondPage()"
            >
              {{ controller.signatureTitle() }}
            </div>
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
          </div>
          <div
            class="resolution-date"
            v-if="controller.totalPages() === page"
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
  import type { CompanyBankAccountOpening } from "~/scripts/models/CompanyBankAccountOpening"
  import type { IPropsResolutionDocument } from "~/scripts/props/PropsResolutionDocument"
  import { StringUtil } from "~/scripts/utils/String"
  import { PaperOrientation } from "~/scripts/constants/Paper"
  import { DcrAuthorisedBankAccountOpeningPublicBankController } from "~/scripts/components/resolutions/DcrAuthorisedBankAccountOpeningPublicBankController"

  const props = defineProps<IPropsResolutionDocument<CompanyBankAccountOpening>>()

  const emit = defineEmits(["startLoading", "doneLoading", "signed", "updated"])

  const resolutionContent = ref(null)

  const controller = new DcrAuthorisedBankAccountOpeningPublicBankController(props, emit)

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
      controller.setDocumentRef(newVal)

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
    getPdfPages: controller.getPdfPages.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Resolutions/DcrAuthorisedBankAccountOpeningPublicBank" as *;
</style>
