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
            class="drawer-wrapper"
            v-if="controller.isShowing.value"
          >
            <div class="drawer-title">{{ controller.drawerTitle }}</div>
            <div class="drawer-content">
              <div class="xbrl-generator">
                <!-- Standard Toggle (MPERS / MFRS) -->
                <div class="xbrl-toolbar">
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
                    class="btn btn-retry"
                    @click="controller.runOcr()"
                  >
                    {{ controller.retryOcrLabel }}
                  </button>
                </div>

                <!-- OCR Error Banner -->
                <div
                  v-if="controller.ocrError.value"
                  class="alert alert-error"
                >
                  {{ controller.ocrError.value }}
                </div>

                <!-- Validation Summary -->
                <div
                  v-if="controller.validationErrors.value.length"
                  class="alert alert-error"
                >
                  <strong>{{ controller.validationErrorTitle }}</strong>
                  <ul>
                    <li
                      v-for="(err, idx) in controller.validationErrors.value"
                      :key="idx"
                    >
                      {{ err }}
                    </li>
                  </ul>
                </div>

                <!-- State 1: OCR Running -->
                <div
                  v-if="controller.isOcrRunning"
                  class="state-box"
                >
                  <div class="spinner" />
                  <p class="state-title">{{ controller.ocrLoadingTitle }}</p>
                  <p class="state-hint">{{ controller.ocrLoadingHint }}</p>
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
                  class="confirm-form"
                >
                  <nav class="xbrl-tabs">
                    <button
                      v-for="tab in controller.tabs"
                      :key="tab.id"
                      type="button"
                      class="tab-btn"
                      :class="{ active: controller.activeTab.value === tab.id }"
                      @click="controller.setActiveTab(tab.id)"
                    >
                      {{ tab.label }}
                    </button>
                  </nav>

                  <!-- Tab: Entity & DEI -->
                  <div
                    v-show="controller.activeTab.value === 'dei'"
                    class="form-grid"
                  >
                    <div class="field">
                      <label>{{ controller.deiLabels.entityName }}</label>
                      <input
                        v-model="controller.mappedData.value.dei.entityName"
                        type="text"
                      />
                    </div>
                    <div class="field">
                      <label>{{ controller.deiLabels.newRegNo }}</label>
                      <input
                        v-model="controller.mappedData.value.dei.newRegNo"
                        type="text"
                      />
                    </div>
                    <div class="field">
                      <label>{{ controller.deiLabels.oldRegNo }}</label>
                      <input
                        v-model="controller.mappedData.value.dei.oldRegNo"
                        type="text"
                      />
                    </div>
                    <div class="field">
                      <label>{{ controller.deiLabels.msicCode }}</label>
                      <input
                        v-model="controller.mappedData.value.dei.msicCode"
                        type="text"
                      />
                    </div>
                    <div class="field">
                      <label>{{ controller.deiLabels.currentStart }}</label>
                      <input
                        v-model="controller.mappedData.value.dei.dates.currentStart"
                        type="date"
                      />
                    </div>
                    <div class="field">
                      <label>{{ controller.deiLabels.currentEnd }}</label>
                      <input
                        v-model="controller.mappedData.value.dei.dates.currentEnd"
                        type="date"
                      />
                    </div>
                    <div class="field">
                      <label>{{ controller.deiLabels.priorStart }}</label>
                      <input
                        v-model="controller.mappedData.value.dei.dates.priorStart"
                        type="date"
                      />
                    </div>
                    <div class="field">
                      <label>{{ controller.deiLabels.priorEnd }}</label>
                      <input
                        v-model="controller.mappedData.value.dei.dates.priorEnd"
                        type="date"
                      />
                    </div>
                    <div class="field">
                      <label>{{ controller.deiLabels.employees }}</label>
                      <input
                        v-model.number="controller.mappedData.value.dei.numberOfEmployees"
                        type="number"
                        min="0"
                      />
                    </div>
                    <div class="field">
                      <label>{{ controller.deiLabels.rounding }}</label>
                      <select v-model="controller.mappedData.value.dei.roundingLevel">
                        <option value="Actuals">Actuals (RM)</option>
                        <option value="Thousands">Thousands (RM'000)</option>
                      </select>
                    </div>
                  </div>

                  <!-- Tab: Balance Sheet -->
                  <div v-show="controller.activeTab.value === 'bs'">
                    <div class="status-badges">
                      <span
                        class="badge"
                        :class="controller.isCurrentBalanced ? 'badge-ok' : 'badge-warn'"
                      >
                        {{ controller.currentBalanceLabel }}
                      </span>
                      <span
                        class="badge"
                        :class="controller.isPriorBalanced ? 'badge-ok' : 'badge-warn'"
                      >
                        {{ controller.priorBalanceLabel }}
                      </span>
                    </div>

                    <div class="table-wrap">
                      <table class="comparison-table">
                        <thead>
                          <tr>
                            <th>{{ controller.lineItemHeader }}</th>
                            <th>{{ controller.mappedData.value.dei.dates.currentEnd || "Current" }}</th>
                            <th>{{ controller.mappedData.value.dei.dates.priorEnd || "Prior" }}</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr
                            v-for="row in controller.balanceSheetRows"
                            :key="row.key"
                          >
                            <td :class="{ 'row-total': row.bold }">{{ row.label }}</td>
                            <td>
                              <input
                                v-model.number="controller.mappedData.value.current.balanceSheet[row.key]"
                                type="number"
                                step="any"
                              />
                            </td>
                            <td>
                              <input
                                v-model.number="controller.mappedData.value.prior.balanceSheet[row.key]"
                                type="number"
                                step="any"
                              />
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <!-- Tab: Income Statement -->
                  <div
                    v-show="controller.activeTab.value === 'is'"
                    class="table-wrap"
                  >
                    <table class="comparison-table">
                      <thead>
                        <tr>
                          <th>{{ controller.lineItemHeader }}</th>
                          <th>{{ controller.mappedData.value.dei.dates.currentEnd || "Current" }}</th>
                          <th>{{ controller.mappedData.value.dei.dates.priorEnd || "Prior" }}</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          v-for="row in controller.incomeStatementRows"
                          :key="row.key"
                        >
                          <td :class="{ 'row-total': row.bold }">{{ row.label }}</td>
                          <td>
                            <input
                              v-model.number="controller.mappedData.value.current.incomeStatement[row.key]"
                              type="number"
                              step="any"
                            />
                          </td>
                          <td>
                            <input
                              v-model.number="controller.mappedData.value.prior.incomeStatement[row.key]"
                              type="number"
                              step="any"
                            />
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <!-- Tab: Director & Auditor -->
                  <div
                    v-show="controller.activeTab.value === 'signers'"
                    class="form-grid"
                  >
                    <h3 class="section-heading">{{ controller.signerLabels.directorHeading }}</h3>
                    <div class="field">
                      <label>{{ controller.signerLabels.directorName }}</label>
                      <input
                        v-model="controller.mappedData.value.director.name"
                        type="text"
                      />
                    </div>
                    <div class="field">
                      <label>{{ controller.signerLabels.idType }}</label>
                      <select v-model="controller.mappedData.value.director.idType">
                        <option value="MyKad">MyKad</option>
                        <option value="Passport">Passport</option>
                      </select>
                    </div>
                    <div class="field">
                      <label>{{ controller.signerLabels.idNumber }}</label>
                      <input
                        v-model="controller.mappedData.value.director.idNumber"
                        type="text"
                      />
                    </div>

                    <h3 class="section-heading">{{ controller.signerLabels.auditorHeading }}</h3>
                    <div class="field">
                      <label>{{ controller.signerLabels.firmName }}</label>
                      <input
                        v-model="controller.mappedData.value.auditor.firmName"
                        type="text"
                      />
                    </div>
                    <div class="field">
                      <label>{{ controller.signerLabels.firmRegNo }}</label>
                      <input
                        v-model="controller.mappedData.value.auditor.firmRegNumber"
                        type="text"
                      />
                    </div>
                    <div class="field">
                      <label>{{ controller.signerLabels.auditorName }}</label>
                      <input
                        v-model="controller.mappedData.value.auditor.auditorName"
                        type="text"
                      />
                    </div>
                    <div class="field">
                      <label>{{ controller.signerLabels.licenseNo }}</label>
                      <input
                        v-model="controller.mappedData.value.auditor.licenseNumber"
                        type="text"
                      />
                    </div>
                    <div class="field">
                      <label>{{ controller.signerLabels.opinionType }}</label>
                      <select v-model="controller.mappedData.value.auditor.opinionType">
                        <option value="Unmodified opinion">Unmodified opinion</option>
                        <option value="Qualified opinion">Qualified opinion</option>
                        <option value="Adverse opinion">Adverse opinion</option>
                        <option value="Disclaimer of opinion">Disclaimer of opinion</option>
                      </select>
                    </div>
                    <div class="field">
                      <label>{{ controller.signerLabels.reportDate }}</label>
                      <input
                        v-model="controller.mappedData.value.auditor.dateOfReport"
                        type="date"
                      />
                    </div>
                  </div>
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
