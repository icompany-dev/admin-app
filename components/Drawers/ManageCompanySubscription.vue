<template>
  <div id="drawers-manage-company-subscription">
    <Teleport to="body">
      <div
        class="drawer drawer-manage-subscription"
        :class="{ show: controller.isShowing.value }"
        @click.self="controller.hide()"
      >
        <Transition name="slide-left-leave-right">
          <div
            class="drawer-wrapper"
            v-id="controller.isShowing.value"
          >
            <div class="drawer-title">{{ controller.drawerTitle }}</div>
            <div class="drawer-content">
              <div class="subscription-container">
                <div class="company-name">
                  {{ controller.company.value.getFullName() }}
                </div>
                <div
                  class="subscription-status"
                  :class="controller.subscriptionStatusClass"
                >
                  {{ controller.subscriptionStatusLabel }}: {{ controller.subscriptionStatus }}
                </div>
                <div
                  class="subscription-dates"
                  :class="controller.subscriptionStatusClass"
                >
                  <div class="subscription-date">
                    <b>{{ controller.from }}</b>
                    <br />
                    <span class="date">{{ controller.subscriptionStartDateString }}</span>
                  </div>
                  <div class="arrow">
                    <i class="fa-solid fa-arrow-right" />
                  </div>
                  <div class="subscription-date">
                    <b>{{ controller.ends }}</b>
                    <br />
                    <template v-if="!controller.isEditing.value">
                      <span class="date">{{ controller.subscriptionEndDateString }}</span>
                      <span
                        class="clickable edit"
                        @click="controller.onEditClicked()"
                      >
                        <i class="fa-regular fa-edit" />
                      </span>
                    </template>
                    <template v-if="controller.isEditing.value">
                      <input
                        type="date"
                        class="form-control"
                        v-model="controller.subscriptionEndDate.value"
                      />
                      <span
                        class="clickable cancel"
                        @click="controller.onCancelEditClicked()"
                      >
                        <i class="fa-regular fa-xmark" />
                      </span>
                    </template>
                  </div>
                </div>
                <!-- <div
                  class="action-details"
                  v-html="controller.editAction"
                /> -->
              </div>
              <div class="drawer-footer">
                <div class="cta">
                  {{ controller.cta }}
                </div>
                <div class="action-buttons">
                  <button
                    class="btn btn-danger"
                    :disabled="controller.isSubmitting.value"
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
  </div>
</template>

<script lang="ts" setup>
  import { ManageCompanySubscriptionController } from "~/scripts/components/drawers/ManageCompanySubscriptionController"
  import type { IPropsManageCompanySubscription } from "~/scripts/props/PropsManageCompanySubscription"

  const props = defineProps<IPropsManageCompanySubscription>()

  const emit = defineEmits(["updated"])

  const controller = new ManageCompanySubscriptionController(props, emit)

  watch(
    () => props,
    (newVal) => {
      controller.setDataFromProps(newVal)
    },
    { deep: true }
  )

  defineExpose({
    show: controller.show.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Drawers/ManageCompanySubscription" as *;
</style>
