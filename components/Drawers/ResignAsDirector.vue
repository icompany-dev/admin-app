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
                  <div
                    ref="documentContainerRef"
                    class="document-content"
                  >
                    <Teleport
                      to="body"
                      :disabled="!controller.isDocumentEnlarged.value"
                    >
                      <div
                        class="resignation-document-wrapper"
                        :style="controller.containerStyle.value"
                        :class="controller.isDocumentEnlarged.value ? 'drawer-document-view show' : ''"
                        @click.self="controller.onMagnifyingGlassClicked()"
                      >
                        <div
                          v-if="!controller.isDocumentEnlarged.value"
                          class="magnifying-glass"
                          @click="controller.onMagnifyingGlassClicked()"
                        >
                          <i
                            class="fa-regular"
                            :class="
                              controller.isDocumentEnlarged.value
                                ? 'fa-magnifying-glass-minus'
                                : 'fa-magnifying-glass-plus'
                            "
                          />
                        </div>
                        <NoticeOfResignation
                          ref="noticeRef"
                          :company-id="controller.companyId.value"
                          :director-id="controller.director.value.id"
                          :show-watermark="false"
                          :watermark-text="''"
                          :is-in-preview-mode="false"
                        />
                      </div>
                    </Teleport>
                  </div>
                  <div class="document-details">
                    <table>
                      <tbody>
                        <tr>
                          <td>{{ controller.signatureLabel }}</td>
                          <td>:</td>
                          <td>
                            <div class="form-check-group">
                              <div class="form-check">
                                <input
                                  type="checkbox"
                                  class="form-check-input"
                                  :disabled="!controller.canIncludeSignature"
                                  :checked="controller.includeSignature.value"
                                  @click="controller.onIncludeSignatureClicked()"
                                />
                                <div
                                  class="label"
                                  :class="{ selected: controller.includeSignature.value }"
                                >
                                  Yes
                                </div>
                              </div>
                              <div class="form-check">
                                <input
                                  type="checkbox"
                                  class="form-check-input"
                                  :disabled="!controller.canIncludeSignature"
                                  :checked="!controller.includeSignature.value"
                                  @click="controller.onIncludeSignatureClicked()"
                                />
                                <div
                                  class="label"
                                  :class="{ selected: !controller.includeSignature.value }"
                                >
                                  No
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td>{{ controller.documentDateLabel }}</td>
                          <td>:</td>
                          <td>
                            <input
                              type="date"
                              class="form-control date"
                              v-model="controller.documentDate.value"
                              @change="controller.onDocumentDateChanged()"
                            />
                          </td>
                        </tr>
                        <tr>
                          <td>{{ controller.effectiveDateLabel }}</td>
                          <td>:</td>
                          <td>
                            <input
                              type="date"
                              class="form-control date"
                              v-model="controller.effectiveDate.value"
                            />
                          </td>
                        </tr>
                        <tr>
                          <td colspan="3">
                            <div class="form-check">
                              <input
                                type="checkbox"
                                class="form-check-input"
                                v-model="controller.isNotifyViaEmail.value"
                              />
                              <div
                                class="label"
                                :class="{ selected: controller.isNotifyViaEmail.value }"
                              >
                                {{ controller.notifyViaEmailCompleted }}
                              </div>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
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
                    :disabled="controller.isUpdating.value"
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

  const emit = defineEmits(["removed", "sendEmail"])

  const noticeRef = ref(null)
  const documentContainerRef = ref(null)
  const documentRef = ref(null)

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

  watch(
    documentContainerRef,
    (newVal) => {
      controller.setDocumentContainerRef(newVal)
    },
    { immediate: true }
  )

  watch(
    documentRef,
    (newVal) => {
      controller.setDocumentRef(newVal)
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
