<template>
  <div
    id="companies-category"
    class="companies-category"
    :class="{ expanded: controller.isExpanded.value }"
    ref="listRef"
  >
    <div
      class="expand-collapse"
      @click="controller.onExpandClicked()"
    >
      <i
        class="fa-regular"
        :class="controller.isExpanded.value ? 'fa-arrows-minimize' : 'fa-arrows-maximize'"
      ></i>
    </div>
    <div class="starts-with-header">
      {{ controller.startsWith.value }}
    </div>
    <div
      class="companies-list"
      v-if="!controller.isExpanded.value"
    >
      <div
        class="company"
        v-for="(company, id) in controller.filteredCompanies"
      >
        <div class="company-name">
          <span
            class="name"
            @click="controller.onCompanyClicked(company.id)"
          >
            {{ company.getFullName() }}
          </span>
          <span
            class="favourite-container"
            :class="{ selected: controller.isFavourited(company.id) }"
            @click="controller.onStarClicked(company.id)"
          >
            <i class="fa-solid fa-star" />
          </span>
        </div>
        <div class="registration-numbers">
          {{ company.registrationNumberNew }} ({{ company.registrationNumberOld }})
        </div>
      </div>
    </div>
    <div
      class="more-indicator"
      v-if="controller.hasMore && !controller.isExpanded.value"
      @click="controller.onExpandClicked()"
    >
      {{ controller.expandForMoreLabel }}
    </div>
    <div
      class="expanded-companies-list"
      v-if="controller.isExpanded.value"
    >
      <SdnBhd
        v-for="(company, id) in controller.companiesOnPage"
        :company="company"
      />
      <TablePagination
        v-bind="controller.tablePaginationProps"
        @goToPage="controller.goToPage($event)"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
  import SdnBhd from "./SdnBhd.vue"
  import TablePagination from "../Paginations/TablePagination.vue"
  import { CategoryController } from "~/scripts/components/companies/CategoryController"
  import type { IPropsCompaniesCategory } from "~/scripts/props/PropsCompaniesCategory"

  const props = defineProps<IPropsCompaniesCategory>()

  const emit = defineEmits(["expanded", "collapsed"])

  const listRef: Ref<HTMLDivElement | null> = ref<HTMLDivElement | null>(null)

  const controller = new CategoryController(props, emit)

  watch(
    () => props,
    (newVal) => {
      controller.setDataFromProps(newVal)
    },
    { deep: true }
  )

  watch(
    listRef,
    (newVal) => {
      controller.setListRef(newVal)
    },
    { immediate: true }
  )

  defineExpose({
    onCollapseClicked: controller.onCollapseClicked.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Companies/Category" as *;
</style>
