<template>
  <div id="users-all">
    <TransitionGroup class="fade">
      <LoaderPrepare
        v-if="controller.tableDataFetcher.value.isLoading"
        :label="controller.loaderLabel"
        :sublabel="controller.loaderSublabel"
      />
      <div v-if="!controller.tableDataFetcher.value.isLoading">
        <NoRecord
          v-if="controller.tableDataFetcher.value.data.length === 0"
          :title="controller.noRecordTitle"
          :subtitle="controller.noRecordSubtitle"
        />
        <div
          class="users-container"
          v-if="controller.tableDataFetcher.value.data.length > 0"
        >
          <div
            class="user"
            v-for="(user, index) in controller.tableDataFetcher.value.data"
          >
            // details
          </div>
          <TablePagination
            v-bind="controller.tablePaginationProps"
            @go-to-page="controller.tableDataFetcher.value.goToPage($event)"
          />
        </div>
      </div>
    </TransitionGroup>
  </div>
</template>

<script lang="ts" setup>
  import LoaderPrepare from "@/components/Loaders/Prepare.vue"
  import NoRecord from "../Placeholders/NoRecord.vue"
  import TablePagination from "~/components/Paginations/TablePagination.vue"
  import { AllController } from "~/scripts/components/users/AllController"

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
  })

  const emit = defineEmits([])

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
</script>

<style lang="scss">
  @use "~/assets/scss/components/Users/All" as *;
</style>
