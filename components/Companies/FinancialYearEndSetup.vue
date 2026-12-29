<template>
  <div id="companies-financial-year-end-setup">
    <div class="fye-container">
      <div class="fye-label">{{ controller.firstFyeLabel }}</div>
      <div class="fye-date">
        {{ controller.firstFYE }}
      </div>
      <div class="circulation">
        <b>{{ controller.circulationDateLabel }}:</b>
        <br />
        {{ controller.circulationDateForFirstFYE }}
      </div>
    </div>
    <div class="fye-container">
      <div class="fye-label">{{ controller.proposedFirstFyeLabel }}</div>
      <div class="fye-date">
        <template v-if="!controller.isEditProposedFye.value">
          {{ controller.proposedFYEDisplay }}
          <span
            class="action-link"
            @click="controller.onEditProposedFYE()"
          >
            <i class="fa-regular fa-edit"></i>
          </span>
        </template>
        <template v-if="controller.isEditProposedFye.value">
          <input
            type="date"
            class="form-control date"
            readonly
            v-model="controller.proposedStartDate.value"
          />
          <i class="fa-solid fa-minus" />
          <input
            type="date"
            class="form-control date"
            v-model="controller.proposedEndDate.value"
          />
          <span
            class="action-link"
            @click="controller.onSaveProposedFYE()"
          >
            <i
              class="fa-regular"
              :class="controller.isEditingProposedFye.value ? 'fa-spin fa-spinner' : 'fa-save'"
            ></i>
          </span>
          <span
            v-if="!controller.isEditingProposedFye.value"
            class="action-link remove"
            @click="controller.onCancelEditProposedFYE()"
          >
            <i class="fa-solid fa-xmark"></i>
          </span>
        </template>
      </div>
      <div class="circulation">
        <b>{{ controller.circulationDateLabel }}:</b>
        <br />
        {{ controller.circulationDateForProposedFYE }}
      </div>
    </div>
    <div class="fye-container">
      <div class="fye-label">{{ controller.currentFyeLabel }}</div>
      <div class="fye-date">
        <template v-if="!controller.isEditCurrentFye.value">
          {{ controller.currentFYEDisplay }}
          <span
            class="action-link"
            @click="controller.onEditCurrentFYE()"
          >
            <i class="fa-regular fa-edit"></i>
          </span>
        </template>
        <template v-if="controller.isEditCurrentFye.value">
          <input
            type="date"
            class="form-control date"
            v-model="controller.currentStartDate.value"
          />
          <i class="fa-solid fa-minus" />
          <input
            type="date"
            class="form-control date"
            v-model="controller.currentEndDate.value"
          />
          <span
            class="action-link"
            @click="controller.onSaveCurrentFYE()"
          >
            <i
              class="fa-regular"
              :class="controller.isEditingCurrentFye.value ? 'fa-spin fa-spinner' : 'fa-save'"
            ></i>
          </span>
          <span
            v-if="!controller.isEditingCurrentFye.value"
            class="action-link remove"
            @click="controller.onCancelEditCurrentFYE()"
          >
            <i class="fa-solid fa-xmark"></i>
          </span>
        </template>
      </div>
      <div class="circulation">
        <b>{{ controller.circulationDateLabel }}:</b>
        <br />
        {{ controller.circulationDateForCurrentFYE }}
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { FinancialYearEndSetupController } from "~/scripts/components/companies/FinancialYearEndSetupController"
  import type { IPropsFinancialYearSetup } from "~/scripts/props/PropsFinancialYearEndSetup"

  const props = defineProps<IPropsFinancialYearSetup>()

  const emit = defineEmits([])

  const controller = new FinancialYearEndSetupController(props, emit)

  watch(
    () => props,
    (newVal) => {
      controller.setDataFromProps(newVal)
    },
    { deep: true }
  )
</script>

<style lang="scss">
  @use "~/assets/scss/components/Companies/FinancialYearEndSetup" as *;
</style>
