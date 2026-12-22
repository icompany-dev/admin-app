<template>
  <div id="drawers-user-detail">
    <Teleport to="body">
      <div
        class="drawer drawer-user-details"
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
              <div class="user-detail-container">
                <div class="user-profile-image">
                  <template v-if="controller.hasProfileImage">
                    <div
                      class="overlay"
                      :class="{ hidden: controller.isProfileImageEnlarged.value }"
                      @click="controller.onEnlargeProfileImageClicked()"
                    >
                      <i class="fa-regular fa-magnifying-glass-plus" />
                    </div>
                    <Teleport
                      to="body"
                      :disabled="!controller.isProfileImageEnlarged.value"
                    >
                      <div
                        class="image-wrapper"
                        :class="{ enlarged: controller.isProfileImageEnlarged.value }"
                        @click.self="controller.onMinimizeProfileImageClicked()"
                      >
                        <img :src="controller.profileImage" />
                      </div>
                    </Teleport>
                  </template>
                  <template v-if="!controller.hasProfileImage">
                    <i class="fa-solid fa-user" />
                  </template>
                </div>
                <div class="user-details">
                  <table>
                    <tbody>
                      <tr>
                        <td colspan="2">
                          <div class="form-group">
                            <div class="label required">{{ controller.nameLabel }}</div>
                            <div class="name-salutation">
                              <select
                                class="form-control"
                                v-model="controller.userDetail.value.salutation"
                              >
                                <option disabled></option>
                                <option
                                  v-for="(opt, i) in controller.salutationOptions"
                                  :value="opt.value"
                                >
                                  {{ opt.label }}
                                </option>
                              </select>
                              <input
                                type="text"
                                class="form-control"
                                v-model="controller.user.value.name"
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td colspan="2">
                          <div class="form-group">
                            <div class="label">{{ controller.displayNameLabel }}</div>
                            <input
                              type="text"
                              class="form-control"
                              v-model="controller.user.value.displayName"
                            />
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="form-group">
                            <div class="label">{{ controller.emailLabel }}</div>
                            <input
                              type="text"
                              class="form-control email"
                              v-model="controller.user.value.email"
                            />
                            <div class="verified-field">
                              <label class="switch switch-sm">
                                <input
                                  type="checkbox"
                                  v-model="controller.isVerifiedEmail.value"
                                  :disabled="controller.isUpdatingEmailVerifiedAt.value"
                                  @change="controller.updateEmailVerified()"
                                />
                                <span class="slider round" />
                              </label>
                              <span>{{ controller.emailVerifiedLabel }}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div class="form-group">
                            <div class="label">{{ controller.phoneLabel }}</div>
                            <input
                              type="text"
                              class="form-control"
                              v-model="controller.user.value.phone"
                            />
                            <div class="verified-field">
                              <label class="switch switch-sm">
                                <input
                                  type="checkbox"
                                  v-model="controller.isVerifiedPhone.value"
                                  :disabled="controller.isUpdatingPhoneVerifiedAt.value"
                                  @change="controller.updatePhoneVerified()"
                                />
                                <span class="slider round" />
                              </label>
                              <span>{{ controller.phoneVerifiedLabel }}</span>
                            </div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="form-group">
                            <div class="label">{{ controller.identificationLabel }}</div>
                            <div class="input-group">
                              <select
                                class="form-control"
                                v-model="controller.userDetail.value.identificationType"
                              >
                                <option
                                  value=""
                                  disabled
                                ></option>
                                <option value="ic">MyKad</option>
                                <option value="passport">Passport</option>
                              </select>
                              <input
                                type="text"
                                class="form-control"
                                v-model="controller.userDetail.value.identification"
                              />
                            </div>
                            <div class="verified-field">
                              <label class="switch switch-sm">
                                <input
                                  type="checkbox"
                                  v-model="controller.userDetail.value.identificationVerified"
                                />
                                <span class="slider round" />
                              </label>
                              <span>{{ controller.identificationVerifiedLabel }}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div class="form-group">
                            <div class="label">{{ controller.altIdentificationLabel }}</div>
                            <input
                              type="text"
                              class="form-control"
                              v-model="controller.userDetail.value.altIdentification"
                            />
                          </div>
                        </td>
                      </tr>
                      <tr v-if="!controller.isIdentificationMyKad">
                        <td>
                          <div class="form-group">
                            <div class="label">{{ controller.passportExpiryLabel }}</div>
                            <input
                              type="date"
                              class="form-control"
                              v-model="controller.userDetail.value.passportExpiryDate"
                            />
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="form-group">
                            <div class="label">{{ controller.identificationDocFrontLabel }}</div>
                            <div class="input-group">
                              <template v-if="controller.hasIdentificationFront">
                                <template v-if="!controller.isIdentificationFileUrlPdf">
                                  <Teleport
                                    to="body"
                                    :disabled="!controller.isIdentificationFileEnlarged.value"
                                  >
                                    <div
                                      :class="
                                        controller.isIdentificationFileEnlarged.value ? 'image-wrapper enlarged' : ''
                                      "
                                      @click.self="controller.onMinimizeIdentificationFileClicked()"
                                    >
                                      <img
                                        :src="controller.identificationFileUrl"
                                        @click="controller.onEnlargeIdentificationFileClicked()"
                                      />
                                    </div>
                                  </Teleport>
                                </template>
                                <template v-if="controller.isIdentificationFileUrlPdf">
                                  <PdfViewer
                                    :company-id="''"
                                    :pdf-url="controller.identificationFileUrl"
                                    :filename="controller.identificationDocFrontLabel"
                                    :show-action-tray="false"
                                  />
                                </template>
                              </template>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div class="form-group">
                            <div class="label">{{ controller.identificationDocBackLabel }}</div>
                            <div class="input-group">
                              <template v-if="controller.hasIdentificationBack">
                                <template v-if="!controller.isAltIdentificationFileUrlPdf">
                                  <Teleport
                                    to="body"
                                    :disabled="!controller.isAltIdentificationFileEnlarged.value"
                                  >
                                    <div
                                      :class="
                                        controller.isAltIdentificationFileEnlarged.value ? 'image-wrapper enlarged' : ''
                                      "
                                      @click.self="controller.onMinimizeAltIdentificationFileClicked()"
                                    >
                                      <img
                                        :src="controller.altIdentificationFileUrl"
                                        @click="controller.onEnlargeAltIdentificationFileClicked()"
                                      />
                                    </div>
                                  </Teleport>
                                </template>
                                <template v-if="controller.isAltIdentificationFileUrlPdf">
                                  <PdfViewer
                                    :company-id="''"
                                    :pdf-url="controller.altIdentificationFileUrl"
                                    :filename="controller.identificationDocBackLabel"
                                    :show-action-tray="false"
                                  />
                                </template>
                              </template>
                            </div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="form-group">
                            <div class="label required">{{ controller.raceLabel }}</div>
                            <select
                              class="form-control"
                              v-model="controller.userDetail.value.race"
                            >
                              <option disabled></option>
                              <option
                                v-for="(race, i) in controller.raceOptions"
                                :value="race.value"
                              >
                                {{ race.label }}
                              </option>
                            </select>
                            <template v-if="controller.isShowOtherRace">
                              <input
                                type="text"
                                class="form-control"
                                v-model="controller.userDetail.value.customRace"
                                placeholder="Please Specify"
                              />
                            </template>
                          </div>
                        </td>
                        <td>
                          <div class="form-group">
                            <div class="label required">{{ controller.genderLabel }}</div>
                            <div class="multi-checkboxes">
                              <div class="form-check">
                                <input
                                  type="checkbox"
                                  :checked="controller.isMale"
                                  @click="controller.onGenderClicked('male')"
                                />
                                <span
                                  class="gender-label"
                                  :class="{ selected: controller.isMale }"
                                >
                                  {{ controller.maleLabel }}
                                </span>
                              </div>
                              <div class="form-check">
                                <input
                                  type="checkbox"
                                  :checked="controller.isFemale"
                                  @click="controller.onGenderClicked('female')"
                                />
                                <span
                                  class="gender-label"
                                  :class="{ selected: controller.isFemale }"
                                >
                                  {{ controller.femaleLabel }}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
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
                    :disabled="!controller.user.value.canUpdate()"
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
  import PdfViewer from "../DocumentViewers/PdfViewer.vue"
  import { UserDetailController } from "~/scripts/components/drawers/UserDetailController"
  import type { IPropsDrawerUserDetail } from "~/scripts/props/PropsDrawerUserDetail"

  const props = defineProps<IPropsDrawerUserDetail>()

  const emit = defineEmits(["updated", "close"])

  const controller = new UserDetailController(props, emit)

  watch(
    () => props,
    (newVal) => {
      controller.setDataFromProps(newVal)
    },
    { deep: true }
  )
</script>

<style lang="scss">
  @use "~/assets/scss/components/Drawers/UserDetail" as *;
</style>
