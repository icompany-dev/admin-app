<template>
  <div id="drawers-add-new-shareholder">
    <Teleport to="body">
      <div
        class="drawer drawer-add-new-shareholder"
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
              <div class="new-shareholder-container">
                <table>
                  <tbody>
                    <tr>
                      <td>{{ controller.typeLabel }}</td>
                      <td>:</td>
                      <td>
                        <select
                          class="form-control"
                          v-model="controller.shareholder.value.type"
                        >
                          <option disabled></option>
                          <option
                            v-for="(opt, id) in controller.typeOptions"
                            :value="opt.value"
                          >
                            {{ opt.label }}
                          </option>
                        </select>
                      </td>
                    </tr>
                    <tr>
                      <td>{{ controller.nameLabel }}</td>
                      <td>:</td>
                      <td>
                        <template v-if="!controller.isCorporate">
                          <input
                            type="text"
                            class="form-control"
                            v-model="controller.name.value"
                          />
                        </template>
                        <template v-if="controller.isCorporate">
                          <div class="input-group name">
                            <input
                              type="text"
                              class="form-control"
                              v-model="controller.repCompanyName.value"
                              @change="controller.onRepCompanyNameChanged()"
                            />
                            <select
                              class="form-control"
                              v-model="controller.repCompanyNameType.value"
                            >
                              <option disabled></option>
                              <option
                                v-for="(opt, id) in controller.nameTypeOptions"
                                :value="opt.value"
                              >
                                {{ opt.label }}
                              </option>
                            </select>
                          </div>
                        </template>
                      </td>
                    </tr>
                    <TransitionGroup name="fade">
                      <tr v-if="controller.isCorporate">
                        <td>{{ controller.registrationNumberLabel }}</td>
                        <td>:</td>
                        <td>
                          <input
                            type="text"
                            class="form-control"
                            v-model="controller.repCompanyRegistrationNumberNew.value"
                          />
                          (
                          <input
                            type="text"
                            class="form-control"
                            v-model="controller.repCompanyRegistrationNumberOld.value"
                          />
                          )
                          <div
                            class="instruction-notes"
                            v-html="controller.registrationNumberInstructions"
                          />
                        </td>
                      </tr>
                      <tr v-if="controller.isCorporate">
                        <td>{{ controller.corporateBodyShareholdingCategoryLabel }}</td>
                        <td>:</td>
                        <td>
                          <select
                            class="form-control"
                            v-model="controller.shareholder.value.companyShareholdingCategory"
                          >
                            <option disabled></option>
                            <option
                              v-for="(opt, id) in controller.shareholdingCategoryOptions"
                              :value="opt.value"
                            >
                              {{ opt.label }}
                            </option>
                          </select>
                        </td>
                      </tr>
                    </TransitionGroup>
                    <tr>
                      <td>{{ controller.numberOfOrdinarySharesLabel }}</td>
                      <td>:</td>
                      <td>
                        <input
                          type="number"
                          class="form-control"
                          v-model="controller.shareholder.value.ordinaryShares"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td>{{ controller.numberOfPreferenceSharesLabel }}</td>
                      <td>:</td>
                      <td>
                        <input
                          type="number"
                          class="form-control"
                          v-model="controller.shareholder.value.preferenceShares"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td>{{ controller.shareholdingCategoryLabel }}</td>
                      <td>:</td>
                      <td>
                        <select
                          class="form-control"
                          v-model="controller.shareholder.value.shareholdingCategory"
                        >
                          <option disabled></option>
                          <option
                            v-for="(opt, id) in controller.shareholdingCategoryOptions"
                            :value="opt.value"
                          >
                            {{ opt.label }}
                          </option>
                        </select>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div class="account-details-title">
                  {{ controller.accountDetailsLabel }}
                </div>
                <table>
                  <tbody>
                    <Transition name="fade">
                      <tr>
                        <td>{{ controller.corporateRepNameLabel }}</td>
                        <td>:</td>
                        <td>
                          <input
                            type="text"
                            class="form-control"
                            v-model="controller.name.value"
                          />
                        </td>
                      </tr>
                    </Transition>
                    <tr>
                      <td>{{ controller.emailLabel }}</td>
                      <td>:</td>
                      <td>
                        <input
                          type="text"
                          class="form-control email"
                          v-model="controller.email.value"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td>{{ controller.passwordLabel }}</td>
                      <td>:</td>
                      <td>
                        <input
                          type="text"
                          class="form-control password"
                          v-model="controller.defaultPassword.value"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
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
                    :disabled="!controller.canProceed || controller.isSubmitting.value"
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
    <SendEmail
      ref="sendEmailRef"
      v-bind="controller.sendEmailProps"
    />
  </div>
</template>

<script lang="ts" setup>
  import SendEmail from "./SendEmail.vue"
  import { AddNewShareholderController } from "~/scripts/components/drawers/AddNewShareholderController"
  import type { IPropsAddNewShareholder } from "~/scripts/props/PropsAddNewShareholder"

  const props = defineProps<IPropsAddNewShareholder>()

  const emit = defineEmits(["newShareholder"])

  const sendEmailRef = ref(null)

  const controller = new AddNewShareholderController(props, emit)

  watch(
    () => props,
    (newVal) => {
      controller.setDataFromProps(newVal)
    },
    { deep: true }
  )

  watch(
    sendEmailRef,
    (newVal) => {
      controller.setSendEmailRef(newVal)
    },
    { immediate: true }
  )

  defineExpose({
    show: controller.show.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Drawers/AddNewShareholder" as *;
</style>
