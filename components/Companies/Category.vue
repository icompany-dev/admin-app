<template>
  <div
    id="companies-category"
    class="companies-category"
    :class="{ expanded: controller.isExpanded.value }"
  >
    <div class="starts-with-header">
      {{ controller.startsWith.value }}
    </div>
    <div class="companies-list">
      <div
        class="company"
        v-for="(company, id) in controller.companiesOnPage"
      >
        <div class="company-name">{{ company.getFullName() }}</div>
        <div class="registration-numbers">
          {{ company.registrationNumberNew }} ({{ company.registrationNumberOld }})
        </div>
      </div>
    </div>
    <!-- <div class="expanded-companies-list">
      <SdnBhd
        v-for="(company, id) in controller.companiesOnPage"
        :company="company"
      />
      <TablePagination
        v-bind="controller.tablePaginationProps"
        @goToPage="controller.goToPage($event)"
      />
    </div> -->
  </div>
</template>

<script lang="ts" setup>
  import SdnBhd from "./SdnBhd.vue"
  import TablePagination from "../Paginations/TablePagination.vue"
  import { CategoryController } from "~/scripts/components/companies/CategoryController"
  import type { IPropsCompaniesCategory } from "~/scripts/props/PropsCompaniesCategory"

  const props = defineProps<IPropsCompaniesCategory>()

  const emit = defineEmits([])

  const controller = new CategoryController(props, emit)

  watch(
    () => props,
    (newVal) => {
      controller.setDataFromProps(newVal)
    },
    { immediate: true }
  )
</script>

<style lang="scss">
  @use "~/assets/scss/components/Companies/Category" as *;
</style>
