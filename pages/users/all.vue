<template>
  <div id="page-all-users">
    <div class="page-header">
      <BreadCrumb v-bind="pageController.breadCrumbProps" />
      <div class="filters">
        <TableFilters
          v-bind="pageController.tableFilterProps"
          @search="pageController.onSearchInput($event)"
          @order="pageController.onSortOrderChanged($event)"
          @clearSearch="pageController.onSearchInput('')"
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
      :selected-start-with="pageController.selectedStartWith.value"
    />
  </div>
</template>

<script setup lang="ts">
  import BreadCrumb from "@/components/BreadCrumbs/Default.vue"
  import All from "@/components/Users/All.vue"
  import TableFilters from "~/components/TableData/TableFilters.vue"
  import { PageAllUsersController } from "~/scripts/pages/PageAllUsersController"

  const props = defineProps({})
  const emit = defineEmits([])

  const pageController = new PageAllUsersController()
</script>

<style lang="scss">
  @use "~/assets/scss/pages/Users/Users" as *;
</style>
