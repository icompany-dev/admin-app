<template>
  <div id="drawers-apply-extension-of-time">
    <Teleport to="body">
      <div
        class="drawer drawer-apply-eot"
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
              <div class="eot-container">
                <div class="financial-period-details">
                  <div class="financial-period-detail">
                    <span class="label">Financial Year Start Date</span>
                    <span class="detail">{{ controller.formatDate(controller.fyeStartDate.value) }}</span>
                  </div>
                  <div class="financial-period-detail">
                    <span class="label">Financial Year End Date</span>
                    <span class="detail">{{ controller.formatDate(controller.fyeEndDate.value) }}</span>
                  </div>
                  <div class="financial-period-detail">
                    <span class="label">Circulation Date of Financial Statements</span>
                    <span class="detail">{{ controller.formatDate(controller.circulationDate) }}</span>
                  </div>
                  <div class="financial-period-detail">
                    <span class="label">Last Date of Lodgement of Financial Statements</span>
                    <span class="detail">{{ controller.formatDate(controller.lastDateToLodge) }}</span>
                  </div>
                </div>
                <div class="extension-application-details">
                  <div class="extension-application-detail">
                    <span class="label">Type of Submission</span>
                    <span class="detail">EA5B - Extension of Time to Lodge Financial Statements and Reports</span>
                  </div>
                  <div class="extension-application-detail">
                    <span class="label">Proposed Date of Lodgement</span>
                    <span class="detail">{{ controller.formatDate(controller.proposedDateForExtension) }}</span>
                  </div>
                  <div class="extension-application-detail">
                    <span class="label">Reason for Application</span>
                    <span class="detail">
                      <select
                        class="form-control"
                        v-model="controller.selectedReason.value"
                      >
                        <option disabled></option>
                        <option
                          v-for="(opt, i) in controller.reasonOptions"
                          :value="opt.value"
                        >
                          {{ opt.label }}
                        </option>
                      </select>
                    </span>
                  </div>
                </div>
                <div class="additional-configuration">
                  <div class="form-check">
                    <input
                      type="checkbox"
                      class="form-check-input"
                      v-model="controller.isCreatePaymentOrder.value"
                    />
                    <span
                      class="check-label"
                      :class="{ selected: controller.isCreatePaymentOrder.value }"
                    >
                      Create Payment Order after generate
                    </span>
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
                    @click="controller.onCancelClicked()"
                  >
                    {{ controller.cancelLabel }}
                  </button>
                  <button
                    class="btn btn-submit"
                    :class="{ 'is-loading': controller.isSubmitting.value }"
                    :disabled="!controller.canProceed"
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
    <SendPaymentNotice
      ref="sendPaymentNoticeRef"
      v-bind="controller.sendPaymentNoticeProps"
    />
  </div>
</template>

<script lang="ts" setup>
  import SendPaymentNotice from "@/components/Popups/SendPaymentNotice.vue"
  import { ApplyExtensionOfTimeController } from "~/scripts/components/drawers/ApplyExtensionOfTimeController"
  import type { IPropsApplyExtensionOfTime } from "~/scripts/props/PropsApplyExtensionOfTime"

  const props = defineProps<IPropsApplyExtensionOfTime>()

  const emit = defineEmits(["close", "documentDownloaded"])

  const sendPaymentNoticeRef = ref(null)

  const controller = new ApplyExtensionOfTimeController(props, emit)

  watch(
    () => props,
    (newVal) => {
      controller.setDataFromProps(newVal)
    },
    { deep: true }
  )

  watch(
    sendPaymentNoticeRef,
    (newVal) => {
      controller.setSendPaymentNoticeRef(newVal)
    },
    { immediate: true }
  )

  defineExpose({
    show: controller.show.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Drawers/ApplyExtensionOfTime" as *;
</style>
