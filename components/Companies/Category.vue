<template>
  <div
    id="companies-category"
    class="companies-category"
    :class="{ expanded: controller.isExpanded.value }"
    ref="listRef"
  >
    <div
      v-if="!controller.isLoading.value"
      class="expand-collapse"
      @click="controller.onExpandClicked()"
    >
      <i
        class="fa-regular"
        :class="controller.isExpanded.value ? 'fa-arrows-minimize' : 'fa-arrows-maximize'"
      ></i>
    </div>
    <div class="starts-with-header">
      <span class="alphabet">{{ controller.startsWith.value }}</span>
      <span
        class="count"
        v-html="controller.totalRecords"
        :title="controller.numberOfCompanies"
      />
    </div>
    <div
      class="companies-list"
      :class="{ 'is-loading': controller.isLoading.value }"
      v-if="!controller.isExpanded.value"
    >
      <div
        class="company"
        v-for="(company, id) in controller.filteredCompanies"
        :class="{ hidden: controller.isHidden(company.id) }"
      >
        <div
          class="company-name"
          :class="{ demo: controller.isDemoCompany(company) }"
        >
          <span class="name">
            <NuxtLink :to="`/sdnbhds/${company.id}`">{{ company.getFullName() }}</NuxtLink>
          </span>
          <span
            v-if="controller.isDemoCompany(company)"
            class="demo-badge"
          >
            Demo
          </span>
          <span
            v-if="!controller.isHidden(company.id)"
            class="favourite-container"
            :class="{ selected: controller.isFavourited(company.id) }"
            @click="controller.onStarClicked(company.id)"
          >
            <i
              class="fa-star"
              :class="controller.isFavourited(company.id) ? 'fa-solid' : 'fa-regular'"
            />
          </span>
          <span
            v-if="!controller.isFavourited(company.id)"
            class="hide-container"
            :class="{ selected: controller.isHidden(company.id) }"
            @click="controller.onHideClicked(company.id)"
          >
            <i :class="!controller.isHidden(company.id) ? 'fa-regular fa-eye' : 'fa-solid fa-eye-closed'" />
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
        v-for="(company, i) in controller.companiesOnPage"
        :company="company"
        :is-favourite="controller.isFavourited(company.id)"
        :is-hidden="controller.isHidden(company.id)"
        :is-demo="controller.isDemoCompany(company)"
        @starClicked="controller.onStarClicked(company.id)"
        @hideClicked="controller.onHideClicked(company.id)"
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
