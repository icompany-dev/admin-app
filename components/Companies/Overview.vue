<template>
  <div id="companies-overview">
    <div class="company-overview-section">
      <div class="overview-title">{{ controller.businessDetailsLabel }}</div>
      <table class="overview-table">
        <tbody>
          <tr>
            <td>{{ controller.incorporatedAtLabel }}</td>
            <td>:</td>
            <td>
              {{ controller.incorporatedAtDate }}

              <Transition name="fade">
                <span
                  v-if="controller.hasAnnualReturnDue"
                  class="annual-return-bell"
                  :title="controller.annualReturnDues"
                >
                  <i class="fa-solid fa-bell" />
                </span>
              </Transition>

              <div
                v-if="controller.hasAnnualReturnDue"
                class="annual-returs-due"
              >
                {{ controller.annualReturnDues }}
              </div>
            </td>
          </tr>

          <tr>
            <td>
              <div class="editable-column">
                {{ controller.businessDescriptionLabel }}
                <Transition name="fade">
                  <div
                    v-if="!controller.isEditingDescription.value"
                    class="action-icons"
                  >
                    <i
                      v-if="controller.isEditingDescription.value && !controller.isUpdatingDescription.value"
                      class="fa-regular fa-xmark clickable cancel"
                      @click="controller.onCancelEditBusinessDescriptionClicked()"
                    />
                    <i
                      v-if="controller.isEditingDescription.value && !controller.isUpdatingDescription.value"
                      class="fa-regular fa-save clickable save"
                      @click="controller.onSaveBusinessDescriptionClicked()"
                    />
                    <i
                      v-if="!controller.isUpdatingDescription.value"
                      class="fa-regular fa-edit clickable edit"
                      @click="controller.onEditBusinessDescriptionClicked()"
                    />
                    <i
                      v-if="controller.isUpdatingDescription.value"
                      class="fa-regular fa-spin fa-spinner edit"
                    />
                  </div>
                </Transition>
              </div>
            </td>
            <td>:</td>
            <td>
              <template v-if="!controller.isEditingDescription.value">
                {{ controller.businessDescription || "-" }}
                <CopyValue
                  v-if="controller.businessDescription"
                  :value="controller.businessDescription"
                />
              </template>
              <template v-if="controller.isEditingDescription.value">
                <div class="edit-business-description">
                  <textarea
                    class="form-control"
                    v-model="controller.newBusinessDescription.value"
                  />
                  <div class="action-icons is-editing">
                    <i
                      v-if="controller.isEditingDescription.value && !controller.isUpdatingDescription.value"
                      class="fa-regular fa-xmark clickable cancel"
                      @click="controller.onCancelEditBusinessDescriptionClicked()"
                    />
                    <i
                      v-if="controller.isEditingDescription.value && !controller.isUpdatingDescription.value"
                      class="fa-regular fa-save clickable save"
                      @click="controller.onSaveBusinessDescriptionClicked()"
                    />
                    <i
                      v-if="controller.isUpdatingDescription.value"
                      class="fa-regular fa-spin fa-spinner edit"
                    />
                  </div>
                </div>
              </template>
            </td>
          </tr>
          <tr>
            <td>{{ controller.msicCodesLabel }}</td>
            <td>:</td>
            <td>
              <span v-if="controller.msicCodeAssigns.length === 0">-</span>

              <div
                v-for="(msicCodeAssign, i) in controller.msicCodeAssigns"
                :key="i"
              >
                <span class="fa-solid fa-dot" />
                {{ msicCodeAssign.msicCode.code }} - {{ msicCodeAssign.msicCode.descriptionEn }}
                <CopyValue :value="msicCodeAssign.msicCode.code" />
                <span
                  class="clickable cancel"
                  @click="controller.onRemoveMsicCode(msicCodeAssign)"
                >
                  <i class="fa-regular fa-trash-alt" />
                </span>
              </div>
              <template v-if="controller.isAssignNewMsicCode.value">
                <div class="msic-code-assign-new">
                  <AssignMsicCode
                    :target="'company'"
                    :target-id="controller.companyId.value"
                    @selected="controller.onSelectedNewMsicCode($event)"
                  />
                  <div class="action-icons is-editing">
                    <i
                      v-if="controller.isAssignNewMsicCode.value && !controller.isUpdatingMsicCode.value"
                      class="fa-regular fa-xmark clickable cancel"
                      @click="controller.onCancelAddMsicCodeClicked()"
                    />
                    <i
                      v-if="controller.isAssignNewMsicCode.value && !controller.isUpdatingMsicCode.value"
                      class="fa-regular fa-save clickable save"
                      @click="controller.assignMsicCode()"
                    />
                    <i
                      v-if="controller.isUpdatingMsicCode.value"
                      class="fa-regular fa-spin fa-spinner edit"
                    />
                  </div>
                </div>
              </template>
              <div class="action-button-container">
                <button
                  v-if="!controller.isAssignNewMsicCode.value"
                  class="btn btn-primary btn-pill"
                  @click="controller.onAddMsicCodeClicked()"
                >
                  Add MSIC Code
                </button>
              </div>
            </td>
          </tr>
          <tr>
            <td>
              <div class="editable-column">
                {{ controller.businessAddressLabel }}
                <Transition name="fade">
                  <div
                    v-if="!controller.isEditingAddress.value"
                    class="action-icons"
                  >
                    <i
                      v-if="controller.isEditingAddress.value && !controller.isUpdatingAddress.value"
                      class="fa-regular fa-xmark clickable cancel"
                      @click="controller.onCancelEditBusinessAddressClicked()"
                    />
                    <i
                      v-if="controller.isEditingAddress.value && !controller.isUpdatingAddress.value"
                      class="fa-regular fa-save clickable save"
                      @click="controller.onSaveBusinessAddressClicked()"
                    />
                    <i
                      v-if="!controller.isEditingAddress.value"
                      class="fa-regular fa-edit clickable edit"
                      @click="controller.onEditBusinessAddressClicked()"
                    />
                    <i
                      v-if="controller.isUpdatingAddress.value"
                      class="fa-regular fa-spin fa-spinner edit"
                    />
                  </div>
                </Transition>
              </div>
            </td>
            <td>:</td>
            <td>
              <Transition name="fade">
                <div
                  v-if="controller.isEditingAddress.value"
                  class="action-icons is-editing"
                >
                  <i
                    v-if="controller.isEditingAddress.value && !controller.isUpdatingAddress.value"
                    class="fa-regular fa-xmark clickable cancel"
                    @click="controller.onCancelEditBusinessAddressClicked()"
                  />
                  <i
                    v-if="controller.isEditingAddress.value && !controller.isUpdatingAddress.value"
                    class="fa-regular fa-save clickable save"
                    @click="controller.onSaveBusinessAddressClicked()"
                  />
                  <i
                    v-if="!controller.isEditingAddress.value"
                    class="fa-regular fa-edit clickable edit"
                    @click="controller.onEditBusinessAddressClicked()"
                  />
                  <i
                    v-if="controller.isUpdatingAddress.value"
                    class="fa-regular fa-spin fa-spinner edit"
                  />
                </div>
              </Transition>
              <AddressInput
                ref="businessAddressRef"
                v-if="controller.isEditingAddress.value"
                :location="controller.addressLocation.value"
                :is-disabled="!controller.isEditingAddress.value"
                @updateAddressLine1="controller.onUpdateAddressLine1($event)"
                @updateAddressLine2="controller.onUpdateAddressLine2($event)"
                @updateAddressLine3="controller.onUpdateAddressLine3($event)"
                @updateState="controller.onUpdateState($event)"
                @updateCity="controller.onUpdateCity($event)"
                @updatePostcode="controller.onUpdatePostcode($event)"
                @updateCountry="controller.onUpdateCountry($event)"
              />
              <span
                v-if="!controller.isEditingAddress.value"
                class="address-span"
                v-html="controller.businessAddress"
              />
            </td>
          </tr>
          <tr>
            <td>
              <div class="editable-column">
                {{ controller.registeredAddressLabel }}
                <Transition name="fade">
                  <div
                    v-if="!controller.isEditingRegisteredAddress.value"
                    class="action-icons"
                  >
                    <i
                      v-if="
                        controller.isEditingRegisteredAddress.value && !controller.isUpdatingRegisteredAddress.value
                      "
                      class="fa-regular fa-xmark clickable cancel"
                      @click="controller.onCancelEditRegisteredAddressClicked()"
                    />
                    <i
                      v-if="
                        controller.isEditingRegisteredAddress.value && !controller.isUpdatingRegisteredAddress.value
                      "
                      class="fa-regular fa-save clickable save"
                      @click="controller.onSaveRegisteredAddressClicked()"
                    />
                    <i
                      v-if="!controller.isEditingRegisteredAddress.value"
                      class="fa-regular fa-edit clickable edit"
                      @click="controller.onEditRegisteredAddressClicked()"
                    />
                    <i
                      v-if="controller.isUpdatingRegisteredAddress.value"
                      class="fa-regular fa-spin fa-spinner edit"
                    />
                  </div>
                </Transition>
              </div>
            </td>
            <td>:</td>
            <td>
              <Transition name="fade">
                <div
                  v-if="controller.isEditingRegisteredAddress.value"
                  class="action-icons"
                >
                  <i
                    v-if="controller.isEditingRegisteredAddress.value && !controller.isUpdatingRegisteredAddress.value"
                    class="fa-regular fa-xmark clickable cancel"
                    @click="controller.onCancelEditRegisteredAddressClicked()"
                  />
                  <i
                    v-if="controller.isEditingRegisteredAddress.value && !controller.isUpdatingRegisteredAddress.value"
                    class="fa-regular fa-save clickable save"
                    @click="controller.onSaveRegisteredAddressClicked()"
                  />
                  <i
                    v-if="!controller.isEditingRegisteredAddress.value"
                    class="fa-regular fa-edit clickable edit"
                    @click="controller.onEditRegisteredAddressClicked()"
                  />
                  <i
                    v-if="controller.isUpdatingRegisteredAddress.value"
                    class="fa-regular fa-spin fa-spinner edit"
                  />
                </div>
              </Transition>
              <AddressInput
                ref="registeredAddressRef"
                v-if="controller.isEditingRegisteredAddress.value"
                :location="controller.registeredAddressLocation.value"
                :is-disabled="!controller.isEditingRegisteredAddress.value"
              />
              <span
                v-if="!controller.isEditingRegisteredAddress.value"
                class="address-span"
                v-html="controller.registeredAddress"
              />
            </td>
          </tr>
          <tr>
            <td>{{ controller.businessBranchesLabel }}</td>
            <td>:</td>
            <td>
              <span v-if="controller.branchAddresses.length <= 0">{{ controller.noneText }}</span>
              <ol>
                <li v-for="(branch, i) in controller.companyBranches">
                  <Branch
                    :company-id="controller.companyId.value"
                    :company-branch="branch"
                    @removed="controller.onBranchRemoved(branch.id)"
                  />
                </li>
                <Transition name="fade">
                  <li v-if="controller.isAddingNewBranch.value">
                    <Branch
                      :company-id="controller.companyId.value"
                      :company-branch="new CompanyBranch()"
                      @branchAdded="controller.onNewBranchAdded($event)"
                      @cancel="controller.onCancelAddBranch()"
                    />
                  </li>
                </Transition>
              </ol>
              <div class="action-button-container">
                <button
                  v-if="controller.canAddNewBranch"
                  class="btn btn-primary btn-pill"
                  @click="controller.onAddBranch()"
                >
                  Add Branch
                </button>
              </div>
            </td>
          </tr>
          <tr>
            <td>{{ controller.bankDetailLabel }}</td>
            <td>:</td>
            <td>
              <span v-if="controller.bankDetails.length <= 0 && !controller.isAddingNewBank.value">
                {{ controller.noneText }}
              </span>
              <ol
                class="bank-details"
                v-if="controller.bankDetails.length > 0 || controller.isAddingNewBank.value"
              >
                <li
                  v-for="(companyBank, i) in controller.bankDetails"
                  :key="i"
                >
                  <Bank
                    :company-id="controller.companyId.value"
                    :company-bank="companyBank"
                    @removed="controller.onRemoved($event)"
                  />
                </li>
                <Transition name="fade">
                  <li v-if="controller.isAddingNewBank.value">
                    <Bank
                      :company-id="controller.companyId.value"
                      :company-bank="new CompanyBank()"
                      @added="controller.onNewBankAdded($event)"
                      @cancel="controller.onCancelAddBank()"
                    />
                  </li>
                </Transition>
              </ol>
              <div class="action-button-container">
                <button
                  v-if="controller.canAddNewBank"
                  class="btn btn-primary btn-pill"
                  @click="controller.onAddBank()"
                >
                  Add Bank Account
                </button>
              </div>
            </td>
          </tr>
          <tr>
            <td>
              {{ controller.incomeTaxLabel }}
            </td>
            <td>:</td>
            <td>
              <template v-if="!controller.isEditTaxNumber.value">
                <CopyValue :value="controller.incomeTaxNumber" />
                {{ controller.incomeTaxNumber }}
                <span
                  class="action-link"
                  @click="controller.onEditTaxClicked()"
                >
                  <i class="fa-regular fa-edit"></i>
                </span>
              </template>
              <template v-if="controller.isEditTaxNumber.value">
                C
                <input
                  type="text"
                  class="form-control"
                  v-model="controller.newIncomeTaxNumber.value"
                />
                <span
                  class="action-link"
                  @click="controller.onSaveTaxNumberClicked()"
                >
                  <i
                    class="fa-regular"
                    :class="controller.isUpdatingTaxNumber.value ? 'fa-spin fa-spinner' : 'fa-save'"
                  ></i>
                </span>
                <span
                  v-if="!controller.isUpdatingTaxNumber.value"
                  class="action-link remove"
                  @click="controller.onCancelEditTaxClicked()"
                >
                  <i class="fa-solid fa-xmark"></i>
                </span>
              </template>
            </td>
          </tr>
          <tr>
            <td>
              {{ controller.employerTaxLabel }}
            </td>
            <td>:</td>
            <td>
              <template v-if="!controller.isEditTaxNumber.value">
                <CopyValue :value="controller.employerTaxNumber" />
                {{ controller.employerTaxNumber }}

                <span
                  class="action-link"
                  @click="controller.onEditTaxClicked()"
                >
                  <i class="fa-regular fa-edit"></i>
                </span>
              </template>
              <template v-if="controller.isEditTaxNumber.value">
                E
                <input
                  type="text"
                  class="form-control"
                  v-model="controller.newEmployerTaxNumber.value"
                />
                <span
                  class="action-link"
                  @click="controller.onSaveTaxNumberClicked()"
                >
                  <i
                    class="fa-regular"
                    :class="controller.isUpdatingTaxNumber.value ? 'fa-spin fa-spinner' : 'fa-save'"
                  ></i>
                </span>
                <span
                  v-if="!controller.isUpdatingTaxNumber.value"
                  class="action-link remove"
                  @click="controller.onCancelEditTaxClicked()"
                >
                  <i class="fa-solid fa-xmark"></i>
                </span>
              </template>
            </td>
          </tr>
          <tr>
            <td>Auditor</td>
            <td>:</td>
            <td>
              <ol>
                <li
                  v-for="(auditor, i) in controller.auditors.value"
                  :key="i"
                >
                  <div class="auditor-details">
                    <div class="human-details">
                      <div class="name">{{ auditor.auditorCompanyName }}</div>
                      <div class="human-detail">
                        <i class="fa-regular fa-envelope"></i>
                        <span class="email">{{ auditor.auditorEmail }}</span>
                      </div>
                      <div class="human-detail">
                        <i class="fa-brands fa-whatsapp" />
                        <span class="phone">{{ auditor.auditorPhone }}</span>
                      </div>
                    </div>
                    <div class="action-icons">
                      <i
                        class="fa-regular fa-edit clickable edit"
                        @click="controller.onEditCompanyAuditor(auditor)"
                      />
                      <i
                        class="fa-regular fa-trash-alt clickable cancel"
                        @click="controller.onRemoveCompanyAuditor(auditor)"
                      />
                    </div>
                  </div>
                </li>
              </ol>
              <button
                class="btn btn-pill btn-primary"
                @click="controller.onAddCompanyAuditorClicked()"
              >
                {{ controller.addAuditorLabel }}
              </button>
            </td>
          </tr>
          <tr>
            <td>
              {{ controller.financialYearEndLabel }}
            </td>
            <td>:</td>
            <td>
              <FinancialYearEndSetup v-bind="controller.financialYearEndSetupProps" />
            </td>
            <!-- <td>
              <b>First FYE:</b>
              <br />
              {{ controller.firstFYE }}
              <template v-if="controller.isShowProposedFYE">
                <br />
                <br />
                <b>Proposed First FYE:</b>
                <br />
                <template v-if="!controller.isPastEditFYE.value">
                  {{ controller.previousFYE }}
                  <span
                    class="action-link"
                    @click="controller.onEditPastFyeClicked()"
                  >
                    <i class="fa-regular fa-edit"></i>
                  </span>
                </template>
                <template v-if="controller.isPastEditFYE.value">
                  <input
                    type="date"
                    class="form-control"
                    v-model="controller.fyeStartDate.value"
                  />
                  <i class="fa-solid fa-minus" />
                  <input
                    type="date"
                    class="form-control"
                    v-model="controller.fyeEndDate.value"
                  />
                  <span
                    class="action-link"
                    @click="controller.onSaveFYEDatesClicked()"
                  >
                    <i
                      class="fa-regular"
                      :class="controller.isEditingFYE.value ? 'fa-spin fa-spinner' : 'fa-save'"
                    ></i>
                  </span>
                  <span
                    v-if="!controller.isEditingFYE.value"
                    class="action-link remove"
                    @click="controller.onCancelEditFyeClicked()"
                  >
                    <i class="fa-solid fa-xmark"></i>
                  </span>
                </template>
              </template>

              <template v-if="controller.isShowCurrentFYE">
                <br />
                <br />
                <b>Current FYE:</b>
                <br />
                <template v-if="!controller.isEditFYE.value">
                  {{ controller.currentFYE }}
                  <span
                    class="action-link"
                    @click="controller.onEditFyeClicked()"
                  >
                    <i class="fa-regular fa-edit"></i>
                  </span>
                </template>
                <template v-if="controller.isEditFYE.value">
                  <input
                    type="date"
                    class="form-control"
                    v-model="controller.fyeStartDate.value"
                  />
                  <i class="fa-solid fa-minus" />
                  <input
                    type="date"
                    class="form-control"
                    v-model="controller.fyeEndDate.value"
                  />
                  <span
                    class="action-link"
                    @click="controller.onSaveFYEDatesClicked()"
                  >
                    <i
                      class="fa-regular"
                      :class="controller.isEditingFYE.value ? 'fa-spin fa-spinner' : 'fa-save'"
                    ></i>
                  </span>
                  <span
                    v-if="!controller.isEditingFYE.value"
                    class="action-link remove"
                    @click="controller.onCancelEditFyeClicked()"
                  >
                    <i class="fa-solid fa-xmark"></i>
                  </span>
                </template>
              </template>
              <br />
              <br />
              <span
                class="btn btn-pill btn-primary"
                @click="controller.onSendReminderClicked()"
              >
                <i class="fa-regular fa-envelope" />
                Send Reminder
              </span>
              <br />
              <br />
            </td> -->
          </tr>
          <tr>
            <td>Common Seal</td>
            <td>:</td>
            <td>
              <div class="form-check">
                <input
                  type="checkbox"
                  class="form-check"
                  v-model="controller.hasCommonSeal.value"
                  @change="controller.onHasCommonSealChanged()"
                />
                <span>
                  This Sdn Bhd {{ controller.hasCommonSeal.value ? "has adopted" : "has not adopted" }} any common seal.
                </span>
              </div>
            </td>
          </tr>
          <tr>
            <td>{{ controller.tagsLabel }}</td>
            <td>:</td>
            <td>
              <Tags
                v-if="controller.company.value.id"
                v-bind="controller.tagsProps"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="company-overview-section">
      <div class="overview-title">
        {{ controller.annualReturnLabel }}
        <span
          class="btn btn-submit invert"
          @click="controller.onSendReminderClicked()"
        >
          <i class="fa-regular fa-envelope" />
          Send Reminder
        </span>
      </div>

      <div class="annual-return-compliance">
        <div
          v-for="(group, groupIndex) in controller.annualReturnGroups"
          :key="groupIndex"
          class="compliance"
        >
          <div class="label">
            {{ group.label }}
          </div>

          <div v-if="group.records.length === 0">-</div>

          <ul v-else>
            <li
              v-for="record in group.records"
              :key="record.year"
            >
              {{ record.date }}

              <span
                v-if="controller.getAnnualReturnStatus(record) === 'overdue'"
                class="text-danger"
                title="Not Paid & Overdue"
              >
                <i class="fa-solid fa-circle-exclamation" />
              </span>

              <span
                v-if="controller.getAnnualReturnStatus(record) === 'pending'"
                class="text-warning"
                title="Pending Lodgement"
              >
                <i class="fa-solid fa-triangle-exclamation" />
              </span>

              <span
                v-if="controller.getAnnualReturnStatus(record) === 'lodged'"
                class="text-success"
                title="Lodged"
              >
                <i class="fa-solid fa-check" />
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div class="company-overview-section">
      <div class="company-overview-section-split">
        <div class="split-section-item">
          <div class="overview-title">{{ controller.directorsLabel }}</div>
          <ol>
            <li
              v-for="(director, i) in controller.directorsDetails"
              :key="i"
            >
              <UserDetail v-bind="controller.getPropsUserDetail(director)" />
              <button
                class="btn btn-danger"
                @click="controller.onResignAsDirectorClicked(director)"
              >
                {{ controller.resignLabel }}
              </button>
            </li>
          </ol>
        </div>
        <div class="split-section-item">
          <div class="overview-title">
            {{ controller.shareholdersLabel }}
          </div>
          <ol v-if="!controller.isShowShareDistribution.value">
            <li
              v-for="(shareholder, i) in controller.shareholdersDetails"
              :key="i"
            >
              <Shareholder v-bind="controller.getPropsShareholderDetails(shareholder)" />
            </li>
          </ol>
          <div class="action-buttons">
            <button
              class="btn btn-action"
              @click="controller.onAddNewShareholderClicked()"
            >
              {{ controller.addNewShareholderLabel }}
            </button>

            <button
              class="btn btn-submit"
              @click="controller.onGenerateBOAnnexureTxtClicked()"
            >
              Generate BO Annexure
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="company-overview-section">
      Order Chop
      <br />
      <br />
      <button
        class="btn btn-submit"
        :class="{ 'is-loading': controller.isOrderingChop.value }"
        :disabled="controller.isOrderingChop.value || !controller.latestPaymentOrderItemForChop"
        @click="controller.onOrderChopClicked()"
      >
        Order Chop
      </button>
    </div>
    <AddCompanyAuditor
      ref="addCompanyAuditorRef"
      v-bind="controller.addCompanyAuditorProps"
      @proceed="controller.fetchCompanyAuditors()"
    />
    <ConfirmToDelete
      ref="confirmToDeleteRef"
      :remove-item-name="controller.removeAuditorName"
      @proceed="controller.onProceedRemoveCompanyAuditor()"
    />
    <SendReminder
      ref="sendReminderRef"
      v-bind="controller.sendReminderProps"
    />
    <AddNewShareholder
      ref="addNewShareholderRef"
      v-bind="controller.addNewShareholderProps"
      @newShareholder="controller.onNewShareholderAdded($event)"
    />
    <ResignAsDirector
      ref="resignAsDirectorRef"
      v-bind="controller.resignAsDirectorProps"
      @sendEmail="emit('sendResignationEmail', $event)"
      @removed="controller.onProceedResignAsDirector()"
    />
  </div>
</template>

<script lang="ts" setup>
  import AddCompanyAuditor from "../Popups/AddCompanyAuditor.vue"
  import AddNewShareholder from "../Drawers/AddNewShareholder.vue"
  import AddressInput from "@/components/Forms/AddressInput.vue"
  import AssignMsicCode from "./AssignMsicCode.vue"
  import Bank from "./Bank.vue"
  import Branch from "./Branch.vue"
  import ConfirmToDelete from "../Popups/ConfirmToDelete.vue"
  import CopyValue from "../Buttons/CopyValue.vue"
  import FinancialYearEndSetup from "./FinancialYearEndSetup.vue"
  import ResignAsDirector from "../Drawers/ResignAsDirector.vue"
  import SendReminder from "../Drawers/SendReminder.vue"
  import Shareholder from "../Users/Shareholder.vue"
  import Tags from "../Tags/Tags.vue"
  import UserDetail from "../Users/UserDetail.vue"
  import { Pie } from "vue-chartjs"
  import { OverviewController } from "~/scripts/components/companies/OverviewController"
  import { CompanyBranch } from "~/scripts/models/CompanyBranch"
  import { CompanyBank } from "~/scripts/models/CompanyBank"

  const props = defineProps({
    companyId: {
      type: String,
      required: true,
    },
  })

  const emit = defineEmits(["sendResignationEmail"])

  const addCompanyAuditorRef = ref(null)
  const businessAddressRef = ref(null)
  const registeredAddressRef = ref(null)
  const confirmToDeleteRef = ref(null)
  const sendReminderRef = ref(null)
  const addNewShareholderRef = ref(null)
  const resignAsDirectorRef = ref(null)

  const controller = new OverviewController(props.companyId, emit)

  watch(
    () => props.companyId,
    (newVal) => {
      controller.setCompanyId(newVal)
    }
  )

  watch(
    addCompanyAuditorRef,
    (newVal) => {
      controller.setAddCompanyAuditorRef(newVal)
    },
    { immediate: true }
  )

  watch(
    businessAddressRef,
    (newVal) => {
      controller.setBusinessAddressRef(newVal)
    },
    { immediate: true }
  )

  watch(
    registeredAddressRef,
    (newVal) => {
      controller.setRegisteredAddressRef(newVal)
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
    sendReminderRef,
    (newVal) => {
      controller.setSendReminderRef(newVal)
    },
    { immediate: true }
  )

  watch(
    addNewShareholderRef,
    (newVal) => {
      controller.setAddNewShareholderRef(newVal)
    },
    { immediate: true }
  )

  watch(
    resignAsDirectorRef,
    (newVal) => {
      controller.setResignAsDirectorRef(newVal)
    },
    { immediate: true }
  )
</script>

<style lang="scss">
  @use "~/assets/scss/components/Companies/Overview" as *;
</style>
