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
                <table class="new-shareholder-details">
                  <tbody>
                    <tr>
                      <td>
                        {{ controller.typeLabel }}
                        <span class="required"></span>
                      </td>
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
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td>
                        {{ controller.nameLabel }}
                        <span class="required"></span>
                      </td>
                      <td>:</td>
                      <td colspan="4">
                        <template v-if="!controller.isCorporate">
                          <input
                            type="text"
                            class="form-control"
                            v-model="controller.name.value"
                            :placeholder="controller.namePlaceholder"
                          />
                        </template>
                        <template v-if="controller.isCorporate">
                          <div class="input-group name">
                            <input
                              type="text"
                              class="form-control corp-name"
                              v-model="controller.repCompanyName.value"
                              :placeholder="controller.namePlaceholder"
                              @change="controller.onRepCompanyNameChanged()"
                            />
                            <select
                              class="form-control corp-name-type"
                              :class="controller.repCompanyNameType.value === '' ? 'placeholder' : ''"
                              v-model="controller.repCompanyNameType.value"
                            >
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
                      <tr
                        v-if="controller.isCorporate"
                        class="corporate-entity"
                      >
                        <td>{{ controller.registrationNumberLabel }}</td>
                        <td>:</td>
                        <td>
                          <input
                            type="text"
                            class="form-control"
                            :placeholder="controller.registrationNumberNewPlaceholder"
                            v-model="controller.repCompanyRegistrationNumberNew.value"
                            @change="controller.onRepCompanyRegistrationNumberNewChanged()"
                          />
                        </td>
                        <td>
                          <div class="old-reg-no">
                            (
                            <input
                              type="text"
                              class="form-control"
                              :placeholder="controller.registrationNumberOldPlaceholder"
                              v-model="controller.repCompanyRegistrationNumberOld.value"
                              @change="controller.onRepCompanyRegistrationNumberOldChanged()"
                            />
                            )
                          </div>
                        </td>
                        <td></td>
                        <td></td>
                      </tr>
                      <tr
                        v-if="controller.isCorporate"
                        class="corporate-entity"
                      >
                        <td></td>
                        <td></td>
                        <td colspan="4">
                          <div
                            class="instruction-notes"
                            v-html="controller.registrationNumberInstructions"
                          />
                        </td>
                      </tr>
                      <tr
                        v-if="controller.isCorporate"
                        class="corporate-entity"
                      >
                        <td>{{ controller.corporateBodyShareholdingCategoryLabel }}</td>
                        <td>:</td>
                        <td colspan="4">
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
                      <td>
                        {{ controller.numberOfOrdinarySharesLabel }}
                        <span class="required"></span>
                      </td>
                      <td>:</td>
                      <td>
                        <input
                          type="number"
                          class="form-control"
                          v-model="controller.shareholder.value.ordinaryShares"
                        />
                      </td>
                      <td>
                        {{ controller.numberOfPreferenceSharesLabel }}
                        <span class="required"></span>
                      </td>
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
                      <td colspan="4">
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
                    <tr>
                      <td>
                        {{ controller.dateOfAppointmentLabel }}
                        <span class="required"></span>
                      </td>
                      <td>:</td>
                      <td>
                        <input
                          type="date"
                          class="form-control"
                          v-model="controller.dateOfAppointment.value"
                          @change="controller.onDateOfAppointmentChanged()"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div class="account-details-title">
                  {{ controller.accountDetailsLabel }}
                </div>
                <table class="new-shareholder-details account-details">
                  <tbody>
                    <Transition name="fade">
                      <tr v-if="controller.isCorporate">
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
                      <td>
                        {{ controller.emailLabel }}
                        <span class="required"></span>
                      </td>
                      <td>:</td>
                      <td>
                        <input
                          type="text"
                          class="form-control email"
                          :placeholder="controller.emailPlaceholder"
                          v-model="controller.email.value"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td>
                        {{ controller.passwordLabel }}
                        <span class="required"></span>
                      </td>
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
                <div class="form-check">
                  <input
                    type="checkbox"
                    class="form-check-input"
                    v-model="controller.isEmailShareholderOnComplete.value"
                  />
                  <span
                    class="label"
                    :class="{ selected: controller.isEmailShareholderOnComplete.value }"
                  >
                    {{ controller.sendEmailOnCompleteLabel }}
                  </span>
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
