<template>
  <div
    id="companies-assigned-secretary"
    class="human-details"
  >
    <div class="human-detail name">
      <template v-if="!controller.isEditingData.value">
        {{ controller.assignedSecretary.value.name }}
      </template>
      <template v-if="controller.isEditingData.value">
        <input
          type="text"
          class="form-control"
          v-model="controller.assignedSecretary.value.name"
          placeholder="Secretary Name"
        />
      </template>
    </div>
    <div class="human-detail">
      <i class="fa-regular fa-id-card" />
      <div class="identification-group">
        <template v-if="!controller.isEditingData.value">
          {{ controller.identificationType }} {{ controller.assignedSecretary.value.identificationNumber }}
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
  </div>
</template>

<script lang="ts" setup>
  import CopyValue from "../Buttons/CopyValue.vue"
  import { AssignedSecretaryController } from "~/scripts/components/companies/AssignedSecretaryController"
  import type { IPropsCompanyAssignedSecretary } from "~/scripts/props/PropsCompanyAssignedSecretary"

  const props = defineProps<IPropsCompanyAssignedSecretary>()

  const emit = defineEmits([])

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
