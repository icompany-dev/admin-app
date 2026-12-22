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
