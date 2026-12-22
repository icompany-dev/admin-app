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
                    <div class="no-profile-image">
                      <i class="fa-solid fa-user" />
                    </div>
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
                                class="form-control salutation"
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
                                class="form-control user-name"
                                v-model="controller.user.value.name"
                              />
                            </div>
                          </div>
                        </td>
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
                        <td colspan="2">
                          <div class="form-group">
                            <div class="label required">{{ controller.emailLabel }}</div>
                            <input
                              type="text"
                              class="form-control email"
                              v-model="controller.user.value.email"
                            />
                          </div>
                        </td>
                        <td colspan="2">
                          <div class="form-group">
                            <div class="label required">{{ controller.phoneLabel }}</div>
                            <input
                              type="text"
                              class="form-control"
                              v-model="controller.user.value.phone"
                            />
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td colspan="2">
                          <div class="form-group">
                            <div class="label required">{{ controller.identificationLabel }}</div>
                            <div class="identification-input-group">
                              <select
                                class="form-control type"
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
                                class="form-control identification"
                                v-model="controller.userDetail.value.identification"
                              />
                            </div>
                            <div class="verified-field">
                              <label class="switch switch-sm">
                                <input
                                  type="checkbox"
                                  :checked="controller.userDetail.value.identificationVerified"
                                  @click="
                                    controller.userDetail.value.identificationVerified =
                                      !controller.userDetail.value.identificationVerified
                                  "
                                />
                                <span class="slider round" />
                              </label>
                              <span
                                class="verified-label"
                                :class="controller.userDetail.value.identificationVerified ? 'verified' : 'unverified'"
                              >
                                {{ controller.identificationVerifiedLabel }}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td colspan="2">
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
                      </tr>

                      <tr>
                        <td colspan="2">
                          <div class="form-group">
                            <div class="label">{{ controller.altIdentificationLabel }}</div>
                            <input
                              type="text"
                              class="form-control"
                              v-model="controller.userDetail.value.altIdentification"
                            />
                          </div>
                        </td>
                        <td colspan="2">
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

                      <tr>
                        <td
                          colspan="2"
                          rowspan="2"
                        >
                          <div class="form-group">
                            <div class="label required">{{ controller.identificationDocFrontLabel }}</div>
                            <div class="identification-file">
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
                                  <Teleport
                                    to="body"
                                    :disabled="!controller.isIdentificationFileEnlarged.value"
                                  >
                                    <div
                                      class="image-wrapper pdf-wrapper"
                                      :class="{ enlarged: controller.isIdentificationFileEnlarged.value }"
                                      @click.self="controller.onMinimizeIdentificationFileClicked()"
                                    >
                                      <div
                                        class="pdf-pages"
                                        @click="
                                          !controller.isIdentificationFileEnlarged.value &&
                                          controller.onEnlargeIdentificationFileClicked()
                                        "
                                      >
                                        <canvas
                                          v-for="pageNum in controller.identificationFileNumberOfPages.value"
                                          :key="`front-pdf-${pageNum}`"
                                          :ref="
                                            (el) =>
                                              controller.setIdentificationFilePageCanvas(
                                                pageNum,
                                                el as HTMLCanvasElement | null
                                              )
                                          "
                                        />
                                      </div>
                                    </div>
                                  </Teleport>
                                </template>
                              </template>
                            </div>
                          </div>
                        </td>
                        <td colspan="2">
                          <div class="form-group">
                            <span class="label required">{{ controller.addressLabel }}</span>
                            <AddressInput
                              ref="businessAddressRef"
                              :location="controller.userAddress"
                              @updateAddressLine1="controller.onUpdateAddressLine1($event)"
                              @updateAddressLine2="controller.onUpdateAddressLine2($event)"
                              @updateAddressLine3="controller.onUpdateAddressLine3($event)"
                              @updateState="controller.onUpdateState($event)"
                              @updateCity="controller.onUpdateCity($event)"
                              @updatePostcode="controller.onUpdatePostcode($event)"
                              @updateCountry="controller.onUpdateCountry($event)"
                            />
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="form-group">
                            <span class="label">{{ controller.dateOfBirthLabel }}</span>
                            <input
                              type="date"
                              class="form-control date"
                              v-model="controller.userDetail.value.dateOfBirth"
                            />
                          </div>
                        </td>
                        <td>
                          <div class="form-group">
                            <span class="label required">{{ controller.citizenshipLabel }}</span>
                            <input
                              type="text"
                              class="form-control citizenship"
                              v-model="controller.userDetail.value.citizenship"
                            />
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td colspan="2">
                          <div
                            class="form-group"
                            v-if="controller.isIdentificationMyKad"
                          >
                            <div class="label required">{{ controller.identificationDocBackLabel }}</div>
                            <div class="identification-file">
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
                                  <Teleport
                                    to="body"
                                    :disabled="!controller.isAltIdentificationFileEnlarged.value"
                                  >
                                    <div
                                      class="image-wrapper pdf-wrapper"
                                      :class="{ enlarged: controller.isAltIdentificationFileEnlarged.value }"
                                      @click.self="controller.onMinimizeAltIdentificationFileClicked()"
                                    >
                                      <div
                                        class="pdf-pages"
                                        @click="
                                          !controller.isAltIdentificationFileEnlarged.value &&
                                          controller.onEnlargeAltIdentificationFileClicked()
                                        "
                                      >
                                        <canvas
                                          v-for="pageNum in controller.altIdentificationFileNumberOfPages.value"
                                          :key="`back-pdf-${pageNum}`"
                                          :ref="
                                            (el) =>
                                              controller.setAltIdentificationFilePageCanvas(
                                                pageNum,
                                                el as HTMLCanvasElement | null
                                              )
                                          "
                                        />
                                      </div>
                                    </div>
                                  </Teleport>
                                </template>
                              </template>
                            </div>
                          </div>
                          <div
                            class="form-group"
                            v-if="!controller.isIdentificationMyKad"
                          >
                            <div class="label required">{{ controller.passportExpiryLabel }}</div>
                            <input
                              type="date"
                              class="form-control date"
                              v-model="controller.userDetail.value.passportExpiryDate"
                            />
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
  import AddressInput from "../Forms/AddressInput.vue"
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

  watch(
    () => controller.isShowing.value,
    async (isShowing) => {
      if (isShowing) {
        await nextTick()
        await controller.renderExistingPdfs()
      }
    }
  )

  defineExpose({
    show: controller.show.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Drawers/UserDetail" as *;
</style>
