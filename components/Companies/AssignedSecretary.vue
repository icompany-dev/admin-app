<template>
  <div
    id="companies-assigned-secretary"
    class="human-details"
    :class="{ 'edit-mode': controller.isEditingData.value }"
  >
    <div class="human-detail name">
      <template v-if="!controller.isEditingData.value">
        {{ controller.assignedSecretary.value.name }}
        <CopyValue :value="controller.assignedSecretary.value.name" />
        <span
          class="action-clickable edit"
          @click="controller.onEditClicked()"
        >
          <i class="fa-regular fa-edit" />
        </span>
      </template>
      <template v-if="controller.isEditingData.value">
        <input
          type="text"
          class="form-control"
          v-model="controller.assignedSecretary.value.name"
          placeholder="Secretary Name"
        />
        <span
          class="action-clickable cancel"
          v-if="!controller.isUpdating.value"
          @click="controller.onCancelEdit()"
        >
          <i class="fa-regular fa-xmark" />
        </span>
        <span
          class="action-clickable save"
          v-if="!controller.isUpdating.value"
          @click="controller.onSaveClicked()"
        >
          <i class="fa-regular fa-save" />
        </span>
        <span
          class="action-clickable process"
          v-if="controller.isUpdating.value"
        >
          <i class="fa-regular fa-spin fa-spinner" />
        </span>
      </template>
    </div>
    <div class="human-detail">
      <i class="fa-regular fa-id-card" />
      <div class="identification-group">
        <template v-if="!controller.isEditingData.value">
          {{ controller.identificationType }}
          {{ controller.assignedSecretary.value.identificationNumber }}
          <CopyValue :value="controller.assignedSecretary.value.identificationNumber" />
        </template>
        <template v-if="controller.isEditingData.value">
          <div class="identification-input-group">
            <select
              class="form-control"
              v-model="controller.assignedSecretary.value.identificationType"
            >
              <option disabled></option>
              <option value="ic">MyKad</option>
              <option value="passport">Passport</option>
            </select>
            <input
              type="text"
              class="form-control"
              v-model="controller.assignedSecretary.value.identificationNumber"
            />
          </div>
        </template>
      </div>
    </div>
    <div class="human-detail">
      <i class="fa-regular fa-file-certificate" />
      <div class="identification-group">
        <template v-if="!controller.isEditingData.value">
          {{ controller.assignedSecretary.value.licenseNumber }}
          <span
            class="license-badge"
            :class="controller.assignedSecretary.value.licenseType.toLowerCase()"
          >
            {{ controller.licenseType }}
          </span>
          <CopyValue :value="controller.assignedSecretary.value.licenseNumber" />
        </template>
        <template v-if="controller.isEditingData.value">
          <div class="identification-input-group">
            <select
              class="form-control"
              v-model="controller.assignedSecretary.value.licenseType"
            >
              <option disabled></option>
              <option
                v-for="(opt, i) in controller.licenseOptions"
                :value="opt.value"
              >
                {{ opt.label }}
              </option>
            </select>
            <input
              type="text"
              class="form-control"
              v-model="controller.assignedSecretary.value.licenseNumber"
            />
          </div>
        </template>
      </div>
    </div>
    <div class="human-detail">
      <i class="fa-regular fa-envelope-ribbon" />
      <template v-if="!controller.isEditingData.value">
        SSM PC No: &nbsp;
        {{ controller.assignedSecretary.value.ssmPccNumber }}
        <CopyValue :value="controller.assignedSecretary.value.ssmPccNumber" />
      </template>
      <template v-if="controller.isEditingData.value">
        <input
          type="text"
          class="form-control"
          v-model="controller.assignedSecretary.value.ssmPccNumber"
        />
      </template>
    </div>
    <div class="human-detail">
      <i class="fa-regular fa-briefcase" />
      <template v-if="!controller.isEditingData.value">
        {{ controller.assignedSecretary.value.firmName.toUpperCase() }}
        <CopyValue :value="controller.assignedSecretary.value.firmName.toUpperCase()" />
      </template>
      <template v-if="controller.isEditingData.value">
        <input
          type="text"
          class="form-control text-capitalize"
          v-model="controller.assignedSecretary.value.firmName"
        />
      </template>
    </div>
    <div class="human-detail">
      <i class="fa-regular fa-user" />
      <template v-if="!controller.isEditingData.value">
        {{ controller.assignedSecretary.value.race.toUpperCase() }}
        <CopyValue :value="controller.assignedSecretary.value.race.toUpperCase()" />
      </template>
      <template v-if="controller.isEditingData.value">
        <input
          type="text"
          class="form-control"
          v-model="controller.assignedSecretary.value.race"
        />
      </template>
    </div>
    <div class="human-detail">
      <i class="fa-regular fa-venus-mars" />
      <template v-if="!controller.isEditingData.value">
        {{ controller.assignedSecretary.value.gender.toUpperCase() }}
        <CopyValue :value="controller.assignedSecretary.value.gender.toUpperCase()" />
      </template>
      <template v-if="controller.isEditingData.value">
        <input
          type="text"
          class="form-control"
          v-model="controller.assignedSecretary.value.gender"
        />
      </template>
    </div>
    <div class="human-detail align-start">
      <i class="fa-regular fa-home" />
      <template v-if="!controller.isEditingData.value">
        <div class="address-container">
          <template v-for="addressPart in controller.addressParts">
            {{ addressPart.toUpperCase() }}
            <CopyValue :value="addressPart.toUpperCase()" />
            <br />
          </template>
        </div>
      </template>
      <AddressInput
        v-if="controller.isEditingData.value"
        ref="businessAddressRef"
        :location="controller.addressLocation"
        :is-disabled="!controller.isEditingData.value"
        @updateAddressLine1="controller.onAddressLine1Updated($event)"
        @updateAddressLine2="controller.onAddressLine2Updated($event)"
        @updateAddressLine3="controller.onAddressLine3Updated($event)"
        @updatePostcode="controller.onAddressPostcodeUpdated($event)"
        @updateCity="controller.onAddressCityUpdated($event)"
        @updateState="controller.onAddressStateUpdated($event)"
        @updateCountry="controller.onAddressCountryUpdated($event)"
      />
    </div>
    <div class="human-detail">
      <i class="fa-regular fa-calendar-circle-user" />
      <div class="identification-group">
        <template v-if="!controller.isEditingData.value">
          Date of Appointment:&nbsp;{{ controller.formattedDateOfAppointment }}
          <CopyValue :value="controller.formattedDateOfAppointment" />
        </template>
        <template v-if="controller.isEditingData.value">
          <input
            type="date"
            class="form-control"
            v-model="controller.dateOfAppointment.value"
          />
        </template>
      </div>
    </div>
    <div class="human-detail">
      <i class="fa-regular fa-cake-candles" />
      <div class="identification-group">
        <template v-if="!controller.isEditingData.value">
          {{ controller.formattedDateOfBirth }}
          <CopyValue :value="controller.formattedDateOfBirth" />
        </template>
        <template v-if="controller.isEditingData.value">
          <input
            type="date"
            class="form-control"
            v-model="controller.dateOfBirth.value"
          />
        </template>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import AddressInput from "../Forms/AddressInput.vue"
  import CopyValue from "../Buttons/CopyValue.vue"
  import { AssignedSecretaryController } from "~/scripts/components/companies/AssignedSecretaryController"
  import type { IPropsCompanyAssignedSecretary } from "~/scripts/props/PropsCompanyAssignedSecretary"

  const props = defineProps<IPropsCompanyAssignedSecretary>()

  const emit = defineEmits(["updated"])

  const controller = new AssignedSecretaryController(props, emit)

  watch(
    () => props,
    (newVal) => {
      controller.setDataFromProps(newVal)
    },
    { deep: true }
  )
</script>

<style lang="scss">
  @use "~/assets/scss/components/Companies/AssignedSecretary" as *;
</style>
