<template>
  <div id="command-centres-calendar">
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
  </div>
</template>

<script lang="ts" setup>
  import FullCalendar from "@fullcalendar/vue3"
  import LoaderPrepare from "@/components/Loaders/Prepare.vue"
  import { CalendarController } from "~/scripts/components/command-centres/CalendarController"

  import "@fullcalendar/vue3/skeleton.css"
  import "@fullcalendar/vue3/themes/classic/theme.css"
  import "@fullcalendar/vue3/themes/classic/palette.css"

  const emit = defineEmits<{
    (
      e: "eventClick",
      payload: {
        id: string
        companyName: string
        startDate: string
        lastLodgementDate: string
        paymentStatus: "paid" | "unpaid"
      }
    ): void
  }>()

  const controller = new CalendarController(emit)
</script>

<style lang="scss">
  @use "~/assets/scss/components/CommandCentres/Calendar" as *;
</style>
