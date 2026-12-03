<template>
  <div
    id="user-profile"
    ref="userProfileRef"
    :class="{ 'is-readonly': !controller.isInEditMode.value }"
  >
    <div class="profile-image-wrapper">
      <div
        class="profile-image-upload"
        :class="{ 'is-dragging': controller.isDraggingImage.value }"
        @dragenter="controller.handleDragEnter"
        @dragover="controller.handleDragOver"
        @dragleave="controller.handleDragLeave"
        @drop="controller.handleDrop"
        v-keyboard-click
        @click="controller.onClickSelectImage()"
      >
        <ProfileImage
          :has-profile-image="controller.hasProfileImage()"
          :image-url="controller.getProfileImageUrl()"
        />
        <div class="upload-overlay">
          <i
            v-if="controller.isUploadingImage.value"
            class="fa-solid fa-spinner fa-spin"
          ></i>
          <i
            v-else
            class="fa-solid fa-camera"
          ></i>
          <span class="upload-text">
            {{ controller.hasProfileImage() ? controller.changeImageLabel() : controller.uploadImageLabel() }}
          </span>
        </div>
      </div>
      <input
        ref="fileInputRef"
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        class="file-input-hidden"
        @change="controller.handleFileInputChange"
      />
      <div
        v-if="controller.imageUploadError.value"
        class="image-upload-error"
      >
        {{ controller.imageUploadError.value }}
      </div>
      <input
        class="display-name"
        type="text"
        :placeholder="controller.displayNamePlaceholder()"
        v-model="controller.displayNameInput.value"
      />
    </div>

    <div class="user-profile-content">
      <div class="label">{{ controller.nameLabel() }}:</div>
      <div
        class="content-container"
        :class="{ 'split-content-sm-lg': controller.isShowSalutation.value }"
      >
        <Transition name="fade">
          <div
            class="salutation-container"
            v-if="controller.isShowSalutation.value"
          >
            <span v-if="!controller.isInEditMode.value">
              {{ controller.selectedSalutationName.toUpperCase() }}
            </span>
            <template v-if="controller.isInEditMode.value">
              <SearchableDropdown
                v-if="!controller.isShowCustomSalutation"
                :options="controller.salutationOptions"
                :selected-item-name="controller.selectedSalutationName"
                :label-key="'label'"
                :value-key="'value'"
                :is-searchable="false"
                @selected="controller.onSalutationSelected($event)"
              />
              <input
                v-if="controller.isShowCustomSalutation"
                type="text"
                class="form-control"
                placeholder="e.g. Puan"
                v-model="controller.customSalutation.value"
              />
              <i
                class="fa-solid fa-xmark cancel"
                @click="controller.onCancelSalutationClicked()"
              />
            </template>
          </div>
        </Transition>
        <div class="content">
          {{ controller.currentUser.name }}
        </div>
      </div>

      <Transition name="fade">
        <div
          v-if="!controller.isShowSalutation.value"
          class="action-link"
          @click="controller.onAddSalutationClicked()"
        >
          {{ controller.addSalutationLabel() }}
        </div>
      </Transition>
    </div>

    <div class="user-profile-content-split">
      <div class="user-profile-content">
        <div class="label">{{ controller.identificationLabel() }}:</div>
        <div class="content">
          {{ controller.currentUser.detail?.identification }}
        </div>
      </div>
      <div class="user-profile-content">
        <div class="label">{{ controller.raceLabel() }}:</div>
        <div
          v-if="!controller.canUpdateRace()"
          class="content"
        >
          {{ controller.currentUser.detail?.customRace || controller.currentUser.detail?.race }}
        </div>
        <select
          v-else
          class="race-select"
          v-model="controller.raceInput.value"
        >
          <option
            v-for="option in controller.getRaceOptions()"
            :key="option.value"
            :value="option.value"
            :disabled="option.disabled"
          >
            {{ option.label }}
          </option>
        </select>
      </div>
      <div
        v-if="controller.canUpdateRace() && controller.isOthersRaceSelected()"
        class="user-profile-content"
      >
        <div class="label">{{ controller.customRaceLabel() }}:</div>
        <input
          class="race-input"
          type="text"
          v-model="controller.customRaceInput.value"
        />
      </div>
    </div>

    <div class="user-profile-content-split">
      <div class="user-profile-content">
        <div class="label">{{ controller.registeredEmailLabel() }}:</div>
        <input
          type="text"
          class="form-control email"
          v-model="controller.registeredEmail.value"
          @change="controller.onChangedRegisteredEmailAddress()"
        />

        <TransitionGroup name="fade">
          <div
            class="action-link"
            v-if="!controller.isShowAltEmail.value"
            @click="controller.onAddAlternativeEmailClicked()"
          >
            {{ controller.addOtherEmailLabel() }}
          </div>
          <div
            v-if="controller.isShowAltEmail.value"
            class="label"
          >
            {{ controller.otherEmailLabel() }}:
          </div>
          <div
            class="input-group"
            v-if="controller.isShowAltEmail.value"
          >
            <input
              type="text"
              class="form-control email"
              v-model="controller.altEmail.value"
            />
            <i
              class="fa-solid fa-xmark cancel"
              @click="controller.onCancelAddAlternativeEmailClicked()"
            />
          </div>
        </TransitionGroup>
      </div>

      <div class="user-profile-content">
        <div class="label">{{ controller.mobileNumberLabel() }}:</div>
        <input
          type="text"
          class="form-control email"
          v-model="controller.registeredPhone.value"
        />

        <TransitionGroup name="fade">
          <div
            class="action-link"
            v-if="!controller.isShowAltPhone.value"
            @click="controller.onAddAlternativePhoneClicked()"
          >
            {{ controller.addOtherMobileNumberLabel() }}
          </div>
          <div
            v-if="controller.isShowAltPhone.value"
            class="label"
          >
            {{ controller.otherMobileNumberLabel() }}:
          </div>
          <div
            class="input-group"
            v-if="controller.isShowAltPhone.value"
          >
            <input
              type="text"
              class="form-control"
              v-model="controller.altPhone.value"
            />
            <i
              class="fa-solid fa-xmark cancel"
              @click="controller.onCancelAddAlternativePhoneClicked()"
            />
          </div>
        </TransitionGroup>
      </div>
    </div>

    <div class="user-profile-content">
      <div class="label">
        {{ controller.addressLabel() }}
      </div>
      <AddressInput
        v-if="controller.isLocationSet.value"
        :location="controller.userLocation.value"
        :is-disabled="!controller.isInEditMode.value"
        @updateAddressLine1="controller.onUpdateAddressLine1($event)"
        @updateAddressLine2="controller.onUpdateAddressLine2($event)"
        @updatePostcode="controller.onUpdatePostcode($event)"
        @updateCity="controller.onUpdateCity($event)"
        @updateOtherCity="controller.onUpdateOtherCity($event)"
        @updateState="controller.onUpdateState($event)"
        @updateOtherState="controller.onUpdateOtherState($event)"
        @updateCountry="controller.onUpdateCountry($event)"
        @updateOtherCountry="controller.onUpdateOtherCountry($event)"
      />
      <div class="important-notes">
        <ul>
          <li v-for="note in controller.importantNotes()">
            {{ note }}
          </li>
        </ul>
      </div>
      <div class="form-check">
        <input
          type="checkbox"
          v-model="controller.isDeliveryAddress.value"
          :disabled="!controller.isInEditMode.value"
          @change="controller.onChangedDeliveryAddressCheck()"
        />
        <div class="label">{{ controller.deliveryAddressLabel() }}</div>
      </div>
    </div>

    <!-- <div class="responsibility-wrapper">
      <ResponsibilityStatement
        :statement="controller.statementCopywriting()"
        :require-acknowledgement="false"
      />
      <div
        class="action-link"
        v-keyboard-click
        @click="controller.toggleViewMoreStatement()"
      >
        {{ controller.learnMoreStatementLabel() }}
      </div>
    </div> -->

    <div class="action-buttons">
      <button
        class="btn btn-danger"
        v-keyboard-click
        @click="controller.onCancelSave()"
      >
        {{ controller.cancelLabel() }}
      </button>
      <button
        class="btn btn-submit"
        v-keyboard-click
        @click="controller.saveProfile()"
        :class="{ 'is-loading': controller.isSaving.value || controller.isUploadingImage.value }"
        :disabled="controller.isSaving.value || controller.isUploadingImage.value"
      >
        {{ controller.proceedLabel() }}
      </button>
    </div>
    <Teleport to="body">
      <!-- <RegisteredEmailPhoneChanged
        ref="registeredEmailPhoneChangedRef"
        :is-email-changed="controller.hasRegisteredEmailChanged"
        :is-phone-changed="controller.hasRegisteredPhoneChanged"
        @proceed="controller.onConfirmChangeRegisteredDetails()"
      /> -->
      <!-- <WarningDeliveryAddressRequired
        ref="deliveryAddressRequiredRef"
        @proceed="controller.onProceedDeliveryAddressRequired()"
      /> -->
    </Teleport>
  </div>
</template>

<script setup lang="ts">
  import ProfileImage from "../Users/ProfileImage.vue"
  import AddressInput from "../Forms/AddressInput.vue"
  // import RegisteredEmailPhoneChanged from "../Popups/RegisteredEmailPhoneChanged.vue"
  // import ResponsibilityStatement from "../ResponsibilityStatements/ResponsibilityStatement.vue"
  import SearchableDropdown from "@/components/Forms/SearchableDropdown.vue"
  // import WarningDeliveryAddressRequired from "../Popups/WarningDeliveryAddressRequired.vue"
  import { User } from "~/scripts/models/User"
  import { EmitMessages } from "~/scripts/constants/EmitMessages"
  import { UserProfileController } from "~/scripts/components/users/UserProfileController"

  const props = defineProps({
    user: {
      type: User,
      required: true,
    },
  })

  const emit = defineEmits([EmitMessages.CANCEL, EmitMessages.CLOSE])

  const controller = new UserProfileController(props.user, emit)

  const registeredEmailPhoneChangedRef = ref(null)
  const deliveryAddressRequiredRef = ref(null)
  const fileInputRef: Ref<HTMLInputElement | null> = ref(null)
  const userProfileRef: Ref<HTMLDivElement | null> = ref(null)

  // Event listener section
  const handleKeydown = controller.handleKeydown.bind(controller)
  const handleDoubleClicked = controller.handleDoubleClicked.bind(controller)

  onMounted(() => {
    window.addEventListener("keydown", handleKeydown)
    if (userProfileRef.value) {
      userProfileRef.value.addEventListener("dblclick", handleDoubleClicked)
    }
  })

  onBeforeUnmount(() => {
    window.removeEventListener("keydown", handleKeydown)
    if (userProfileRef.value) {
      userProfileRef.value.removeEventListener("dblclick", handleDoubleClicked)
    }
  })

  watch(
    () => props.user,
    (newVal) => {
      controller.setUser(newVal)
    }
  )

  watch(
    fileInputRef,
    (newVal) => {
      controller.setFileInput(newVal)
    },
    { immediate: true }
  )

  watch(
    registeredEmailPhoneChangedRef,
    (newVal) => {
      controller.setRegisteredEmailPhoneChangedRef(newVal)
    },
    { immediate: true }
  )

  watch(
    deliveryAddressRequiredRef,
    (newVal) => {
      controller.setDeliveryAddressRequiredRef(newVal)
    },
    { immediate: true }
  )

  defineExpose({
    saveProfile: controller.saveProfile.bind(controller),
    onCancelSave: controller.onCancelSave.bind(controller),
    isSaving: controller.isSaving,
    saveError: controller.saveError,
    hasUnsavedChanges: controller.hasUnsavedChanges.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Users/UserProfile" as *;
</style>
