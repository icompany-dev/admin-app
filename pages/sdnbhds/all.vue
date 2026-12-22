<template>
  <div id="page-all-sdn-bhd">
    <div class="page-header">
      <BreadCrumb v-bind="pageController.breadCrumbProps" />
      <div class="filters">
        <TableFilters
          v-bind="pageController.tableFilterProps"
          @search="pageController.onSearchInput($event)"
          @order="pageController.onSortOrderChanged($event)"
          @clearSearch="pageController.onSearchInput('')"
          @unMinimize="pageController.onSdnBhdUnselected()"
        />
        <!-- <div class="alphabet-filters">
          <div
            v-for="(alphabet, i) in pageController.alphabetsList"
            class="alphabet"
            :class="{ selected: pageController.isAlphabetSelected(alphabet) }"
            @click="pageController.onAlphabetClicked(alphabet)"
          >
            {{ alphabet }}
          </div>
        </div> -->
      </div>
    </div>
    <All
      :search-text="pageController.searchText.value"
      :sort-order="pageController.sortOrder.value"
      :is-include-demo="pageController.isIncludeDemo.value"
      :is-unselect-sdn-bhd="!pageController.isSdnBhdSelected.value"
      :is-overdue-annual-return="pageController.isOverdueAnnualReturn.value"
      :selected-start-with="pageController.selectedStartWith.value"
      @sdnbhd-selected="pageController.onSdnBhdSelected()"
    />
  </div>
</template>

<script lang="ts" setup>
  import BreadCrumb from "@/components/BreadCrumbs/Default.vue"
  import All from "@/components/Companies/All.vue"
  import TableFilters from "~/components/TableData/TableFilters.vue"
  import { PageAllSdnBhdController } from "~/scripts/pages/PageAllSdnBhdController"

  const props = defineProps({})
  const emit = defineEmits([])

  const pageController = new PageAllSdnBhdController()
</script>

<style lang="scss">
  @use "~/assets/scss/pages/SdnBhd" as *;
</style>
