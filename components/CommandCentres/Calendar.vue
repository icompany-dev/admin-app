<template>
  <div
    id="command-centres-calendar"
    @keydown.esc="controller.onEscapeKeyClicked()"
  >
    <div
      v-if="controller.isLoading.value"
      class="loader-container"
    >
      <LoaderPrepare
        :label="controller.loaderLabel"
        :sublabel="controller.loaderSublabel"
      />
    </div>

    <div class="calendar-toolbar-controls">
      <div class="calendar-filter-bar">
        <button
          v-for="option in controller.paymentFilterOptions"
          :key="option.key"
          type="button"
          class="filter-pill"
          :class="[
            `filter-pill--${option.key}`,
            { 'is-active': controller.selectedPaymentFilter.value === option.key },
          ]"
          @click="controller.onPaymentFilterChanged(option.key)"
        >
          <span
            v-if="option.key !== 'all'"
            class="status-dot"
          />
          <span class="filter-label">{{ option.label }}</span>
          <span class="filter-count">{{ option.count }}</span>
        </button>
      </div>

      <div class="calendar-search-box">
        <input
          :value="controller.searchQuery.value"
          type="text"
          class="search-input"
          :placeholder="controller.searchPlaceholder"
          @input="controller.onSearchChanged(($event.target as HTMLInputElement).value)"
          @keydown.enter="
            controller.matchedCompanies.length > 0 &&
            controller.jumpToDate(controller.matchedCompanies[0].annualReturnDate)
          "
        />
        <button
          v-if="controller.searchQuery.value"
          type="button"
          class="clear-search-btn"
          aria-label="Clear search"
          @click="controller.clearSearch()"
        >
          &times;
        </button>
      </div>
    </div>

    <div
      v-if="controller.searchQuery.value && controller.annualReturnEvents.length === 0 && !controller.isLoading.value"
      class="search-empty-banner"
    >
      {{ controller.noSearchResultsLabel }}
    </div>

    <ClientOnly>
      <FullCalendar
        :ref="controller.calendarRef"
        :options="controller.calendarOptions.value"
      />
    </ClientOnly>

    <ClientOnly>
      <Teleport to="body">
        <div
          v-if="controller.isPinned.value"
          class="detail-popover-backdrop"
          @click="controller.closeDetail()"
        />

        <div
          v-if="controller.activeDetail.value"
          class="ar-detail-popover"
          :style="{
            top: `${controller.activeDetail.value.position.top}px`,
            left: `${controller.activeDetail.value.position.left}px`,
          }"
          @mouseenter="controller.onPopoverMouseEnter()"
          @mouseleave="controller.onPopoverMouseLeave()"
        >
          <div class="popover-header">
            <h4 class="company-name">
              {{ controller.activeDetail.value.companyName }}
              &nbsp;
              <NuxtLink :to="`/sdnbhds/${controller.activeDetail.value.id}`">
                <i class="fa-regular fa-arrow-up-right-from-square"></i>
              </NuxtLink>
            </h4>
            <button
              v-if="controller.isPinned.value"
              type="button"
              class="close-btn"
              aria-label="Close details"
              @click="controller.closeDetail()"
            >
              &times;
            </button>
          </div>

          <dl class="detail-list">
            <div class="detail-row">
              <dt>{{ controller.detailLabels.annualReturnDate }}</dt>
              <dd>{{ controller.activeDetail.value.annualReturnDate }}</dd>
            </div>

            <div class="detail-row">
              <dt>{{ controller.detailLabels.lastDateToLodge }}</dt>
              <dd class="deadline-text">{{ controller.activeDetail.value.lastDateToLodge }}</dd>
            </div>

            <div class="detail-row">
              <dt>{{ controller.detailLabels.paymentStatus }}</dt>
              <dd>
                <span
                  class="status-badge"
                  :class="`status-badge--${controller.activeDetail.value.paymentStatus}`"
                >
                  {{
                    controller.activeDetail.value.paymentStatus === "unpaid"
                      ? controller.detailLabels.unpaid
                      : controller.detailLabels.paid
                  }}
                  <template v-if="controller.activeDetail.value.paymentStatus !== 'unpaid'">
                    {{ controller.language.isMalay() ? "pada" : "at" }}
                    {{ controller.activeDetail.value.paidAt }}
                  </template>
                </span>
              </dd>
            </div>

            <div class="detail-row">
              <dt>{{ controller.detailLabels.lodgementStatus }}</dt>
              <dd>
                <span class="lodgement-badge">
                  {{ controller.activeDetail.value.lodgementStatus }}
                </span>
              </dd>
            </div>
          </dl>
        </div>

        <div
          v-if="controller.dateContextMenu.value"
          class="detail-popover-backdrop"
          @click="controller.closeDateContextMenu()"
          @contextmenu.prevent="controller.closeDateContextMenu()"
        />

        <div
          v-if="controller.dateContextMenu.value"
          class="date-context-menu"
          :style="{
            top: `${controller.dateContextMenu.value.position.top}px`,
            left: `${controller.dateContextMenu.value.position.left}px`,
          }"
        >
          <div class="context-menu-date">
            {{ controller.dateContextMenu.value.formattedDate }}
          </div>
          <button
            type="button"
            class="context-menu-item"
            @click="controller.onAddLodgementClicked()"
          >
            <span class="plus-icon">+</span>
            <span>{{ controller.contextMenuLabels.addLodgement }}</span>
          </button>
        </div>
      </Teleport>
    </ClientOnly>
  </div>
</template>

<script lang="ts" setup>
  import FullCalendar from "@fullcalendar/vue3"
  import LoaderPrepare from "@/components/Loaders/Prepare.vue"
  import { CalendarController } from "~/scripts/components/command-centres/CalendarController"

  import "@fullcalendar/vue3/skeleton.css"
  import "@fullcalendar/vue3/themes/classic/theme.css"
  import "@fullcalendar/vue3/themes/classic/palette.css"

  const controller = new CalendarController()
</script>

<style lang="scss">
  @use "~/assets/scss/components/CommandCentres/Calendar" as *;
</style>
