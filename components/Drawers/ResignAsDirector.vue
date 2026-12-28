<template>
  <div id="drawers-resign-as-director">
    <Teleport to="body">
      <div
        class="drawer drawer-resign-as-director"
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
              <div class="resignation-container">
                <div class="document-container">
                  <NoticeOfResignation
                    ref="noticeRef"
                    :company-id="controller.companyId.value"
                    :director-id="controller.director.value.id"
                    :show-watermark="false"
                    :watermark-text="''"
                    :is-in-preview-mode="false"
                  />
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
                    :class="{ 'is-loading': controller.isUpdating.value }"
                    :disabled="!controller.canProceed || controller.isUpdating.value"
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
  import NoticeOfResignation from "../LegalDocuments/NoticeOfResignation.vue"
  import { ResignAsDirectorController } from "~/scripts/components/drawers/ResignAsDirectorController"
  import type { IPropsResignAsDirector } from "~/scripts/props/PropsResignAsDirector"

  const props = defineProps<IPropsResignAsDirector>()

  const emit = defineEmits(["completed", "sendEmail"])

  const noticeRef = ref(null)

  const controller = new ResignAsDirectorController(props, emit)

  watch(
    () => props,
    (newVal) => {
      controller.setDataFromProps(newVal)
    },
    { deep: true }
  )

  watch(
    noticeRef,
    (newVal) => {
      controller.setNoticeRef(newVal)
    },
    { immediate: true }
  )

  defineExpose({
    show: controller.show.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Drawers/ResignAsDirector" as *;
</style>
