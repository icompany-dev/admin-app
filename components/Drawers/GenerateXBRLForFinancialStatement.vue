<template>
  <div id="drawers-generate-xbrl-for-financial-statement">
    <Teleport to="body">
      <div
        class="drawer drawer-generate-xbrl-for-fs"
        :class="{ show: controller.isShowing.value }"
        @click.self="controller.hide()"
      >
        <Transition name="slide-left-leave-right">
          <div
            class="drawer-wrapper big"
            v-if="controller.isShowing.value"
          >
            <div class="drawer-title">{{ controller.drawerTitle }}</div>
            <div class="drawer-content">
              <div class="xbrl-generator">
                <!-- Standard Toggle (MPERS / MFRS) -->
                <!-- <div
                  class="xbrl-toolbar"
                  v-if="controller.isOcrRunning"
                >
                  <div class="xbrl-standard-toggle">
                    <button
                      type="button"
                      class="toggle-btn"
                      :class="{ active: controller.isUseMpers.value }"
                      :disabled="controller.isOcrRunning || controller.isGeneratingXBRL.value"
                      @click="controller.onUseMpersClicked(true)"
                    >
                      MPERS
                    </button>
                    <button
                      type="button"
                      class="toggle-btn"
                      :class="{ active: !controller.isUseMpers.value }"
                      :disabled="controller.isOcrRunning || controller.isGeneratingXBRL.value"
                      @click="controller.onUseMpersClicked(false)"
                    >
                      MFRS
                    </button>
                  </div>

                  <button
                    v-if="!controller.isOcrRunning && controller.ocrError.value"
                    type="button"
                    class="btn btn-primary"
                    @click="controller.runOcr()"
                  >
                    {{ controller.retryOcrLabel }}
                  </button>
                </div> -->

                <!-- OCR Error Banner -->
                <div
                  v-if="controller.ocrError.value"
                  class="alert alert-error"
                >
                  {{ controller.ocrError.value }}
                </div>

                <!-- Reactive Cross-Validation Banner -->
                <div
                  v-if="controller.mappedData.value && controller.validationIssues.length > 0"
                  class="alert"
                  :class="controller.hasBlockingErrors ? 'alert-error' : 'alert-warning'"
                >
                  <strong>
                    {{
                      controller.hasBlockingErrors
                        ? controller.validationErrorTitle
                        : "Please review the following warnings:"
                    }}
                  </strong>
                  <ul class="validation-issue-list">
                    <li
                      v-for="issue in controller.validationIssues"
                      :key="issue.id"
                      :class="`issue-${issue.severity}`"
                      @click="controller.jumpToIssue(issue)"
                    >
                      <span class="issue-dot"></span>
                      <span class="issue-text">{{ issue.message }}</span>
                      <span class="issue-jump">Go to tab →</span>
                    </li>
                  </ul>
                </div>

                <!-- State 1: OCR Running -->
                <div
                  v-if="controller.isOcrRunning"
                  class="state-box"
                >
                  <LoaderPrepare
                    :label="controller.ocrLoadingTitle"
                    :sublabel="controller.ocrLoadingHint"
                  />
                </div>

                <!-- State 2: Empty / Waiting for file -->
                <div
                  v-else-if="!controller.mappedData.value"
                  class="state-box"
                >
                  <p class="state-hint">{{ controller.emptyDataHint }}</p>
                </div>

                <!-- State 3: Confirmation Form -->
                <div
                  v-else
                  class="xbrl-layout"
                >
                  <!-- Left Sidebar Navigation -->
                  <aside class="xbrl-sidebar">
                    <div
                      v-for="group in controller.navGroups"
                      :key="group.id"
                      class="nav-group"
                    >
                      <div class="nav-group-title">{{ group.title }}</div>
                      <button
                        v-for="item in group.items"
                        :key="item.id"
                        type="button"
                        class="nav-item"
                        :class="{
                          active: controller.activeTab.value === item.id,
                          'has-error': controller.getTabErrorCount(item.id) > 0,
                        }"
                        @click="controller.setActiveTab(item.id)"
                      >
                        <span class="nav-item-label">{{ item.label }}</span>

                        <!-- Red Error Count -->
                        <span
                          v-if="controller.getTabErrorCount(item.id) > 0"
                          class="tab-badge tab-badge-error"
                          :title="`${controller.getTabErrorCount(item.id)} error(s) require attention`"
                        >
                          {{ controller.getTabErrorCount(item.id) }}
                        </span>

                        <!-- Amber Warning Badge -->
                        <span
                          v-else-if="controller.getTabWarningCount(item.id) > 0"
                          class="tab-badge tab-badge-warning"
                          :title="`${controller.getTabWarningCount(item.id)} warning(s)`"
                        >
                          !
                        </span>
                      </button>
                    </div>
                  </aside>

                  <!-- Right Main Content -->
                  <main class="xbrl-main">
                    <!-- TAB 1: Filing Information -->
                    <div
                      v-show="controller.activeTab.value === 'filing_info'"
                      class="xbrl-panel"
                    >
                      <h2 class="panel-heading">{{ controller.filingInfoLabels.sectionTitle }}</h2>

                      <!-- Important Year-End Notice Banner -->
                      <div class="notice-banner">
                        <div class="notice-left">
                          <span class="notice-badge">{{ controller.filingInfoLabels.warningBadge }}</span>
                          <span class="notice-text">{{ controller.filingInfoLabels.warningText }}</span>
                        </div>
                        <button
                          type="button"
                          class="btn-link"
                          @click="controller.toggleYearEndEdit()"
                        >
                          {{ controller.filingInfoLabels.modifyYearEnd }}
                        </button>
                      </div>

                      <!-- 2-Column Horizontal Form -->
                      <div class="form-rows">
                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.newRegNo }}
                            <span class="required"></span>
                          </label>
                          <div class="input-error-wrap">
                            <input
                              v-model="controller.mappedData.value.dei.newRegNo"
                              type="text"
                              class="form-control"
                              :class="{ 'is-invalid': controller.hasFieldError('filing_info', 'newRegNo') }"
                              :title="controller.getFieldErrorMessage('filing_info', 'newRegNo')"
                            />
                            <span
                              v-if="controller.hasFieldError('filing_info', 'newRegNo')"
                              class="field-error-icon"
                              :title="controller.getFieldErrorMessage('filing_info', 'newRegNo')"
                            >
                              !
                            </span>
                          </div>
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.oldRegNo }}
                          </label>
                          <input
                            v-model="controller.mappedData.value.dei.oldRegNo"
                            type="text"
                            class="form-control"
                          />
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.entityName }}
                            <span class="required"></span>
                          </label>
                          <div class="input-error-wrap">
                            <input
                              v-model="controller.mappedData.value.dei.entityName"
                              type="text"
                              class="form-control"
                              :class="{ 'is-invalid': controller.hasFieldError('filing_info', 'entityName') }"
                              :title="controller.getFieldErrorMessage('filing_info', 'entityName')"
                            />
                            <span
                              v-if="controller.hasFieldError('filing_info', 'entityName')"
                              class="field-error-icon"
                              :title="controller.getFieldErrorMessage('filing_info', 'entityName')"
                            >
                              !
                            </span>
                          </div>
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.origin }}
                            <span class="required"></span>
                          </label>
                          <input
                            v-model="controller.mappedData.value.dei.origin"
                            type="text"
                            class="form-control"
                          />
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.status }}
                            <span class="required"></span>
                          </label>
                          <input
                            v-model="controller.mappedData.value.dei.status"
                            type="text"
                            class="form-control"
                          />
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.type }}
                            <span class="required"></span>
                          </label>
                          <input
                            v-model="controller.mappedData.value.dei.type"
                            type="text"
                            class="form-control"
                          />
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.application }}
                            <span class="required"></span>
                          </label>
                          <input
                            type="text"
                            class="form-control"
                            value="Ordinary filing"
                            disabled
                          />
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.currentStart }}
                            <span class="required"></span>
                          </label>
                          <div class="input-error-wrap">
                            <input
                              v-model="controller.mappedData.value.dei.dates.currentStart"
                              type="date"
                              class="form-control date"
                              :class="{ 'is-invalid': controller.hasFieldError('filing_info', 'currentDates') }"
                              :title="controller.getFieldErrorMessage('filing_info', 'currentDates')"
                              :disabled="!controller.isYearEndEditable.value"
                            />
                            <span
                              v-if="controller.hasFieldError('filing_info', 'currentDates')"
                              class="field-error-icon"
                              :title="controller.getFieldErrorMessage('filing_info', 'currentDates')"
                            >
                              !
                            </span>
                          </div>
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.currentEnd }}
                            <span class="required"></span>
                          </label>
                          <div class="input-error-wrap">
                            <input
                              v-model="controller.mappedData.value.dei.dates.currentEnd"
                              type="date"
                              class="form-control date"
                              :class="{ 'is-invalid': controller.hasFieldError('filing_info', 'currentDates') }"
                              :title="controller.getFieldErrorMessage('filing_info', 'currentDates')"
                              :disabled="!controller.isYearEndEditable.value"
                            />
                            <span
                              v-if="controller.hasFieldError('filing_info', 'currentDates')"
                              class="field-error-icon"
                              :title="controller.getFieldErrorMessage('filing_info', 'currentDates')"
                            >
                              !
                            </span>
                          </div>
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.priorStart }}
                          </label>
                          <div class="input-error-wrap">
                            <input
                              v-model="controller.mappedData.value.dei.dates.priorStart"
                              type="date"
                              class="form-control date"
                              :class="{ 'is-invalid': controller.hasFieldError('filing_info', 'priorDates') }"
                              :title="controller.getFieldErrorMessage('filing_info', 'priorDates')"
                              :disabled="!controller.isYearEndEditable.value"
                            />
                            <span
                              v-if="controller.hasFieldError('filing_info', 'priorDates')"
                              class="field-error-icon"
                              :title="controller.getFieldErrorMessage('filing_info', 'priorDates')"
                            >
                              !
                            </span>
                          </div>
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.priorEnd }}
                          </label>
                          <div class="input-error-wrap">
                            <input
                              v-model="controller.mappedData.value.dei.dates.priorEnd"
                              type="date"
                              class="form-control date"
                              :class="{ 'is-invalid': controller.hasFieldError('filing_info', 'priorDates') }"
                              :title="controller.getFieldErrorMessage('filing_info', 'priorDates')"
                              :disabled="!controller.isYearEndEditable.value"
                            />
                            <span
                              v-if="controller.hasFieldError('filing_info', 'priorDates')"
                              class="field-error-icon"
                              :title="controller.getFieldErrorMessage('filing_info', 'priorDates')"
                            >
                              !
                            </span>
                          </div>
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.auditStatus }}
                            <span class="required"></span>
                          </label>
                          <select
                            class="form-control"
                            v-model="controller.mappedData.value.dei.auditStatus"
                          >
                            <option value="Audited">Audited</option>
                            <option value="Unaudited">Unaudited</option>
                          </select>
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.basis }}
                            <span class="required"></span>
                          </label>
                          <input
                            type="text"
                            class="form-control"
                            :value="
                              controller.isUseMpers.value
                                ? 'Malaysian Private Entities Reporting Standards'
                                : 'Malaysian Financial Reporting Standards'
                            "
                            disabled
                          />
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.submissionType }}
                            <span class="required"></span>
                          </label>
                          <input
                            type="text"
                            class="form-control"
                            :value="controller.isUseMpers.value ? 'FS-MPERS' : 'FS-MFRS'"
                            disabled
                          />
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.natureOfFS }}
                            <span class="required"></span>
                          </label>
                          <select
                            class="form-control"
                            v-model="controller.mappedData.value.dei.natureOfFS"
                          >
                            <option value="SeparateMember">Separate</option>
                            <option value="ConsolidatedMember">Consolidated</option>
                          </select>
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.currency }}
                            <span class="required"></span>
                          </label>
                          <input
                            v-model="controller.mappedData.value.dei.currency"
                            type="text"
                            class="form-control"
                          />
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.functionalCurrency }}
                          </label>
                          <input
                            v-model="controller.mappedData.value.dei.currency"
                            type="text"
                            class="form-control"
                            disabled
                          />
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.rounding }}
                          </label>
                          <select
                            class="form-control"
                            v-model="controller.mappedData.value.dei.roundingLevel"
                          >
                            <option value="Actuals">Actuals</option>
                            <option value="Thousands">Thousands</option>
                          </select>
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.software }}
                            <span class="required"></span>
                          </label>
                          <input
                            type="text"
                            class="form-control"
                            value="MBRS_Preparation_Tool v2.2"
                            disabled
                          />
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.filingInfoLabels.taxonomyVersion }}
                            <span class="required"></span>
                          </label>
                          <input
                            type="text"
                            class="form-control"
                            value="SSMxT_2022v1.0"
                            disabled
                          />
                        </div>
                      </div>
                    </div>

                    <!-- TAB 2: Scope Of Filing -->
                    <div
                      v-show="controller.activeTab.value === 'scope_of_filing'"
                      class="xbrl-panel"
                    >
                      <!-- Section 1: Particulars of Financial Statements and Reports -->
                      <h2 class="panel-heading">{{ controller.scopeOfFilingLabels.particularsHeading }}</h2>
                      <div class="form-rows">
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.boardApproval }}</label>
                          <input
                            v-model="controller.mappedData.value.dei.dates.boardApproval"
                            type="date"
                            class="form-control date"
                          />
                        </div>
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.circulation }}</label>
                          <input
                            v-model="controller.mappedData.value.dei.dates.circulation"
                            type="date"
                            class="form-control date"
                          />
                        </div>
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.agmDate }}</label>
                          <input
                            type="date"
                            class="form-control date"
                          />
                        </div>
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.statutoryDeclaration }}</label>
                          <input
                            v-model="controller.mappedData.value.dei.dates.statutoryDeclaration"
                            type="date"
                            class="form-control date"
                          />
                        </div>
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.stockExchange }}</label>
                          <select
                            class="form-control"
                            disabled
                          >
                            <option value="Not-listed">Not-listed</option>
                            <option value="Listed">Listed</option>
                          </select>
                        </div>
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.incorporationReg }}</label>
                          <select
                            class="form-control"
                            disabled
                          >
                            <option value="Companies Act 1965 or 2016">Companies Act 1965 or 2016</option>
                          </select>
                        </div>
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.interestScheme }}</label>
                          <select
                            class="form-control"
                            disabled
                          >
                            <option value="Not management company under Interest Scheme Act 2016">
                              Not management company under Interest Scheme Act 2016
                            </option>
                          </select>
                        </div>
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.bnmRegulated }}</label>
                          <select
                            class="form-control"
                            disabled
                          >
                            <option value="Company not regulated by Bank Negara Malaysia">
                              Company not regulated by Bank Negara Malaysia
                            </option>
                          </select>
                        </div>
                      </div>

                      <!-- Section 2: Nature of business [table] -->
                      <div class="panel-heading-row">
                        <h2 class="panel-heading">{{ controller.scopeOfFilingLabels.natureOfBusinessHeading }}</h2>
                        <button
                          v-if="controller.canAddMsicCode"
                          type="button"
                          class="btn btn-sm btn-outline"
                          @click="controller.addMsicCode()"
                        >
                          {{ controller.scopeOfFilingLabels.addMsic }}
                        </button>
                      </div>

                      <div class="table-wrap">
                        <table class="matrix-table">
                          <thead>
                            <tr>
                              <th class="matrix-label-col"></th>
                              <th
                                v-for="(_, idx) in controller.mappedData.value.dei.businessActivities"
                                :key="idx"
                                class="matrix-col-header"
                              >
                                <div class="matrix-col-header-inner">
                                  <span>Business {{ idx + 1 }} [member]</span>
                                  <button
                                    v-if="controller.mappedData.value.dei.businessActivities.length > 1"
                                    type="button"
                                    class="btn-icon-delete"
                                    :title="controller.scopeOfFilingLabels.removeMsic"
                                    @click="controller.removeMsicCode(idx)"
                                  >
                                    ×
                                  </button>
                                </div>
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td class="matrix-row-label">{{ controller.scopeOfFilingLabels.msicCode }}</td>
                              <td
                                v-for="(item, idx) in controller.mappedData.value.dei.businessActivities"
                                :key="`msic-${idx}`"
                              >
                                <input
                                  v-model="item.msicCode"
                                  type="text"
                                  class="form-control"
                                  placeholder="e.g. 46909"
                                />
                              </td>
                            </tr>
                            <tr>
                              <td class="matrix-row-label">{{ controller.scopeOfFilingLabels.businessDescription }}</td>
                              <td
                                v-for="(item, idx) in controller.mappedData.value.dei.businessActivities"
                                :key="`desc-${idx}`"
                              >
                                <input
                                  v-model="item.businessDescription"
                                  type="text"
                                  class="form-control"
                                  placeholder="Business description"
                                />
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      <!-- Section 3: Approved Application From The Registrar Or Minister -->
                      <h2 class="panel-heading section-spacer">
                        {{ controller.scopeOfFilingLabels.approvedAppHeading }}
                      </h2>
                      <div class="form-rows">
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.exemptionWaiver }}</label>
                          <select
                            class="form-control"
                            disabled
                          >
                            <option value="No">No</option>
                            <option value="Yes">Yes</option>
                          </select>
                        </div>
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.sofpMethod }}</label>
                          <input
                            type="text"
                            class="form-control"
                            value="Current-Noncurrent"
                            disabled
                          />
                        </div>
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.soplMethod }}</label>
                          <input
                            type="text"
                            class="form-control"
                            value="Function of expense"
                            disabled
                          />
                        </div>
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.ciMethod }}</label>
                          <input
                            type="text"
                            class="form-control"
                            value="After tax"
                            disabled
                          />
                        </div>
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.socieMethod }}</label>
                          <input
                            type="text"
                            class="form-control"
                            value="Statement of Changes In Equity"
                            disabled
                          />
                        </div>
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.cfMethod }}</label>
                          <input
                            type="text"
                            class="form-control"
                            value="Indirect"
                            disabled
                          />
                        </div>
                      </div>

                      <!-- Section 4: Changes From Subsequent XBRL Financial Statements Filing -->
                      <h2 class="panel-heading section-spacer">{{ controller.scopeOfFilingLabels.changesHeading }}</h2>
                      <div class="form-rows">
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.restated }}</label>
                          <select
                            class="form-control"
                            disabled
                          >
                            <option value="No">No</option>
                            <option value="Yes">Yes</option>
                          </select>
                        </div>
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.openingChanged }}</label>
                          <select
                            class="form-control"
                            disabled
                          >
                            <option value="No">No</option>
                            <option value="Yes">Yes</option>
                          </select>
                        </div>
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.reclassChanged }}</label>
                          <select
                            class="form-control"
                            disabled
                          >
                            <option value="No">No</option>
                            <option value="Yes">Yes</option>
                          </select>
                        </div>
                        <div class="form-row">
                          <label>{{ controller.scopeOfFilingLabels.durationChanged }}</label>
                          <select
                            class="form-control"
                            disabled
                          >
                            <option value="No">No</option>
                            <option value="Yes">Yes</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <!-- TAB 3: Directors Report -->
                    <div
                      v-show="controller.activeTab.value === 'directors_report'"
                      class="xbrl-panel"
                    >
                      <h2 class="panel-heading">{{ controller.directorsReportLabels.sectionTitle }}</h2>

                      <div class="form-rows">
                        <!-- Text Block with Edit toggle -->
                        <div class="form-row">
                          <label>{{ controller.directorsReportLabels.textBlock }}</label>
                          <div class="text-block-field">
                            <div class="text-block-preview">
                              <span>DIRECTORS' REPORT</span>
                              <button
                                type="button"
                                class="btn-inline-edit"
                                @click="controller.toggleDirectorsReportEdit()"
                              >
                                {{ controller.directorsReportLabels.editBtn }}
                              </button>
                            </div>
                            <textarea
                              v-if="controller.isEditingDirectorsReport.value"
                              v-model="controller.mappedData.value.explanatory.directorsReportHtml"
                              rows="8"
                              class="text-block-textarea"
                              placeholder="<p>Enter Directors' Report HTML content...</p>"
                            />
                          </div>
                        </div>

                        <!-- Number of directors signing -->
                        <div class="form-row">
                          <label>
                            {{ controller.directorsReportLabels.numDirectors }}
                            <span class="required"></span>
                          </label>
                          <select
                            class="form-control"
                            :value="controller.numberOfDirectorsSigning"
                            @change="
                              controller.onDirectorCountChanged(Number(($event.target as HTMLSelectElement).value))
                            "
                          >
                            <option :value="1">1</option>
                            <option :value="2">2</option>
                          </select>
                        </div>

                        <!-- First Director -->
                        <template v-if="controller.mappedData.value.directors[0] ?? false">
                          <div class="form-row">
                            <label>
                              {{ controller.directorsReportLabels.firstName }}
                              <span class="required"></span>
                            </label>
                            <div class="input-error-wrap">
                              <select
                                :value="controller.mappedData.value.directors[0]?.name || ''"
                                class="form-control"
                                :class="{ 'is-invalid': controller.hasFieldError('directors_report', 'director0Name') }"
                                :title="controller.getFieldErrorMessage('directors_report', 'director0Name')"
                                @change="controller.onSelectDirector(0, ($event.target as HTMLSelectElement).value)"
                              >
                                <option
                                  value=""
                                  disabled
                                >
                                  Select a director
                                </option>
                                <option
                                  v-for="name in controller.availableDirectorNames"
                                  :key="name"
                                  :value="name"
                                >
                                  {{ name }}
                                </option>
                              </select>
                              <span
                                v-if="controller.hasFieldError('directors_report', 'director0Name')"
                                class="field-error-icon"
                                :title="controller.getFieldErrorMessage('directors_report', 'director0Name')"
                              >
                                !
                              </span>
                            </div>
                          </div>
                          <div class="form-row">
                            <label>
                              {{ controller.directorsReportLabels.firstIdType }}
                              <span class="required"></span>
                            </label>
                            <select
                              v-model="controller.mappedData.value.directors[0].idType"
                              class="form-control"
                            >
                              <option
                                v-for="t in controller.directorsReportOptions.idTypes"
                                :key="t"
                                :value="t"
                              >
                                {{ t }}
                              </option>
                            </select>
                          </div>
                          <div class="form-row">
                            <label>
                              {{ controller.directorsReportLabels.firstIdNo }}
                              <span class="required"></span>
                            </label>
                            <div class="input-error-wrap">
                              <input
                                v-model="controller.mappedData.value.directors[0].idNumber"
                                type="text"
                                class="form-control"
                                :class="{ 'is-invalid': controller.hasFieldError('directors_report', 'director0Id') }"
                                :title="controller.getFieldErrorMessage('directors_report', 'director0Id')"
                              />
                              <span
                                v-if="controller.hasFieldError('directors_report', 'director0Id')"
                                class="field-error-icon"
                                :title="controller.getFieldErrorMessage('directors_report', 'director0Id')"
                              >
                                !
                              </span>
                            </div>
                          </div>
                        </template>

                        <!-- Second Director (shown when count === 2) -->
                        <template v-if="controller.mappedData.value.directors[1] ?? false">
                          <div class="form-row">
                            <label>
                              {{ controller.directorsReportLabels.secondName }}
                              <span class="required"></span>
                            </label>
                            <select
                              :value="controller.mappedData.value.directors[1]?.name || ''"
                              class="form-control"
                              @change="controller.onSelectDirector(1, ($event.target as HTMLSelectElement).value)"
                            >
                              <option
                                value=""
                                disabled
                              >
                                Select a director
                              </option>
                              <option
                                v-for="name in controller.availableDirectorNames"
                                :key="name"
                                :value="name"
                              >
                                {{ name }}
                              </option>
                            </select>
                          </div>
                          <div class="form-row">
                            <label>
                              {{ controller.directorsReportLabels.secondIdType }}
                              <span class="required"></span>
                            </label>
                            <select
                              v-model="controller.mappedData.value.directors[1].idType"
                              class="form-control"
                            >
                              <option
                                v-for="t in controller.directorsReportOptions.idTypes"
                                :key="t"
                                :value="t"
                              >
                                {{ t }}
                              </option>
                            </select>
                          </div>
                          <div class="form-row">
                            <label>
                              {{ controller.directorsReportLabels.secondIdNo }}
                              <span class="required"></span>
                            </label>
                            <input
                              v-model="controller.mappedData.value.directors[1].idNumber"
                              type="text"
                              class="form-control"
                            />
                          </div>
                        </template>

                        <!-- Statutory Disclosure Dropdowns -->
                        <div class="form-row">
                          <label>Disclosure of status of dividend (final dividend) *</label>
                          <select
                            v-model="controller.directorsReportData.dividendStatus"
                            class="form-control"
                          >
                            <option
                              v-for="opt in controller.directorsReportOptions.dividendStatus"
                              :key="opt"
                              :value="opt"
                            >
                              {{ opt }}
                            </option>
                          </select>
                        </div>
                        <div class="form-row">
                          <label>
                            Disclosure of contingent or other liability being enforceable within twelve months after the
                            end of financial year *
                          </label>
                          <select
                            v-model="controller.directorsReportData.contingentLiabilityWithin12Months"
                            class="form-control"
                          >
                            <option
                              v-for="opt in controller.directorsReportOptions.yesNoNa"
                              :key="opt"
                              :value="opt"
                            >
                              {{ opt }}
                            </option>
                          </select>
                        </div>
                        <div class="form-row">
                          <label>
                            Disclosure of occurrence of any substantial, material or unusual in nature items,
                            transactions or events *
                          </label>
                          <select
                            v-model="controller.directorsReportData.materialUnusualItemsOccurred"
                            class="form-control"
                          >
                            <option
                              v-for="opt in controller.directorsReportOptions.yesNoNa"
                              :key="opt"
                              :value="opt"
                            >
                              {{ opt }}
                            </option>
                          </select>
                        </div>
                        <div class="form-row">
                          <label>
                            Disclosure of directors received or become entitled to receive other benefits by reason of
                            contract made by company or related corporation *
                          </label>
                          <select
                            v-model="controller.directorsReportData.directorsOtherBenefitsByContract"
                            class="form-control"
                          >
                            <option
                              v-for="opt in controller.directorsReportOptions.yesNoNa"
                              :key="opt"
                              :value="opt"
                            >
                              {{ opt }}
                            </option>
                          </select>
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.directorsReportLabels.signingDate }}
                            <span class="required"></span>
                          </label>
                          <input
                            class="form-control date"
                            v-model="controller.mappedData.value.dei.dates.boardApproval"
                            type="date"
                          />
                        </div>
                      </div>
                    </div>

                    <!-- TAB 4: Statement By Directors -->
                    <div
                      v-show="controller.activeTab.value === 'statement_by_directors'"
                      class="xbrl-panel"
                    >
                      <h2 class="panel-heading">{{ controller.statementByDirectorsLabels.sectionTitle }}</h2>

                      <div class="form-rows">
                        <!-- Text Block with Edit toggle -->
                        <div class="form-row">
                          <label>
                            {{ controller.statementByDirectorsLabels.textBlock }}
                            <span class="required"></span>
                          </label>
                          <div class="text-block-field">
                            <div class="text-block-preview">
                              <span>STATEMENT BY DIRECTORS PURSUANT...</span>
                              <button
                                type="button"
                                class="btn-inline-edit"
                                @click="controller.toggleStatementByDirectorsEdit()"
                              >
                                {{ controller.statementByDirectorsLabels.editBtn }}
                              </button>
                            </div>
                            <textarea
                              v-if="controller.isEditingStatementByDirectors.value"
                              v-model="controller.mappedData.value.explanatory.statementByDirectorsHtml"
                              class="text-block-textarea"
                              rows="8"
                              placeholder="<p>Enter Statement by Directors HTML content...</p>"
                            />
                          </div>
                        </div>

                        <!-- Directors' Opinion -->
                        <div class="form-row">
                          <label>
                            {{ controller.statementByDirectorsLabels.directorsOpinion }}
                            <span class="required"></span>
                          </label>
                          <select
                            disabled
                            class="form-control"
                          >
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                          </select>
                        </div>

                        <!-- Number of directors signing -->
                        <div class="form-row">
                          <label>
                            {{ controller.statementByDirectorsLabels.numDirectors }}
                            <span class="required"></span>
                          </label>
                          <select
                            class="form-control"
                            :value="controller.numberOfDirectorsSigning"
                            @change="
                              controller.onDirectorCountChanged(Number(($event.target as HTMLSelectElement).value))
                            "
                          >
                            <option :value="1">1</option>
                            <option :value="2">2</option>
                          </select>
                        </div>

                        <!-- First Director -->
                        <template v-if="controller.mappedData.value.directors[0]">
                          <div class="form-row">
                            <label>
                              {{ controller.statementByDirectorsLabels.firstName }}
                              <span class="required"></span>
                            </label>
                            <input
                              v-model="controller.mappedData.value.directors[0].name"
                              type="text"
                              class="form-control"
                            />
                          </div>
                          <div class="form-row">
                            <label>
                              {{ controller.statementByDirectorsLabels.firstFinanceResp }}
                              <span class="required"></span>
                            </label>
                            <select
                              v-model="controller.mappedData.value.directors[0].isPrimarilyResponsibleForFinance"
                              class="form-control"
                            >
                              <option :value="true">{{ controller.statementByDirectorsLabels.respYes }}</option>
                              <option :value="false">{{ controller.statementByDirectorsLabels.respNo }}</option>
                            </select>
                          </div>
                          <div class="form-row">
                            <label>
                              {{ controller.statementByDirectorsLabels.firstIdType }}
                              <span class="required"></span>
                            </label>
                            <select
                              v-model="controller.mappedData.value.directors[0].idType"
                              class="form-control"
                            >
                              <option value="MyKad">MyKad</option>
                              <option value="Passport">Passport</option>
                            </select>
                          </div>
                          <div class="form-row">
                            <label>
                              {{ controller.statementByDirectorsLabels.firstIdNo }}
                              <span class="required"></span>
                            </label>
                            <input
                              v-model="controller.mappedData.value.directors[0].idNumber"
                              type="text"
                              class="form-control"
                            />
                          </div>
                        </template>

                        <!-- Second Director (shown when count === 2) -->
                        <template v-if="controller.mappedData.value.directors[1]">
                          <div class="form-row">
                            <label>{{ controller.statementByDirectorsLabels.secondName }}</label>
                            <input
                              v-model="controller.mappedData.value.directors[1].name"
                              type="text"
                              class="form-control"
                            />
                          </div>
                          <div class="form-row">
                            <label>{{ controller.statementByDirectorsLabels.secondFinanceResp }}</label>
                            <select
                              v-model="controller.mappedData.value.directors[1].isPrimarilyResponsibleForFinance"
                              class="form-control"
                            >
                              <option :value="true">{{ controller.statementByDirectorsLabels.respYes }}</option>
                              <option :value="false">{{ controller.statementByDirectorsLabels.respNo }}</option>
                            </select>
                          </div>
                          <div class="form-row">
                            <label>{{ controller.statementByDirectorsLabels.secondIdType }}</label>
                            <select
                              v-model="controller.mappedData.value.directors[1].idType"
                              class="form-control"
                            >
                              <option value="MyKad">MyKad</option>
                              <option value="Passport">Passport</option>
                            </select>
                          </div>
                          <div class="form-row">
                            <label>{{ controller.statementByDirectorsLabels.secondIdNo }}</label>
                            <input
                              v-model="controller.mappedData.value.directors[1].idNumber"
                              type="text"
                              class="form-control"
                            />
                          </div>
                        </template>

                        <!-- Other person primarily responsible for financial management -->
                        <div class="form-row">
                          <label>{{ controller.statementByDirectorsLabels.otherPersonName }}</label>
                          <input
                            type="text"
                            :placeholder="controller.statementByDirectorsLabels.otherPersonName"
                            class="form-control"
                          />
                        </div>
                        <div class="form-row">
                          <label>{{ controller.statementByDirectorsLabels.otherPersonIdType }}</label>
                          <select class="form-control">
                            <option value="">{{ controller.statementByDirectorsLabels.pleaseSelect }}</option>
                            <option value="MyKad">MyKad</option>
                            <option value="Passport">Passport</option>
                          </select>
                        </div>
                        <div class="form-row">
                          <label>{{ controller.statementByDirectorsLabels.otherPersonIdNo }}</label>
                          <input
                            type="text"
                            class="form-control"
                            :placeholder="controller.statementByDirectorsLabels.otherPersonIdNo"
                          />
                        </div>

                        <!-- Date of signing -->
                        <div class="form-row">
                          <label>
                            {{ controller.statementByDirectorsLabels.signingDate }}
                            <span class="required"></span>
                          </label>
                          <input
                            v-model="controller.mappedData.value.dei.dates.statutoryDeclaration"
                            type="date"
                            class="form-control date"
                          />
                        </div>
                      </div>
                    </div>

                    <!-- TAB 5: Business Review -->
                    <div
                      v-show="controller.activeTab.value === 'business_review'"
                      class="xbrl-panel"
                    >
                      <div class="form-rows">
                        <!-- Text Block with Edit toggle -->
                        <div class="form-row">
                          <label>{{ controller.businessReviewLabels.textBlock }}</label>
                          <div class="text-block-field">
                            <div class="text-block-preview">
                              <span>
                                {{
                                  controller.mappedData.value.explanatory.businessReviewHtml ? "BUSINESS REVIEW" : ""
                                }}
                              </span>
                              <button
                                type="button"
                                class="btn-inline-edit"
                                @click="controller.toggleBusinessReviewEdit()"
                              >
                                {{ controller.businessReviewLabels.editBtn }}
                              </button>
                            </div>
                            <textarea
                              v-if="controller.isEditingBusinessReview.value"
                              v-model="controller.mappedData.value.explanatory.businessReviewHtml"
                              class="text-block-textarea"
                              rows="6"
                              placeholder="<p>Enter Business Review HTML content...</p>"
                            />
                          </div>
                        </div>

                        <div class="form-row">
                          <label>{{ controller.businessReviewLabels.reviewSummary }}</label>
                          <input
                            type="text"
                            class="form-control"
                            :placeholder="`Enter ${controller.businessReviewLabels.reviewSummary}`"
                          />
                        </div>

                        <div class="form-row">
                          <label>{{ controller.businessReviewLabels.environmental }}</label>
                          <select class="form-control">
                            <option value="">{{ controller.businessReviewLabels.pleaseSelect }}</option>
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                          </select>
                        </div>

                        <div class="form-row">
                          <label>{{ controller.businessReviewLabels.employees }}</label>
                          <select class="form-control">
                            <option value="">{{ controller.businessReviewLabels.pleaseSelect }}</option>
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                          </select>
                        </div>

                        <div class="form-row">
                          <label>{{ controller.businessReviewLabels.social }}</label>
                          <select class="form-control">
                            <option value="">{{ controller.businessReviewLabels.pleaseSelect }}</option>
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                          </select>
                        </div>

                        <div class="form-row">
                          <label>{{ controller.businessReviewLabels.others }}</label>
                          <select class="form-control">
                            <option value="">{{ controller.businessReviewLabels.pleaseSelect }}</option>
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                          </select>
                        </div>

                        <div class="form-row">
                          <label>{{ controller.businessReviewLabels.otherReview }}</label>
                          <input
                            type="text"
                            class="form-control"
                            :placeholder="`Enter ${controller.businessReviewLabels.otherReview}`"
                          />
                        </div>
                      </div>

                      <!-- Details of company's employees [abstract] -->
                      <h2 class="panel-heading section-spacer">
                        {{ controller.businessReviewLabels.employeesHeading }}
                      </h2>
                      <div class="form-rows">
                        <div class="form-row">
                          <label>
                            {{ controller.businessReviewLabels.numberOfEmployees }}
                            <span class="required"></span>
                          </label>
                          <input
                            v-model.number="controller.mappedData.value.dei.numberOfEmployees"
                            type="number"
                            min="0"
                            class="form-control number"
                          />
                        </div>
                      </div>
                    </div>

                    <!-- TAB 6: Auditors Report -->
                    <div
                      v-show="controller.activeTab.value === 'auditors_report'"
                      class="xbrl-panel"
                    >
                      <!-- Auditor's report [abstract] -->
                      <h2 class="panel-heading">{{ controller.auditorsReportLabels.reportHeading }}</h2>
                      <div class="form-rows">
                        <div class="form-row">
                          <label>
                            {{ controller.auditorsReportLabels.textBlock }}
                            <span class="required"></span>
                          </label>
                          <div class="text-block-field">
                            <div class="text-block-preview">
                              <span>INDEPENDENT AUDITORS' REPORT TO...</span>
                              <button
                                type="button"
                                class="btn-inline-edit"
                                @click="controller.toggleAuditorsReportEdit()"
                              >
                                {{ controller.auditorsReportLabels.editBtn }}
                              </button>
                            </div>
                            <textarea
                              v-if="controller.isEditingAuditorsReport.value"
                              v-model="controller.mappedData.value.explanatory.auditorsReportHtml"
                              class="text-block-textarea"
                              rows="8"
                              placeholder="<p>Enter Independent Auditors' Report HTML content...</p>"
                            />
                          </div>
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.auditorsReportLabels.opinionType }}
                            <span class="required"></span>
                          </label>
                          <select
                            v-model="controller.mappedData.value.auditor.opinionType"
                            class="form-control"
                          >
                            <option value="Unmodified opinion">Unmodified opinion</option>
                            <option value="Qualified opinion">Qualified opinion</option>
                            <option value="Adverse opinion">Adverse opinion</option>
                            <option value="Disclaimer of opinion">Disclaimer of opinion</option>
                          </select>
                        </div>

                        <div class="form-row">
                          <label>
                            {{ controller.auditorsReportLabels.signingDate }}
                            <span class="required"></span>
                          </label>
                          <input
                            v-model="controller.mappedData.value.auditor.dateOfReport"
                            type="date"
                            class="form-control date"
                          />
                        </div>
                      </div>

                      <!-- Auditors information [abstract] -->
                      <h2 class="panel-heading section-spacer">{{ controller.auditorsReportLabels.infoHeading }}</h2>
                      <div class="form-rows">
                        <div class="form-row">
                          <label>{{ controller.auditorsReportLabels.licenseNo }}</label>
                          <div class="input-error-wrap">
                            <input
                              v-model="controller.mappedData.value.auditor.licenseNumber"
                              type="text"
                              class="form-control"
                              :class="{ 'is-invalid': controller.hasFieldError('auditors_report', 'licenseNumber') }"
                              :title="controller.getFieldErrorMessage('auditors_report', 'licenseNumber')"
                            />
                            <span
                              v-if="controller.hasFieldError('auditors_report', 'licenseNumber')"
                              class="field-error-icon"
                              :title="controller.getFieldErrorMessage('auditors_report', 'licenseNumber')"
                            >
                              !
                            </span>
                          </div>
                        </div>

                        <div class="form-row">
                          <label>{{ controller.auditorsReportLabels.auditorName }}</label>
                          <div class="input-error-wrap">
                            <input
                              v-model="controller.mappedData.value.auditor.auditorName"
                              type="text"
                              class="form-control"
                              :class="{ 'is-invalid': controller.hasFieldError('auditors_report', 'auditorName') }"
                              :title="controller.getFieldErrorMessage('auditors_report', 'auditorName')"
                            />
                            <span
                              v-if="controller.hasFieldError('auditors_report', 'auditorName')"
                              class="field-error-icon"
                              :title="controller.getFieldErrorMessage('auditors_report', 'auditorName')"
                            >
                              !
                            </span>
                          </div>
                        </div>

                        <div class="form-row">
                          <label>{{ controller.auditorsReportLabels.firmRegNo }}</label>
                          <div class="input-error-wrap">
                            <input
                              v-model="controller.mappedData.value.auditor.firmRegNumber"
                              type="text"
                              class="form-control"
                              :class="{ 'is-invalid': controller.hasFieldError('auditors_report', 'firmRegNumber') }"
                              :title="controller.getFieldErrorMessage('auditors_report', 'firmRegNumber')"
                            />
                            <span
                              v-if="controller.hasFieldError('auditors_report', 'firmRegNumber')"
                              class="field-error-icon"
                              :title="controller.getFieldErrorMessage('auditors_report', 'firmRegNumber')"
                            >
                              !
                            </span>
                          </div>
                        </div>

                        <div class="form-row">
                          <label>{{ controller.auditorsReportLabels.firmName }}</label>
                          <input
                            v-model="controller.mappedData.value.auditor.firmName"
                            type="text"
                            class="form-control"
                          />
                        </div>

                        <div class="form-row">
                          <label>{{ controller.auditorsReportLabels.addressOne }}</label>
                          <input
                            v-model="controller.mappedData.value.auditor.addressOne"
                            type="text"
                            class="form-control"
                          />
                        </div>

                        <div class="form-row">
                          <label>{{ controller.auditorsReportLabels.addressTwo }}</label>
                          <input
                            v-model="controller.mappedData.value.auditor.addressTwo"
                            type="text"
                            class="form-control"
                          />
                        </div>

                        <div class="form-row">
                          <label>{{ controller.auditorsReportLabels.addressThree }}</label>
                          <input
                            v-model="controller.mappedData.value.auditor.addressThree"
                            type="text"
                            class="form-control"
                            :placeholder="`Enter ${controller.auditorsReportLabels.addressThree}`"
                          />
                        </div>

                        <div class="form-row">
                          <label>{{ controller.auditorsReportLabels.postcode }}</label>
                          <input
                            v-model="controller.mappedData.value.auditor.postcode"
                            type="text"
                            class="form-control"
                          />
                        </div>

                        <div class="form-row">
                          <label>{{ controller.auditorsReportLabels.town }}</label>
                          <input
                            v-model="controller.mappedData.value.auditor.town"
                            type="text"
                            class="form-control"
                          />
                        </div>

                        <div class="form-row">
                          <label>{{ controller.auditorsReportLabels.state }}</label>
                          <select
                            v-model="controller.mappedData.value.auditor.state"
                            class="form-control"
                          >
                            <option value="">{{ controller.auditorsReportLabels.pleaseSelect }}</option>
                            <option
                              v-for="st in controller.malaysianStates"
                              :key="st"
                              :value="st"
                            >
                              {{ st }}
                            </option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <!-- TAB 7: Statement of Financial Position (SOFP CurNonCu) -->
                    <div
                      v-show="controller.activeTab.value === 'sofp'"
                      class="xbrl-panel"
                    >
                      <div class="panel-heading-row sofp-header">
                        <h2 class="panel-heading">{{ controller.sofpLabels.heading }}</h2>
                        <div class="sofp-badges">
                          <span class="pill">{{ controller.mappedData.value.dei.currency }}</span>
                          <span class="pill">{{ controller.mappedData.value.dei.roundingLevel }}</span>
                          <span
                            class="badge"
                            :class="controller.isCurrentBalanced ? 'badge-ok' : 'badge-warn'"
                          >
                            {{
                              controller.isCurrentBalanced
                                ? controller.sofpLabels.balanced
                                : controller.sofpLabels.outOfBalance
                            }}
                          </span>
                        </div>
                      </div>

                      <div class="table-wrap">
                        <table class="sofp-table">
                          <thead>
                            <tr>
                              <th class="sofp-label-col"></th>
                              <th class="sofp-num-col">{{ controller.sofpLabels.currentYear }}</th>
                              <th class="sofp-num-col">{{ controller.sofpLabels.previousYear }}</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr
                              v-for="row in controller.sofpRows"
                              :key="row.id"
                              :class="`row-${row.type}`"
                            >
                              <!-- Section / Subsection headers -->
                              <template v-if="row.type === 'section' || row.type === 'subsection'">
                                <td
                                  colspan="3"
                                  class="sofp-section-cell"
                                >
                                  {{ row.label }}
                                </td>
                              </template>

                              <!-- Data / Subtotal / Total rows -->
                              <template v-else-if="row.key">
                                <td class="sofp-item-label">
                                  <span>{{ row.label }}</span>
                                  <button
                                    v-if="row.hasDetails"
                                    type="button"
                                    class="btn-details-link"
                                    @click="controller.goToSofpDetail(row.detailSectionId || 'detail-ppe')"
                                  >
                                    {{ controller.sofpLabels.seeDetails }}
                                  </button>
                                </td>
                                <td class="sofp-input-cell">
                                  <div class="input-error-wrap">
                                    <input
                                      v-model.number="controller.mappedData.value.current.balanceSheet[row.key]"
                                      type="number"
                                      step="any"
                                      class="form-control price"
                                      :class="{ 'is-invalid': controller.hasFieldError('sofp', row.key) }"
                                      :title="controller.getFieldErrorMessage('sofp', row.key)"
                                    />
                                    <span
                                      v-if="controller.hasFieldError('sofp', row.key)"
                                      class="field-error-icon"
                                      :title="controller.getFieldErrorMessage('sofp', row.key)"
                                    >
                                      !
                                    </span>
                                  </div>
                                </td>
                                <td class="sofp-input-cell">
                                  <div class="input-error-wrap">
                                    <input
                                      v-model.number="controller.mappedData.value.prior.balanceSheet[row.key]"
                                      type="number"
                                      step="any"
                                      class="form-control price"
                                      :class="{ 'is-invalid': controller.hasFieldError('sofp', row.key) }"
                                      :title="controller.getFieldErrorMessage('sofp', row.key)"
                                    />
                                    <span
                                      v-if="controller.hasFieldError('sofp', row.key)"
                                      class="field-error-icon"
                                      :title="controller.getFieldErrorMessage('sofp', row.key)"
                                    >
                                      !
                                    </span>
                                  </div>
                                </td>
                              </template>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <!-- TAB 8: SOFP CurNonCu - Details -->
                    <div
                      v-show="controller.activeTab.value === 'sofp_details'"
                      class="xbrl-panel"
                    >
                      <div class="panel-heading-row sofp-header">
                        <h2 class="panel-heading">{{ controller.sofpDetailsLabels.heading }}</h2>
                        <div class="sofp-badges">
                          <span class="pill">{{ controller.mappedData.value.dei.currency }}</span>
                          <span class="pill">{{ controller.mappedData.value.dei.roundingLevel }}</span>
                        </div>
                      </div>

                      <div class="table-wrap">
                        <table class="sofp-table">
                          <thead>
                            <tr>
                              <th class="sofp-label-col"></th>
                              <th class="sofp-num-col">{{ controller.sofpDetailsLabels.currentYear }}</th>
                              <th class="sofp-num-col">{{ controller.sofpDetailsLabels.previousYear }}</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr
                              v-for="row in controller.sofpDetailsRows"
                              :id="row.id"
                              :key="row.id"
                              :class="`row-${row.type}`"
                            >
                              <template v-if="row.type === 'section' || row.type === 'subsection'">
                                <td
                                  colspan="3"
                                  class="sofp-section-cell"
                                >
                                  {{ row.label }}
                                </td>
                              </template>
                              <template v-else>
                                <td class="sofp-item-label">
                                  <span>{{ row.label }}</span>
                                </td>
                                <td class="sofp-input-cell">
                                  <input
                                    v-if="row.key"
                                    v-model.number="controller.mappedData.value.current.balanceSheet[row.key]"
                                    type="number"
                                    step="any"
                                    class="form-control price"
                                  />
                                  <input
                                    v-else
                                    type="number"
                                    step="any"
                                    class="form-control price"
                                    placeholder="0.00"
                                  />
                                </td>
                                <td class="sofp-input-cell">
                                  <input
                                    v-if="row.key"
                                    v-model.number="controller.mappedData.value.prior.balanceSheet[row.key]"
                                    type="number"
                                    step="any"
                                    class="form-control price"
                                  />
                                  <input
                                    v-else
                                    type="number"
                                    step="any"
                                    class="form-control price"
                                    placeholder="0.00"
                                  />
                                </td>
                              </template>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <!-- TAB 9: Statement of Profit or Loss (SOPL Function) -->
                    <div
                      v-show="controller.activeTab.value === 'sopl'"
                      class="xbrl-panel"
                    >
                      <div class="panel-heading-row sofp-header">
                        <h2 class="panel-heading">{{ controller.soplLabels.heading }}</h2>
                        <div class="sofp-badges">
                          <span class="pill">{{ controller.mappedData.value.dei.currency }}</span>
                          <span class="pill">{{ controller.mappedData.value.dei.roundingLevel }}</span>
                        </div>
                      </div>

                      <div class="table-wrap">
                        <table class="sofp-table">
                          <thead>
                            <tr>
                              <th class="sofp-label-col"></th>
                              <th class="sofp-num-col">{{ controller.soplLabels.currentYear }}</th>
                              <th class="sofp-num-col">{{ controller.soplLabels.previousYear }}</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr
                              v-for="row in controller.soplRows"
                              :key="row.id"
                              :class="`row-${row.type}`"
                            >
                              <template v-if="row.type === 'section'">
                                <td
                                  colspan="3"
                                  class="sofp-section-cell"
                                >
                                  {{ row.label }}
                                </td>
                              </template>
                              <template v-else-if="row.key">
                                <td class="sofp-item-label">
                                  <span>{{ row.label }}</span>
                                  <button
                                    v-if="row.hasDetails"
                                    type="button"
                                    class="btn-details-link"
                                    @click="controller.goToSoplDetail(row.detailSectionId || 'detail-revenue')"
                                  >
                                    {{ controller.soplLabels.seeDetails }}
                                  </button>
                                </td>
                                <td class="sofp-input-cell">
                                  <div class="input-error-wrap">
                                    <input
                                      v-model.number="controller.mappedData.value.current.incomeStatement[row.key]"
                                      type="number"
                                      step="any"
                                      class="form-control price"
                                      :class="{ 'is-invalid': controller.hasFieldError('sopl', row.key) }"
                                      :title="controller.getFieldErrorMessage('sopl', row.key)"
                                    />
                                    <span
                                      v-if="controller.hasFieldError('sopl', row.key)"
                                      class="field-error-icon"
                                      :title="controller.getFieldErrorMessage('sopl', row.key)"
                                    >
                                      !
                                    </span>
                                  </div>
                                </td>
                                <td class="sofp-input-cell">
                                  <div class="input-error-wrap">
                                    <input
                                      v-model.number="controller.mappedData.value.prior.incomeStatement[row.key]"
                                      type="number"
                                      step="any"
                                      class="form-control price"
                                      :class="{ 'is-invalid': controller.hasFieldError('sopl', row.key) }"
                                      :title="controller.getFieldErrorMessage('sopl', row.key)"
                                    />
                                    <span
                                      v-if="controller.hasFieldError('sopl', row.key)"
                                      class="field-error-icon"
                                      :title="controller.getFieldErrorMessage('sopl', row.key)"
                                    >
                                      !
                                    </span>
                                  </div>
                                </td>
                              </template>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <!-- TAB 10: SOPL Function - Details -->
                    <div
                      v-show="controller.activeTab.value === 'sopl_details'"
                      class="xbrl-panel"
                    >
                      <div class="panel-heading-row sofp-header">
                        <h2 class="panel-heading">{{ controller.soplDetailsLabels.heading }}</h2>
                        <div class="sofp-badges">
                          <span class="pill">{{ controller.mappedData.value.dei.currency }}</span>
                          <span class="pill">{{ controller.mappedData.value.dei.roundingLevel }}</span>
                        </div>
                      </div>

                      <div class="table-wrap">
                        <table class="sofp-table">
                          <thead>
                            <tr>
                              <th class="sofp-label-col"></th>
                              <th class="sofp-num-col">{{ controller.soplDetailsLabels.currentYear }}</th>
                              <th class="sofp-num-col">{{ controller.soplDetailsLabels.previousYear }}</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr
                              v-for="row in controller.soplDetailsRows"
                              :id="row.id"
                              :key="row.id"
                              :class="`row-${row.type}`"
                            >
                              <template v-if="row.type === 'section' || row.type === 'subsection'">
                                <td
                                  colspan="3"
                                  class="sofp-section-cell"
                                  :style="{ paddingLeft: row.level ? `${row.level * 18}px` : undefined }"
                                >
                                  {{ row.label }}
                                </td>
                              </template>
                              <template v-else>
                                <td
                                  class="sofp-item-label"
                                  :style="{ paddingLeft: row.level ? `${row.level * 18}px` : undefined }"
                                >
                                  <span>{{ row.label }}</span>
                                </td>
                                <td class="sofp-input-cell">
                                  <input
                                    v-if="row.key"
                                    v-model.number="controller.mappedData.value.current.incomeStatement[row.key]"
                                    type="number"
                                    step="any"
                                    class="form-control price"
                                  />
                                  <input
                                    v-else
                                    type="number"
                                    step="any"
                                    class="form-control price"
                                    placeholder="0.00"
                                  />
                                </td>
                                <td class="sofp-input-cell">
                                  <input
                                    v-if="row.key"
                                    v-model.number="controller.mappedData.value.prior.incomeStatement[row.key]"
                                    type="number"
                                    step="any"
                                    class="form-control price"
                                  />
                                  <input
                                    v-else
                                    type="number"
                                    step="any"
                                    class="form-control price"
                                    placeholder="0.00"
                                  />
                                </td>
                              </template>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <!-- TAB 11: Comprehensive Income Net of Tax (CI - After Tax) -->
                    <div
                      v-show="controller.activeTab.value === 'ci'"
                      class="xbrl-panel"
                    >
                      <div class="panel-heading-row sofp-header">
                        <h2 class="panel-heading">{{ controller.ciLabels.heading }}</h2>
                        <div class="sofp-badges">
                          <span class="pill">{{ controller.mappedData.value.dei.currency }}</span>
                          <span class="pill">{{ controller.mappedData.value.dei.roundingLevel }}</span>
                        </div>
                      </div>

                      <div class="table-wrap">
                        <table class="sofp-table">
                          <thead>
                            <tr>
                              <th class="sofp-label-col"></th>
                              <th class="sofp-num-col">{{ controller.ciLabels.currentYear }}</th>
                              <th class="sofp-num-col">{{ controller.ciLabels.previousYear }}</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr
                              v-for="row in controller.ciRows"
                              :id="row.id"
                              :key="row.id"
                              :class="`row-${row.type}`"
                            >
                              <template v-if="row.type === 'section' || row.type === 'subsection'">
                                <td
                                  colspan="3"
                                  class="sofp-section-cell"
                                  :style="{ paddingLeft: row.level ? `${row.level * 18}px` : undefined }"
                                >
                                  {{ row.label }}
                                </td>
                              </template>
                              <template v-else>
                                <td
                                  class="sofp-item-label"
                                  :style="{ paddingLeft: row.level ? `${row.level * 18}px` : undefined }"
                                >
                                  <span>{{ row.label }}</span>
                                  <button
                                    v-if="row.hasDetails && row.detailTab"
                                    type="button"
                                    class="btn-details-link"
                                    @click="controller.setActiveTab(row.detailTab)"
                                  >
                                    {{ controller.ciLabels.seeDetails }}
                                  </button>
                                </td>
                                <td class="sofp-input-cell">
                                  <div class="input-error-wrap">
                                    <input
                                      v-if="row.key"
                                      v-model.number="controller.mappedData.value.current.incomeStatement[row.key]"
                                      type="number"
                                      step="any"
                                      class="form-control price"
                                      :class="{ 'is-invalid': controller.hasFieldError('ci', row.id) }"
                                      :title="controller.getFieldErrorMessage('ci', row.id)"
                                    />
                                    <input
                                      v-else
                                      type="number"
                                      step="any"
                                      class="form-control price"
                                      placeholder="0.00"
                                    />
                                    <span
                                      v-if="controller.hasFieldError('ci', row.id)"
                                      class="field-error-icon"
                                      :title="controller.getFieldErrorMessage('ci', row.id)"
                                    >
                                      !
                                    </span>
                                  </div>
                                </td>
                                <td class="sofp-input-cell">
                                  <input
                                    v-if="row.key"
                                    v-model.number="controller.mappedData.value.prior.incomeStatement[row.key]"
                                    type="number"
                                    step="any"
                                    class="form-control price"
                                  />
                                  <input
                                    v-else
                                    type="number"
                                    step="any"
                                    class="form-control price"
                                    placeholder="0.00"
                                  />
                                </td>
                              </template>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <!-- TAB 12: Statement of Cash Flows (Cash Flow - Indirect) -->
                    <div
                      v-show="controller.activeTab.value === 'cash_flow'"
                      class="xbrl-panel"
                    >
                      <div class="panel-heading-row sofp-header">
                        <h2 class="panel-heading">{{ controller.cashFlowLabels.heading }}</h2>
                        <div class="sofp-badges">
                          <span class="pill">{{ controller.mappedData.value.dei.currency }}</span>
                          <span class="pill">{{ controller.mappedData.value.dei.roundingLevel }}</span>
                        </div>
                      </div>

                      <div class="table-wrap">
                        <table class="sofp-table">
                          <thead>
                            <tr>
                              <th class="sofp-label-col"></th>
                              <th class="sofp-num-col">{{ controller.cashFlowLabels.currentYear }}</th>
                              <th class="sofp-num-col">{{ controller.cashFlowLabels.previousYear }}</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr
                              v-for="row in controller.cashFlowRows"
                              :id="row.id"
                              :key="row.id"
                              :class="`row-${row.type}`"
                            >
                              <template v-if="row.type === 'section' || row.type === 'subsection'">
                                <td
                                  colspan="3"
                                  class="sofp-section-cell"
                                  :style="{ paddingLeft: row.level ? `${row.level * 18}px` : undefined }"
                                >
                                  {{ row.label }}
                                </td>
                              </template>
                              <template v-else>
                                <td
                                  class="sofp-item-label"
                                  :style="{ paddingLeft: row.level ? `${row.level * 18}px` : undefined }"
                                >
                                  <span>{{ row.label }}</span>
                                  <button
                                    v-if="row.hasDetails && row.detailTab"
                                    type="button"
                                    class="btn-details-link"
                                    @click="controller.setActiveTab(row.detailTab)"
                                  >
                                    {{ controller.cashFlowLabels.seeDetails }}
                                  </button>
                                </td>
                                <td class="sofp-input-cell">
                                  <input
                                    v-if="row.key"
                                    v-model.number="controller.mappedData.value.current.incomeStatement[row.key]"
                                    type="number"
                                    step="any"
                                    class="form-control price"
                                  />
                                  <input
                                    v-else
                                    type="number"
                                    step="any"
                                    class="form-control price"
                                    placeholder="0.00"
                                  />
                                </td>
                                <td class="sofp-input-cell">
                                  <input
                                    v-if="row.key"
                                    v-model.number="controller.mappedData.value.prior.incomeStatement[row.key]"
                                    type="number"
                                    step="any"
                                    class="form-control price"
                                  />
                                  <input
                                    v-else
                                    type="number"
                                    step="any"
                                    class="form-control price"
                                    placeholder="0.00"
                                  />
                                </td>
                              </template>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <!-- TAB 13: Statement of Changes in Equity (SOCIE) -->
                    <div
                      v-show="controller.activeTab.value === 'socie'"
                      class="xbrl-panel"
                    >
                      <div class="panel-heading-row sofp-header">
                        <h2 class="panel-heading">{{ controller.socieLabels.heading }}</h2>
                        <div class="sofp-badges">
                          <span class="pill">{{ controller.mappedData.value.dei.currency }}</span>
                          <span class="pill">{{ controller.mappedData.value.dei.roundingLevel }}</span>
                        </div>
                      </div>

                      <!-- Render Current Period & Prior Period Matrices -->
                      <div
                        v-for="periodKey in ['current', 'prior'] as const"
                        :key="periodKey"
                        class="socie-period-block"
                      >
                        <div class="socie-period-header">
                          <span class="socie-period-title">
                            {{ controller.socieLabels.period }}:
                            {{
                              periodKey === "current"
                                ? `${controller.mappedData.value.dei.dates.currentStart} to ${controller.mappedData.value.dei.dates.currentEnd}`
                                : `${controller.mappedData.value.dei.dates.priorStart} to ${controller.mappedData.value.dei.dates.priorEnd}`
                            }},
                            {{ controller.mappedData.value.dei.natureOfFS }}
                          </span>
                          <button
                            type="button"
                            class="btn btn-sm btn-outline"
                            @click="controller.toggleSocieColumns()"
                          >
                            {{ controller.socieLabels.showAllCols }}
                          </button>
                        </div>

                        <div class="table-wrap">
                          <table class="sofp-table socie-matrix">
                            <thead>
                              <tr>
                                <th class="sofp-label-col"></th>
                                <th
                                  v-for="col in controller.socieColumns"
                                  :key="col.id"
                                  class="socie-col-header"
                                >
                                  {{ col.label }}
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr
                                v-for="row in controller.socieRows"
                                :key="`${periodKey}-${row.id}`"
                                :class="`row-${row.type}`"
                              >
                                <template v-if="row.type === 'section' || row.type === 'subsection'">
                                  <td
                                    :colspan="controller.socieColumns.length + 1"
                                    class="sofp-section-cell"
                                    :style="{ paddingLeft: row.level ? `${row.level * 18}px` : undefined }"
                                  >
                                    {{ row.label }}
                                  </td>
                                </template>
                                <template v-else>
                                  <td
                                    class="sofp-item-label"
                                    :style="{ paddingLeft: row.level ? `${row.level * 18}px` : undefined }"
                                  >
                                    <span>{{ row.label }}</span>
                                  </td>
                                  <td
                                    v-for="col in controller.socieColumns"
                                    :key="`${periodKey}-${row.id}-${col.id}`"
                                    class="sofp-input-cell"
                                  >
                                    <div class="input-error-wrap">
                                      <input
                                        :value="
                                          controller.getSocieCellValue(periodKey, row, col).toLocaleString('en-MY', {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                          })
                                        "
                                        type="text"
                                        readonly
                                        class="form-control price"
                                        :class="{ 'is-invalid': controller.hasFieldError('socie', row.id) }"
                                        :title="controller.getFieldErrorMessage('socie', row.id)"
                                      />
                                      <span
                                        v-if="controller.hasFieldError('socie', row.id)"
                                        class="field-error-icon"
                                        :title="controller.getFieldErrorMessage('socie', row.id)"
                                      >
                                        !
                                      </span>
                                    </div>
                                  </td>
                                </template>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>

                    <!-- TAB 14: Note - Corporate Info -->
                    <div
                      v-show="controller.activeTab.value === 'note_corporate'"
                      class="xbrl-panel"
                    >
                      <!-- Corporate information [abstract] -->
                      <h2 class="panel-heading">{{ controller.noteCorporateLabels.corpHeading }}</h2>
                      <div class="form-rows">
                        <div class="form-row">
                          <label>{{ controller.noteCorporateLabels.corpInfo }}</label>
                          <div class="text-block-field">
                            <div class="text-block-preview">
                              <span>
                                {{
                                  controller.mappedData.value.explanatory.corporateInfoHtml ? "GENERAL INFORMATION" : ""
                                }}
                              </span>
                              <button
                                type="button"
                                class="btn-inline-edit"
                                @click="controller.toggleTextBlock('corporateInfo')"
                              >
                                {{
                                  controller.editingTextBlocks.value.corporateInfo
                                    ? controller.noteCorporateLabels.done
                                    : controller.noteCorporateLabels.edit
                                }}
                              </button>
                            </div>
                            <textarea
                              v-if="controller.editingTextBlocks.value.corporateInfo"
                              v-model="controller.mappedData.value.explanatory.corporateInfoHtml"
                              class="text-block-textarea"
                              rows="8"
                              placeholder="<p>Enter Corporate Information HTML content...</p>"
                            />
                          </div>
                        </div>
                      </div>

                      <!-- Financial reporting status [abstract] -->
                      <h2 class="panel-heading section-spacer">{{ controller.noteCorporateLabels.statusHeading }}</h2>
                      <div class="form-rows">
                        <div class="form-row">
                          <label>{{ controller.noteCorporateLabels.restatement }}</label>
                          <div class="text-block-field">
                            <div class="text-block-preview">
                              <span>
                                {{
                                  controller.mappedData.value.explanatory.restatementReasonHtml
                                    ? "RESTATEMENT EXPLANATION"
                                    : ""
                                }}
                              </span>
                              <button
                                type="button"
                                class="btn-inline-edit"
                                @click="controller.toggleTextBlock('restatementReason')"
                              >
                                {{
                                  controller.editingTextBlocks.value.restatementReason
                                    ? controller.noteCorporateLabels.done
                                    : controller.noteCorporateLabels.edit
                                }}
                              </button>
                            </div>
                            <textarea
                              v-if="controller.editingTextBlocks.value.restatementReason"
                              v-model="controller.mappedData.value.explanatory.restatementReasonHtml"
                              class="text-block-textarea"
                              rows="6"
                              placeholder="<p>Enter explanation for restatement...</p>"
                            />
                          </div>
                        </div>

                        <div class="form-row">
                          <label>{{ controller.noteCorporateLabels.reclassification }}</label>
                          <div class="text-block-field">
                            <div class="text-block-preview">
                              <span>
                                {{
                                  controller.mappedData.value.explanatory.reclassificationReasonHtml
                                    ? "RECLASSIFICATION EXPLANATION"
                                    : ""
                                }}
                              </span>
                              <button
                                type="button"
                                class="btn-inline-edit"
                                @click="controller.toggleTextBlock('reclassificationReason')"
                              >
                                {{
                                  controller.editingTextBlocks.value.reclassificationReason
                                    ? controller.noteCorporateLabels.done
                                    : controller.noteCorporateLabels.edit
                                }}
                              </button>
                            </div>
                            <textarea
                              v-if="controller.editingTextBlocks.value.reclassificationReason"
                              v-model="controller.mappedData.value.explanatory.reclassificationReasonHtml"
                              class="text-block-textarea"
                              rows="6"
                              placeholder="<p>Enter explanation for reclassification...</p>"
                            />
                          </div>
                        </div>

                        <div class="form-row">
                          <label>{{ controller.noteCorporateLabels.reportingPeriod }}</label>
                          <div class="text-block-field">
                            <div class="text-block-preview">
                              <span>
                                {{
                                  controller.mappedData.value.explanatory.reportingPeriodReasonHtml
                                    ? "REPORTING PERIOD EXPLANATION"
                                    : ""
                                }}
                              </span>
                              <button
                                type="button"
                                class="btn-inline-edit"
                                @click="controller.toggleTextBlock('reportingPeriodReason')"
                              >
                                {{
                                  controller.editingTextBlocks.value.reportingPeriodReason
                                    ? controller.noteCorporateLabels.done
                                    : controller.noteCorporateLabels.edit
                                }}
                              </button>
                            </div>
                            <textarea
                              v-if="controller.editingTextBlocks.value.reportingPeriodReason"
                              v-model="controller.mappedData.value.explanatory.reportingPeriodReasonHtml"
                              class="text-block-textarea"
                              rows="6"
                              placeholder="<p>Enter explanation for longer or shorter reporting period...</p>"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- TAB 15: Note - Accounting Policy -->
                    <div
                      v-show="controller.activeTab.value === 'note_accounting'"
                      class="xbrl-panel"
                    >
                      <div class="form-rows">
                        <div
                          v-for="row in controller.accountingPolicyRows"
                          :key="row.id"
                          class="form-row"
                        >
                          <label>{{ row.label }}</label>
                          <div class="text-block-field">
                            <div class="text-block-preview">
                              <span>
                                {{
                                  row.isPrimary
                                    ? controller.mappedData.value.explanatory.accountingPoliciesHtml
                                      ? row.preview
                                      : ""
                                    : row.preview || ""
                                }}
                              </span>
                              <button
                                type="button"
                                class="btn-inline-edit"
                                @click="controller.toggleTextBlock(row.id)"
                              >
                                {{
                                  controller.editingTextBlocks.value[row.id]
                                    ? controller.noteAccountingLabels.done
                                    : controller.noteAccountingLabels.edit
                                }}
                              </button>
                            </div>

                            <!-- Primary summary block binds directly to XBRL explanatory field -->
                            <textarea
                              v-if="controller.editingTextBlocks.value[row.id] && row.isPrimary"
                              v-model="controller.mappedData.value.explanatory.accountingPoliciesHtml"
                              class="text-block-textarea"
                              rows="8"
                              :placeholder="controller.noteAccountingLabels.placeholder"
                            />
                            <!-- Individual sub-policy blocks -->
                            <textarea
                              v-else-if="controller.editingTextBlocks.value[row.id]"
                              class="text-block-textarea"
                              rows="5"
                              :placeholder="controller.noteAccountingLabels.placeholder"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- TAB 16: Note - Other -->
                    <div
                      v-show="controller.activeTab.value === 'note_other'"
                      class="xbrl-panel"
                    >
                      <div class="form-rows">
                        <div
                          v-for="row in controller.otherNotesRows"
                          :key="row.id"
                          class="form-row"
                        >
                          <label>{{ row.label }}</label>
                          <div class="text-block-field">
                            <div class="text-block-preview">
                              <span>{{ row.preview || "" }}</span>
                              <button
                                type="button"
                                class="btn-inline-edit"
                                @click="controller.toggleTextBlock(row.id)"
                              >
                                {{
                                  controller.editingTextBlocks.value[row.id]
                                    ? controller.noteOtherLabels.done
                                    : controller.noteOtherLabels.edit
                                }}
                              </button>
                            </div>

                            <textarea
                              v-if="controller.editingTextBlocks.value[row.id]"
                              class="text-block-textarea"
                              rows="5"
                              :placeholder="controller.noteOtherLabels.placeholder"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- TAB 17: Note - Issued Capital -->
                    <div
                      v-show="controller.activeTab.value === 'note_issued_capital'"
                      class="xbrl-panel"
                    >
                      <!-- Text Block -->
                      <div class="form-rows">
                        <div class="form-row">
                          <label>{{ controller.noteIssuedCapitalLabels.textBlock }}</label>
                          <div class="text-block-field">
                            <div class="text-block-preview">
                              <span>7 SHARE CAPITAL</span>
                              <button
                                type="button"
                                class="btn-inline-edit"
                                @click="controller.toggleTextBlock('issuedCapital')"
                              >
                                {{
                                  controller.editingTextBlocks.value.issuedCapital
                                    ? controller.noteIssuedCapitalLabels.done
                                    : controller.noteIssuedCapitalLabels.edit
                                }}
                              </button>
                            </div>
                            <textarea
                              v-if="controller.editingTextBlocks.value.issuedCapital"
                              class="text-block-textarea"
                              rows="6"
                              :placeholder="controller.noteIssuedCapitalLabels.placeholder"
                            />
                          </div>
                        </div>
                      </div>

                      <!-- Matrix Header -->
                      <div class="panel-heading-row sofp-header section-spacer">
                        <h2 class="panel-heading">{{ controller.noteIssuedCapitalLabels.heading }}</h2>
                        <div class="sofp-badges">
                          <span class="pill">{{ controller.mappedData.value.dei.currency }}</span>
                          <span class="pill">{{ controller.mappedData.value.dei.roundingLevel }}</span>
                        </div>
                      </div>

                      <div class="socie-period-header">
                        <span class="socie-period-title">
                          {{ controller.noteIssuedCapitalLabels.period }}:
                          {{ controller.mappedData.value.dei.dates.currentStart }} to
                          {{ controller.mappedData.value.dei.dates.currentEnd }},
                          {{ controller.mappedData.value.dei.natureOfFS }}
                        </span>
                        <button
                          type="button"
                          class="btn btn-sm btn-outline"
                          @click="controller.toggleIssuedCapitalColumns()"
                        >
                          {{ controller.noteIssuedCapitalLabels.showAllCols }}
                        </button>
                      </div>

                      <!-- Issued Capital Matrix Table -->
                      <div class="table-wrap">
                        <table class="sofp-table socie-matrix">
                          <thead>
                            <tr>
                              <th class="sofp-label-col">{{ controller.noteIssuedCapitalLabels.components }}</th>
                              <th
                                v-for="col in controller.issuedCapitalColumns"
                                :key="col.id"
                                class="socie-col-header"
                              >
                                {{ col.label }}
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr
                              v-for="row in controller.issuedCapitalRows"
                              :key="row.id"
                              :class="`row-${row.type}`"
                            >
                              <template v-if="row.type === 'section' || row.type === 'subsection'">
                                <td
                                  :colspan="controller.issuedCapitalColumns.length + 1"
                                  class="sofp-section-cell"
                                  :style="{ paddingLeft: row.level ? `${row.level * 18}px` : undefined }"
                                >
                                  {{ row.label }}
                                </td>
                              </template>
                              <template v-else>
                                <td
                                  class="sofp-item-label"
                                  :style="{ paddingLeft: row.level ? `${row.level * 18}px` : undefined }"
                                >
                                  <span>{{ row.label }}</span>
                                </td>
                                <td
                                  v-for="col in controller.issuedCapitalColumns"
                                  :key="`${row.id}-${col.id}`"
                                  class="sofp-input-cell"
                                >
                                  <input
                                    :value="
                                      controller
                                        .getIssuedCapitalCellValue(row, col.id)
                                        .toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                                    "
                                    type="text"
                                    :readonly="col.id === 'total'"
                                    class="form-control price"
                                  />
                                </td>
                              </template>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <!-- TAB 18: Note - Related Party -->
                    <div
                      v-show="controller.activeTab.value === 'note_related_party'"
                      class="xbrl-panel"
                    >
                      <!-- Text Block -->
                      <div class="form-rows">
                        <div class="form-row">
                          <label>{{ controller.noteRelatedPartyLabels.textBlock }}</label>
                          <div class="text-block-field">
                            <div class="text-block-preview">
                              <span>10 AMOUNT DUE TO DIRECTORS</span>
                              <button
                                type="button"
                                class="btn-inline-edit"
                                @click="controller.toggleTextBlock('relatedParty')"
                              >
                                {{
                                  controller.editingTextBlocks.value.relatedParty
                                    ? controller.noteRelatedPartyLabels.done
                                    : controller.noteRelatedPartyLabels.edit
                                }}
                              </button>
                            </div>
                            <textarea
                              v-if="controller.editingTextBlocks.value.relatedParty"
                              class="text-block-textarea"
                              rows="6"
                              :placeholder="controller.noteRelatedPartyLabels.placeholder"
                            />
                          </div>
                        </div>
                      </div>

                      <!-- Matrix Header -->
                      <div class="panel-heading-row sofp-header section-spacer">
                        <h2 class="panel-heading">{{ controller.noteRelatedPartyLabels.heading }}</h2>
                        <div class="sofp-badges">
                          <span class="pill">{{ controller.mappedData.value.dei.currency }}</span>
                          <span class="pill">{{ controller.mappedData.value.dei.roundingLevel }}</span>
                        </div>
                      </div>

                      <div class="socie-period-header">
                        <span class="socie-period-title">
                          {{ controller.noteRelatedPartyLabels.period }}:
                          {{ controller.mappedData.value.dei.dates.currentStart }} to
                          {{ controller.mappedData.value.dei.dates.currentEnd }},
                          {{ controller.mappedData.value.dei.natureOfFS }}
                        </span>
                        <button
                          type="button"
                          class="btn btn-sm btn-outline"
                          @click="controller.toggleRelatedPartyColumns()"
                        >
                          {{ controller.noteRelatedPartyLabels.showAllCols }}
                        </button>
                      </div>

                      <!-- Related Party Matrix Table -->
                      <div class="table-wrap">
                        <table class="sofp-table socie-matrix">
                          <thead>
                            <tr>
                              <th class="sofp-label-col">{{ controller.noteRelatedPartyLabels.components }}</th>
                              <th
                                v-for="col in controller.relatedPartyColumns"
                                :key="col.id"
                                class="socie-col-header"
                              >
                                {{ col.label }}
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr
                              v-for="row in controller.relatedPartyRows"
                              :key="row.id"
                              :class="`row-${row.type}`"
                            >
                              <template v-if="row.type === 'section'">
                                <td
                                  :colspan="controller.relatedPartyColumns.length + 1"
                                  class="sofp-section-cell"
                                >
                                  {{ row.label }}
                                </td>
                              </template>
                              <template v-else>
                                <td class="sofp-item-label">
                                  <div class="sofp-label-inner">
                                    <span>{{ row.label }}</span>
                                  </div>
                                </td>
                                <td
                                  v-for="col in controller.relatedPartyColumns"
                                  :key="`${row.id}-${col.id}`"
                                  class="sofp-input-cell"
                                >
                                  <input
                                    type="number"
                                    step="any"
                                    placeholder="0.00"
                                    :readonly="col.id === 'total'"
                                    class="form-control price"
                                  />
                                </td>
                              </template>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </main>
                </div>
              </div>

              <div class="drawer-footer">
                <div class="cta">
                  {{ controller.cta }}
                </div>
                <div class="action-buttons">
                  <button
                    class="btn btn-danger"
                    :disabled="controller.isGeneratingXBRL.value"
                    @click="controller.onCancelClicked()"
                  >
                    {{ controller.cancelLabel }}
                  </button>
                  <button
                    class="btn btn-submit"
                    :class="{ 'is-loading': controller.isGeneratingXBRL.value }"
                    :disabled="!controller.canProceed || controller.isGeneratingXBRL.value"
                    @click="controller.onProceedClicked()"
                  >
                    {{ controller.proceedLabel }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </Teleport>
  </div>
</template>

<script lang="ts" setup>
  import LoaderPrepare from "@/components/Loaders/Prepare.vue"
  import { GenerateXBRLForFinancialStatementController } from "~/scripts/components/drawers/GenerateXBRLForFinancialStatementController"
  import type { IPropsGenerateXBRLForFS } from "~/scripts/props/PropsGenerateXBRLForFS"

  const props = defineProps<IPropsGenerateXBRLForFS>()

  const emit = defineEmits(["dataMapped"])

  const controller = new GenerateXBRLForFinancialStatementController(props, emit)

  watch(
    () => props,
    (newVal) => {
      controller.setDataFromProps(newVal)
    },
    { deep: true }
  )

  onBeforeUnmount(() => {
    controller.cleanup()
  })

  defineExpose({
    show: controller.show.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Drawers/GenerateXBRLForFinancialStatement" as *;
</style>
