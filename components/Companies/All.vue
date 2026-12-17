<template>
  <div id="companies-all">
    <LoaderPrepare
      v-if="controller.tableDataFetcher.value.isLoading"
      :label="controller.loaderLabel"
      :sublabel="controller.loaderSublabel"
    />
    <div v-if="!controller.tableDataFetcher.value.isLoading">
      <div class="sdn-bhd-container">
        <Category
          v-for="(startsWith, i) in controller.alphabetsList"
          :ref="(el) => controller.setSdnbhdRef(startsWith, el)"
          :starts-with="startsWith"
          :filter="controller.filter.value"
          :is-striked-off-switch-outs="startsWith === 'SO'"
          @expanded="controller.onExpanded(startsWith)"
        />
        <!-- <TransitionGroup name="fade">
          <template v-if="!controller.isShowSelectedSdnBhd">
            <SdnBhd
              v-for="(sdnbhd, index) in controller.tableDataFetcher.value.data"
              :company="sdnbhd"
              @selected="controller.onCompanySelected(sdnbhd.id)"
            />
            <TablePagination
              v-bind="controller.tablePaginationProps"
              @go-to-page="controller.tableDataFetcher.value.goToPage($event)"
            />
          </template>
        </TransitionGroup> -->
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import Category from "./Category.vue"
  import LoaderPrepare from "@/components/Loaders/Prepare.vue"
  import NoRecord from "../Placeholders/NoRecord.vue"
  import SelectedSdnBhd from "@/components/Companies/SelectedSdnBhd.vue"
  import SdnBhd from "@/components/Companies/SdnBhd.vue"
  import TablePagination from "~/components/Paginations/TablePagination.vue"
  import { AllController } from "~/scripts/components/companies/AllController"

  const props = defineProps({
    searchText: {
      type: String,
      default: null,
    },
    sortOrder: {
      type: String,
      default: null,
    },
    isIncludeDemo: {
      type: Boolean,
      default: false,
    },
    isUnselectSdnBhd: {
      type: Boolean,
      default: false,
    },
    isOverdueAnnualReturn: {
      type: Boolean,
      default: false,
    },
    selectedStartWith: {
      type: String,
      default: "",
    },
  })

  const emit = defineEmits(["sdnbhdSelected"])

  const controller = new AllController(emit)

  watch(
    () => props.searchText,
    (newVal) => {
      controller.setSearch(newVal)
    }
  )

  watch(
    () => props.sortOrder,
    (newVal) => {
      controller.setSortOrder(newVal)
    }
  )

  watch(
    () => props.isIncludeDemo,
    (newVal) => {
      controller.setIsIncludeDemo(newVal)
    }
  )

  watch(
    () => props.isUnselectSdnBhd,
    (newVal) => {
      if (newVal) {
        controller.onCompanyUnselected()
      }
    }
  )

  watch(
    () => props.isOverdueAnnualReturn,
    (newVal) => {
      controller.setIsOverdueAnnualReturn(newVal)
    }
  )

  watch(
    () => props.selectedStartWith,
    (newVal) => {
      controller.setSelectedStartWith(newVal)
    }
  )

  defineExpose({
    onCompanyUnselected: controller.onCompanyUnselected.bind(controller),
  })
</script>

<style lang="scss">
  @use "~/assets/scss/components/Companies/All" as *;
</style>
