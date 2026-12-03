<template>
  <div id="users-all">
    <TransitionGroup class="fade">
      <div class="content">
        <div
          class="users-container"
          v-if="controller.tableDataFetcher.value.data.length > 0"
        >
          <table class="users-table">
            <thead>
              <tr>
                <th>#</th>
                <th
                  class="clickable"
                  @click="controller.onHeaderClicked('name')"
                >
                  Name
                </th>
                <th
                  class="email clickable"
                  @click="controller.onHeaderClicked('email')"
                >
                  Email
                </th>
                <th class="phone">Phone</th>
                <th>Portfolio</th>
                <th
                  class="registration-date clickable"
                  @click="controller.onHeaderClicked('created_at')"
                >
                  Registration Date
                </th>
                <th class="ekyc">eKYC Status</th>
              </tr>
            </thead>
            <tbody>
              <template v-if="controller.tableDataFetcher.value.isLoading">
                <tr>
                  <td colspan="7">
                    <LoaderPrepare
                      :label="controller.loaderLabel"
                      :sublabel="controller.loaderSublabel"
                    />
                  </td>
                </tr>
              </template>
              <template v-if="!controller.tableDataFetcher.value.isLoading">
                <tr v-if="controller.tableDataFetcher.value.data.length === 0">
                  <td colspan="7">
                    <NoRecord
                      :title="controller.noRecordTitle"
                      :subtitle="controller.noRecordSubtitle"
                    />
                  </td>
                </tr>
                <tr v-for="(user, index) in controller.tableDataFetcher.value.data">
                  <td>
                    {{ controller.getActualNumber(index) }}
                  </td>
                  <td>{{ user.name }}</td>
                  <td class="email">{{ user.email }}</td>
                  <td class="phone">{{ user.phone }}</td>
                  <td>// details on list of companies and roles</td>
                  <td class="registration-date">{{ controller.formatRegistrationDate(user) }}</td>
                  <td class="ekyc">{{ controller.getEkycStatusLabel(user) }}</td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
        <TablePagination
          v-bind="controller.tablePaginationProps"
          @go-to-page="controller.tableDataFetcher.value.goToPage($event)"
        />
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
