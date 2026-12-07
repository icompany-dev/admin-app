<template>
  <div id="popups-update-user-access-role">
    <Popup
      ref="popupRef"
      v-bind="controller.popupProps"
    >
      <template #content>
        <div class="action user-access-roles-contact-details">
          <div class="form-group">
            <label>{{ controller.nameLabel }}</label>
            <span><b>:</b></span>
            <span>{{ controller.name }}</span>
          </div>
          <div class="form-group">
            <label>{{ controller.emailLabel }}</label>
            <span><b>:</b></span>
            <span>{{ controller.email }}</span>
          </div>
          <div class="form-group form-check">
            <input
              type="checkbox"
              class="form-check-input"
              v-model="controller.userAccessRole.value.canUseToken"
            />
            <span v-html="controller.canUseTokenLabel" />
          </div>
          <div class="form-group form-check">
            <input
              type="checkbox"
              class="form-check-input"
              v-model="controller.userAccessRole.value.canSignOnBehalf"
            />
            <div class="item">
              <span v-html="controller.canSignOnBehalfLabel" />
              <Transition name="fade">
                <div
                  v-if="controller.userAccessRole.value.canSignOnBehalf"
                  class="sign-lists"
                >
                  <div
                    class="sign-option form-check"
                    v-for="(option, i) in controller.optionsToSignOnBehalf"
                  >
                    <input
                      type="checkbox"
                      v-if="!option.isDisabled"
                      :checked="option.isSelected"
                      @click="controller.onSignOptionClicked(option)"
                    />
                    <span :class="{ 'sign-option-title': option.isDisabled }">{{ option.label }}</span>
                  </div>
                </div>
              </Transition>
            </div>
          </div>
        </div>
      </template>
      <template #actionButtons>
        <button
          class="btn btn-danger"
          v-keyboard-click
          @click="controller.onCancelClicked()"
        >
          {{ controller.cancelLabel }}
        </button>
        <button
          class="btn btn-submit"
          :class="{ 'is-loading': controller.isSubmitting.value }"
          :disabled="controller.isSubmitting.value || !controller.canProceed"
          v-keyboard-click
          @click="controller.onProceedClicked()"
        >
          {{ controller.proceedLabel }}
        </button>
      </template>
    </Popup>
  </div>
</template>

<script lang="ts" setup>
  import Popup from "./Popup.vue"
  import { UpdateUserAccessRoleController } from "~/scripts/components/popups/UpdateUserAccessRoleController"
  import { EmitMessages } from "~/scripts/constants/EmitMessages"
  import { UserAccessRole } from "~/scripts/models/UserAccessRole"

  const props = defineProps({
    companyId: {
      type: String,
      required: true,
    },
    userAccessRole: {
      type: UserAccessRole,
      required: true,
    },
  })

  const emit = defineEmits([EmitMessages.BACK, "updated"])

  const popupRef = ref(null)

  const controller = new UpdateUserAccessRoleController(props.userAccessRole, props.companyId, emit)

  // watch(
  //   () => props.userAccessRole,
  //   (newVal) => {
  //     controller.setUserAccessRole(newVal)
  //   },
  //   { deep: true }
  // )

  watch(
    () => props.companyId,
    (newVal) => {
      controller.setCompanyId(newVal)
    }
  )

  watch(
    popupRef,
    (newVal) => {
      if (newVal) {
        controller.setPopupRef(newVal)
      }
    },
    { immediate: true }
  )

  defineExpose({
    show: controller.show.bind(controller),
    setUserAccessRole: controller.setUserAccessRole.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Popups/UpdateUserAccessRole" as *;
</style>
