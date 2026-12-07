<template>
  <div id="user-profile-drawer">
    <Teleport to="body">
      <div
        class="drawer drawer-user-profile"
        :class="{ show: controller.isShowing.value }"
        @click.self="controller.hide()"
      >
        <Transition name="slide-left-leave-right">
          <div
            class="drawer-wrapper user-profile"
            :class="controller.getDrawerClass()"
          >
            <div
              class="profile-drawer"
              ref="drawerContentRef"
            >
              <div class="user-profile-header">
                <!-- <div
          class="option preferences"
          :class="{ 'is-active': controller.isTabActive(UserProfileTab.Preferences) }"
          v-keyboard-click
          @click="controller.onClickTab(UserProfileTab.Preferences)"
        >
          {{ controller.preferencesLabel() }}
        </div> -->
                <div
                  class="option portfolio"
                  :class="{ 'is-active': controller.isTabActive(UserProfileTab.Portfolio) }"
                  v-keyboard-click
                  @click="controller.onClickTab(UserProfileTab.Portfolio)"
                >
                  {{ controller.portfolioLabel() }}
                </div>
                <div
                  class="option profile"
                  :class="{ 'is-active': controller.isTabActive(UserProfileTab.Profile) }"
                  v-keyboard-click
                  @click="controller.onClickTab(UserProfileTab.Profile)"
                >
                  {{ controller.profileLabel() }}
                </div>
              </div>

              <div class="user-content preference-wrapper">
                <!-- <UserPreferences :user="controller.currentUser.value" /> -->
              </div>
              <div class="user-content portfolio-wrapper">
                <!-- <UserPortfolio /> -->
              </div>
              <div class="user-content profile-wrapper">
                <UserProfile
                  ref="userProfileRef"
                  :user="controller.currentUser.value"
                  @cancel="controller.closeDrawer()"
                  @close="controller.closeDrawer()"
                />
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </Teleport>
    <DiscardChangesPopup
      ref="discardPopupRef"
      @discard="controller.onDiscardChanges()"
    />
  </div>
</template>

<script setup lang="ts">
  // import UserPreferences from "../Users/UserPreferences.vue"
  import { User } from "~/scripts/models/User"
  import UserPortfolio from "../Users/UserPortfolio.vue"
  import UserProfile from "./UserProfile.vue"
  // import DiscardChangesPopup from "../Popups/DiscardChangesPopup.vue"
  import { UserProfileController } from "~/scripts/components/drawers/UserProfileController"
  import { UserProfileTab } from "~/scripts/constants/UserProfile"

  const props = defineProps({
    user: {
      type: User,
      required: true,
    },
  })

  const emit = defineEmits(["drawerOpen", "drawerClosed"])
  const controller = new UserProfileController(emit)

  const drawerContentRef = ref(null)
  const userProfileRef = ref(null)
  const discardPopupRef = ref(null)

  watch(
    () => props.user,
    (newVal) => {
      controller.setUser(newVal)
    },
    { immediate: true }
  )

  watch(
    drawerContentRef,
    (newVal) => {
      controller.setDrawerContentRef(newVal)
    },
    { immediate: true }
  )

  watch(
    userProfileRef,
    (newVal) => {
      controller.setUserProfileRef(newVal)
    },
    { immediate: true }
  )

  watch(discardPopupRef, (newVal) => {
    controller.setDiscardPopupRef(newVal)
  })

  watch(
    () => controller.eventManager.isShowUserProfilePostEKYC,
    (newVal) => {
      controller.handleEventManagerChanges()
    },
    { deep: true, immediate: true }
  )

  watch(
    () => controller.eventManager.isShowUserProfile,
    (newVal) => {
      controller.handleEventManagerOpenProfileDrawer()
    },
    { deep: true, immediate: true }
  )

  watch(
    () => controller.eventManager.isShowUserPortfolio,
    (newVal) => {
      controller.handleEventManagerOpenPortfolioDrawer()
    },
    { deep: true, immediate: true }
  )

  watch(
    () => controller.eventManager.isShowUserPreferences,
    (newVal) => {
      controller.handleEventManagerOpenPreferencesDrawer()
    },
    { deep: true, immediate: true }
  )

  // Event listener section
  const onKeydown = controller.onKeydown.bind(controller)

  onMounted(() => {
    document.addEventListener("keydown", onKeydown)
  })

  onUnmounted(() => {
    document.removeEventListener("keydown", onKeydown)
  })

  defineExpose({
    open: controller.openDrawer.bind(controller),
    close: controller.closeDrawer.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Users/UserProfileDrawer" as *;
</style>
