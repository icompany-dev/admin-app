<template>
  <div
    id="dcr-online-bank-account-opening-public-bank"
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
            DIRECTORS RESOLUTION IN WRITING PASSED PURSUANT TO
            {{ controller.constitutionResolutionTitle }}
          </div>
          <hr class="resolution-separator" />
          <p>
            <b>RESOLVED :-</b>
          </p>

          <div class="resolution-item">
            <div class="number">A.</div>
            <div class="content">
              <div>
                <b><u>GENERAL OPERATIVE DUTY</u></b>
              </div>

              <br />

              <div class="resolution-item">
                <div class="number">1.</div>
                <div class="content">
                  <b>THAT</b>
                  approval and authority be and hereby given for the Company to accept the Letter of Offer, Service
                  Agreement and to subscribe for Cash Management Services (payment and collection) / PB Enterprise and
                  e-banking services offered by Public Bank Berhad.
                </div>
              </div>

              <div class="resolution-item">
                <div class="number">2.</div>
                <div class="content">
                  <div>
                    <b>THAT</b>
                    approval and authority be given to all of the list of the authorised persons specified below and
                    acting in accordance with the signing condition set out thereto (
                    <b>“Authorised Persons”</b>
                    ) for and behalf of the Company:
                  </div>
                  <br />

                  <div class="resolution-item">
                    <div class="number">a)</div>
                    <div class="content">
                      To open and operate the account for the purpose of the Service offered by the Bank;
                    </div>
                  </div>

                  <div class="resolution-item">
                    <div class="number">b)</div>
                    <div class="content">
                      That approval and authority be given for the affixation of the Common Seal of the Company,
                      wherever necessary or required by the Bank on any instrument document and agreement in accordance
                      with the Companies Act, 2016;
                    </div>
                  </div>

                  <div class="resolution-item">
                    <div class="number">c)</div>
                    <div class="content">
                      To agree to such terms and conditions as may be required, apply for, enter into, accept, sign and
                      execute any relevant agreements, forms or documents on behalf of the Company including any
                      negotiations, amendments, variations, modifications or supplements thereof in respect of the
                      Service;
                    </div>
                  </div>

                  <div class="resolution-item">
                    <div class="number">d)</div>
                    <div class="content">
                      To issue all notices and instructions to the Bank in connection with the Service;
                    </div>
                  </div>

                  <div class="resolution-item">
                    <div class="number">e)</div>
                    <div class="content">
                      To appoint/ terminate Corporate Users/ Authoriser to access, transfer funds and conduct other
                      banking transactions from designated account(s) in PBeBank.com using SecureSign Token and/or other
                      means of confirming identification of the Authoriser; and
                    </div>
                  </div>

                  <div class="resolution-item">
                    <div class="number">f)</div>
                    <div class="content">
                      To select, submit application, to add, modify and delete Company’s account(s) and any additional
                      modules and services (including the PB ECP service) made available under PBeBank.com from time to
                      time.
                    </div>
                  </div>
                </div>
              </div>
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
          <div class="paper-tag point-left authorised-operative-duty-table">Insert Information</div>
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
            {{
              controller.publicBankApplicationDetails.value.selectedAccountType === "islamic"
                ? "Online Banking with Public Islamic Bank Berhad"
                : "Online Banking with Public Bank Berhad"
            }}
          </div>
          <hr class="resolution-separator" />
          <div class="resolution-item">
            <div class="number"></div>
            <div class="content">
              <div>
                <b>
                  <u>AUTHORISED PERSONNEL FOR GENERAL OPERATIVE DUTY</u>
                </b>
              </div>

              <br />

              <table class="signatory-details public-bank-signatories">
                <thead>
                  <tr>
                    <th class="authorised-representative">Name</th>
                    <th class="authorised-identification">NRIC No.</th>
                    <th class="authorised-designation">Designation</th>
                    <th class="authorised-signature">Specimen Signature</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    class="person-row"
                    v-if="controller.isInPreviewMode.value || !controller.application.value"
                  >
                    <td class="authorised-representative">
                      <span class="placeholder">Authorised Name</span>
                    </td>
                    <td>
                      <span class="placeholder">Identification</span>
                    </td>
                    <td>
                      <span class="placeholder">Designation</span>
                    </td>
                    <td>
                      <span class="placeholder">Sign after you received the document</span>
                    </td>
                  </tr>
                  <tr
                    class="person-row"
                    v-if="controller.isInPreviewMode.value || !controller.application.value"
                  >
                    <td class="authorised-representative">
                      <span class="placeholder">Authorised Name</span>
                    </td>
                    <td>
                      <span class="placeholder">Identification</span>
                    </td>
                    <td>
                      <span class="placeholder">Designation</span>
                    </td>
                    <td>
                      <span class="placeholder">Sign after you received the document</span>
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
                            v-if="!controller.isInPreviewMode.value"
                            type="text"
                            class="form-control name-input"
                            v-model="signatory.name"
                            :list="`pb-operative-${index}`"
                            placeholder="NAME"
                            :disabled="controller.isInPreviewMode.value"
                            @change="controller.onSignatoryNameChange(signatory)"
                          />
                          <span v-else>{{ signatory.name }}</span>
                          <datalist :id="`pb-operative-${index}`">
                            <option
                              v-for="(name, i) in controller.directorDataList(signatory.name ?? '')"
                              :key="i"
                            >
                              {{ name }}
                            </option>
                          </datalist>
                        </div>
                      </td>
                      <td>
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
                      <td>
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
                      <td>
                        <span
                          class="placeholder"
                          v-if="signatory.name && !controller.isInPreviewMode.value"
                        >
                          Sign after you received the document
                        </span>
                      </td>
                    </tr>
                  </template>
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
            </div>
          </div>

          <div class="resolution-item">
            <div class="number">B.</div>
            <div class="content">
              <div>
                <b><u>ACCESS TO PUBLIC BANK BERHAD PB enterprise and e-banking services</u></b>
              </div>
              <br />
              <div>
                <b>RESOLVED THAT</b>
                approval be and hereby given for the company to apply for the Public Bank’s PB enterprise and e-banking
                at any Public Bank Branch which shall be operated by specific users who shall have access to the
                company’s account(s) (presently and to be opened), linked to the Service.
              </div>
              <br />
              <div class="resolution-item">
                <div class="number">1.</div>
                <div class="content">
                  <div>
                    Appoints and authorizes the following approver(s) on behalf of the company to conduct the following
                    types of PbeBank.com functions:-
                  </div>

                  <br />

                  <div class="resolution-item">
                    <div class="number">a)</div>
                    <div class="content">All available functions in PB enterprise</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            class="resolution-item"
            v-if="!controller.isOnlineSignatoriesOnThirdPage()"
          >
            <div class="number"></div>
            <div class="content">
              <div>
                <b><u>APPROVER(S) FOR PB enterprise and e-banking services</u></b>
              </div>
              <br />
              <table class="signatory-details public-bank-signatories">
                <thead>
                  <tr>
                    <th class="authorised-representative">Name</th>
                    <th class="authorised-identification">NRIC No.</th>
                    <th class="authorised-designation">Designation</th>
                    <th class="authorised-signature">Specimen Signature</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="i in 2"
                    class="person-row"
                    v-if="controller.isInPreviewMode.value || !controller.application.value"
                  >
                    <td class="authorised-representative">
                      <span class="placeholder">Authorised Name</span>
                    </td>
                    <td>
                      <span class="placeholder">Identification</span>
                    </td>
                    <td>
                      <span class="placeholder">Designation</span>
                    </td>
                    <td>
                      <span class="placeholder">Sign after you received the document</span>
                    </td>
                  </tr>
                  <template v-if="!controller.isInPreviewMode.value && controller.application.value">
                    <tr
                      v-for="(onlinePerson, j) in controller.onlineAccessPersons.value"
                      :key="j"
                      class="person-row"
                    >
                      <td class="authorised-representative">
                        <div
                          class="action-link remove"
                          v-if="!controller.isInPreviewMode.value"
                          v-keyboard-click
                          @click="controller.onRemoveOnlinePerson(j)"
                        >
                          <i class="fa-regular fa-trash-alt"></i>
                        </div>
                        <div class="form-group">
                          <input
                            v-if="!controller.isInPreviewMode.value"
                            type="text"
                            class="form-control name-input"
                            v-model="onlinePerson.name"
                            :list="`pb-approvers-${j}`"
                            placeholder="NAME"
                            :disabled="controller.isInPreviewMode.value"
                            @change="controller.onOnlinePersonNameChange(onlinePerson)"
                          />
                          <span v-else>{{ onlinePerson.name }}</span>
                          <datalist :id="`pb-approvers-${j}`">
                            <option
                              v-for="(name, i) in controller.directorDataList(onlinePerson.name, true)"
                              :key="i"
                            >
                              {{ name }}
                            </option>
                          </datalist>
                        </div>
                      </td>
                      <td>
                        <div class="form-group">
                          <input
                            v-if="!controller.isInPreviewMode.value"
                            type="text"
                            class="form-control"
                            v-model="onlinePerson.identification"
                            placeholder="NRIC / PASSPORT NO."
                            :disabled="controller.isInPreviewMode.value"
                            :readonly="controller.isReadOnlyField(onlinePerson)"
                            @change="controller.onOnlineBankingChanged()"
                          />
                          <span v-else>{{ onlinePerson.identification }}</span>
                        </div>
                      </td>
                      <td>
                        <div class="form-group">
                          <input
                            v-if="!controller.isInPreviewMode.value"
                            type="text"
                            class="form-control designation-input"
                            v-model="onlinePerson.designation"
                            placeholder="DESIGNATION"
                            :disabled="controller.isInPreviewMode.value"
                            :readonly="controller.isReadOnlyField(onlinePerson)"
                            @change="controller.onOnlineBankingChanged()"
                          />
                          <span v-else>{{ onlinePerson.designation }}</span>
                        </div>
                      </td>
                      <td>
                        <span
                          class="placeholder"
                          v-if="onlinePerson.name && !controller.isInPreviewMode.value"
                        >
                          Sign after you received the document
                        </span>
                      </td>
                    </tr>
                  </template>
                  <tr v-if="!controller.isInPreviewMode.value">
                    <td
                      colspan="4"
                      class="add-more-signatory"
                    >
                      <span
                        class="action-link add-more"
                        v-keyboard-click
                        @click="controller.onAddSignatory(true)"
                      >
                        Add Another Authorised Person
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>

              <div class="resolution-item">
                <div class="number">2.</div>
                <div class="content">
                  <div>
                    THAT the method of operation adopted by the said aforementioned Approver is authorized as follows:-
                  </div>
                  <br />

                  <div>
                    <b><u>PB enterprise and e-banking services :</u></b>
                    <div>All of the list to approve using SecureSign Token.</div>
                  </div>
                  <br />

                  <div>
                    <b><u>Others Functions In PB enterprise and e-banking services :</u></b>
                    <div>All of the list to approve other financial transaction or payment using SecureSign Token</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </Paper>

      <Paper
        :paper-orientation="PaperOrientation.Portrait"
        :show-page-number="true"
        :page-number="3"
        :total-pages="controller.totalPages()"
        :additional-css-class="controller.additionalCssClass"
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
            {{ controller.reResolutionTitle }}
          </div>
          <hr class="resolution-separator" />
          <div
            class="resolution-item"
            v-if="controller.isOnlineSignatoriesOnThirdPage()"
          >
            <div class="number"></div>
            <div class="content">
              <div>
                <b><u>APPROVER(S) FOR PB enterprise and e-banking services</u></b>
              </div>
              <br />
              <table class="signatory-details public-bank-signatories">
                <thead>
                  <tr>
                    <th class="authorised-representative">Name</th>
                    <th class="authorised-identification">NRIC No.</th>
                    <th class="authorised-designation">Designation</th>
                    <th class="authorised-signature">Specimen Signature</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="i in 2"
                    class="person-row"
                    v-if="controller.isInPreviewMode.value || !controller.application.value"
                  >
                    <td class="authorised-representative">
                      <span class="placeholder">Authorised Name</span>
                    </td>
                    <td>
                      <span class="placeholder">Identification</span>
                    </td>
                    <td>
                      <span class="placeholder">Designation</span>
                    </td>
                    <td>
                      <span class="placeholder">Sign after you received the document</span>
                    </td>
                  </tr>
                  <template v-if="!controller.isInPreviewMode.value && controller.application.value">
                    <tr
                      v-for="(onlinePerson, j) in controller.onlineAccessPersons.value"
                      :key="j"
                      class="person-row"
                    >
                      <td class="authorised-representative">
                        <div
                          class="action-link remove"
                          v-if="!controller.isInPreviewMode.value"
                          v-keyboard-click
                          @click="controller.onRemoveOnlinePerson(j)"
                        >
                          <i class="fa-regular fa-trash-alt"></i>
                        </div>
                        <div class="form-group">
                          <input
                            v-if="!controller.isInPreviewMode.value"
                            type="text"
                            class="form-control name-input"
                            v-model="onlinePerson.name"
                            :list="`pb-approvers-${j}`"
                            placeholder="NAME"
                            :disabled="controller.isInPreviewMode.value"
                            @change="controller.onOnlinePersonNameChange(onlinePerson)"
                          />
                          <span v-else>{{ onlinePerson.name }}</span>
                          <datalist :id="`pb-approvers-${j}`">
                            <option
                              v-for="(name, i) in controller.directorDataList(onlinePerson.name, true)"
                              :key="i"
                            >
                              {{ name }}
                            </option>
                          </datalist>
                        </div>
                      </td>
                      <td>
                        <div class="form-group">
                          <input
                            v-if="!controller.isInPreviewMode.value"
                            type="text"
                            class="form-control"
                            v-model="onlinePerson.identification"
                            placeholder="NRIC / PASSPORT NO."
                            :disabled="controller.isInPreviewMode.value"
                            :readonly="controller.isReadOnlyField(onlinePerson)"
                            @change="controller.onOnlineBankingChanged()"
                          />
                          <span v-else>{{ onlinePerson.identification }}</span>
                        </div>
                      </td>
                      <td>
                        <div class="form-group">
                          <input
                            v-if="!controller.isInPreviewMode.value"
                            type="text"
                            class="form-control designation-input"
                            v-model="onlinePerson.designation"
                            placeholder="DESIGNATION"
                            :disabled="controller.isInPreviewMode.value"
                            :readonly="controller.isReadOnlyField(onlinePerson)"
                            @change="controller.onOnlineBankingChanged()"
                          />
                          <span v-else>{{ onlinePerson.designation }}</span>
                        </div>
                      </td>
                      <td>
                        <span
                          class="placeholder"
                          v-if="onlinePerson.name && !controller.isInPreviewMode.value"
                        >
                          Sign after you received the document
                        </span>
                      </td>
                    </tr>
                  </template>
                  <tr v-if="!controller.isInPreviewMode.value">
                    <td
                      colspan="4"
                      class="add-more-signatory"
                    >
                      <span
                        class="action-link add-more"
                        v-keyboard-click
                        @click="controller.onAddSignatory(true)"
                      >
                        Add Another Authorised Person
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>

              <div class="resolution-item">
                <div class="number">2.</div>
                <div class="content">
                  <div>
                    THAT the method of operation adopted by the said aforementioned Approver is authorized as follows:-
                  </div>
                  <br />

                  <div>
                    <b><u>PB enterprise and e-banking services :</u></b>
                    <div>All of the list to approve using SecureSign Token.</div>
                  </div>
                  <br />

                  <div>
                    <b><u>Others Functions In PB enterprise and e-banking services :</u></b>
                    <div>All of the list to approve other financial transaction or payment using SecureSign Token</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p>
            <b>THAT</b>
            this Resolution shall be in force in conjunction and concurrent with the resolution(s) passed by the Board
            of Director or any other amending Resolutions thereto passed by the Board of Directors from time to time.
            The company undertakes to notify the Bank of any changes on the mandate given to operate the above facility
            in future.
          </p>
          <p>
            <b>THAT</b>
            this Resolution be communicated to the Bank and shall remain in force until an amending resolution be passed
            by the Board of Directors and certified true copy thereof communicated to the Bank and received by the Bank
            and the Company shall indemnify save harmless the Bank from any loss suffered or liability incurred by it
            continuing to act in pursuance of this Resolution.
          </p>
          <div
            class="signature-section"
            v-if="4 >= controller.signatureStartOnPage.value"
          >
            <div class="signature-title">
              {{ controller.signatureTitle() }}
            </div>
            <div
              class="signature-item"
              v-for="(signatureItem, i) in controller.getSignatureOnCurrentPage(4)"
              :key="4"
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
            v-if="controller.totalPages() === 4"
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
            {{ controller.reResolutionTitle }}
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
  import { DcrOnlineBankAccountOpeningPublicBankController } from "~/scripts/components/resolutions/DcrOnlineBankAccountOpeningPublicBankController"

  const props = defineProps<IPropsResolutionDocument<CompanyBankAccountOpening>>()

  const emit = defineEmits(["startLoading", "doneLoading", "signed", "updated"])

  const resolutionContent = ref(null)

  const controller = new DcrOnlineBankAccountOpeningPublicBankController(props, emit)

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
  @use "~/assets/scss/components/Resolutions/DcrOnlineBankAccountOpeningPublicBank" as *;
</style>
