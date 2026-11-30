<template>
  <div
    id="command-centres-calendar"
    @keydown.esc="controller.closeDetail()"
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

    <div class="calendar-filter-bar">
      <button
        v-for="option in controller.paymentFilterOptions"
        :key="option.key"
        type="button"
        class="filter-pill"
        :class="[`filter-pill--${option.key}`, { 'is-active': controller.selectedPaymentFilter.value === option.key }]"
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

    <ClientOnly>
      <FullCalendar :options="controller.calendarOptions.value" />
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
                    controller.activeDetail.value.paymentStatus === "paid"
                      ? controller.detailLabels.paid
                      : controller.detailLabels.unpaid
                  }}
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
