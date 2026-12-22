<template>
  <div id="users-all">
    <TransitionGroup class="fade">
      <div class="content">
        <div class="users-container">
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
                <th class="portfolio">Portfolio</th>
                <th
                  class="registration-date clickable"
                  @click="controller.onHeaderClicked('created_at')"
                >
                  Registration Date
                </th>
                <!-- <th class="ekyc">eKYC Status</th> -->
                <th class="actions">Actions</th>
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
                  <td>
                    <div class="user-name-details">
                      <span class="name">{{ user.name }}</span>
                      <span
                        class="ekyc-status"
                        :class="controller.hasCompletedEkyc(user) ? 'completed' : 'pending'"
                        :title="controller.hasCompletedEkyc(user) ? 'eKYC Completed' : 'eKYC Pending'"
                      >
                        <i
                          class="fa-solid"
                          :class="controller.hasCompletedEkyc(user) ? 'fa-circle-check' : 'fa-circle-exclamation'"
                        />
                      </span>
                    </div>
                  </td>
                  <td class="email">
                    {{ user.email }}
                    &nbsp;
                    <span
                      class="clickable email"
                      @click="controller.onSendEmailClicked(user)"
                      title="Send Email"
                    >
                      <i class="fa-regular fa-envelope"></i>
                    </span>
                    <CopyValue :value="user.email" />
                  </td>
                  <td class="phone">
                    {{ user.phone }}
                    &nbsp;
                    <span
                      class="clickable whatsapp"
                      @click="user.goToSleekflow()"
                      title="Go to Sleekflow"
                    >
                      <i class="fa-brands fa-whatsapp"></i>
                    </span>
                    <CopyValue :value="user.phone" />
                  </td>
                  <td class="portfolio">
                    <span class="placeholder">Coming Soon</span>
                  </td>
                  <td class="registration-date">{{ controller.formatRegistrationDate(user) }}</td>
                  <!-- <td class="ekyc">{{ controller.getEkycStatusLabel(user) }}</td> -->
                  <td class="actions">
                    <div class="action-icons">
                      <span
                        class="clickable edit"
                        @click="controller.onViewProfileClicked(user)"
                      >
                        <i class="fa-regular fa-edit"></i>
                      </span>
                      <span
                        class="clickable edit"
                        @click="controller.generateMagicLink(user)"
                      >
                        <i
                          class="fa-regular"
                          :class="controller.isGeneratingMagicLinkFor(user) ? 'fa-spin fa-spinner' : 'fa-link'"
                        ></i>
                      </span>
                    </div>
                  </td>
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
    <SendEmail
      ref="sendEmailRef"
      v-bind="controller.sendEmailProps"
      @close="controller.onSendEmailClosed()"
    />
    <!-- <UserProfileDrawer
      ref="userProfileDrawerRef"
      :user="controller.userForProfileDrawer"
    /> -->
    <DrawerUserDetail
      ref="userDetailDrawerRef"
      v-bind="controller.drawerUserDetailsProps"
      @updated="controller.onUserUpdated($event)"
    />
  </div>
</template>

<script lang="ts" setup>
  import CopyValue from "../Buttons/CopyValue.vue"
  import LoaderPrepare from "@/components/Loaders/Prepare.vue"
  import NoRecord from "../Placeholders/NoRecord.vue"
  import SendEmail from "../Drawers/SendEmail.vue"
  import DrawerUserDetail from "../Drawers/UserDetail.vue"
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
    selectedStartWith: {
      type: String,
      default: "",
    },
  })

  const emit = defineEmits([])

  const sendEmailRef = ref(null)
  const userDetailDrawerRef = ref(null)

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
    () => props.selectedStartWith,
    (newVal) => {
      controller.setSelectedStartWith(newVal)
    }
  )

  watch(
    userDetailDrawerRef,
    (newVal) => {
      controller.setUserDetailDrawerRef(newVal)
    },
    { immediate: true }
  )

  watch(
    sendEmailRef,
    (newVal) => {
      controller.setSendEmailRef(newVal)
    },
    { immediate: true }
  )
</script>

<style lang="scss">
  @use "~/assets/scss/components/Users/All" as *;
</style>
