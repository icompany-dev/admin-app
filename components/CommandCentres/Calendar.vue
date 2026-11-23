<template>
  <div id="command-centres-calendar">
    <div
      class="loader-container"
      v-if="controller.isLoading.value"
    >
      <LoaderPrepare
        :label="controller.loaderLabel"
        :sublabel="controller.loaderSublabel"
      />
    </div>
    <template v-if="!controller.isLoading.value">
      <ClientOnly>
        <FullCalendar :options="controller.calendarOptions" />
      </ClientOnly>
    </template>
  </div>
</template>

<script lang="ts" setup>
  import FullCalendar from "@fullcalendar/vue3"
  import LoaderPrepare from "@/components/Loaders/Prepare.vue"
  import { CalendarController } from "~/scripts/components/command-centres/CalendarController"

  const props = defineProps({})
  const emit = defineEmits([])

  const controller = new CalendarController(props, emit)
</script>

<style lang="scss">
  @use "~/assets/scss/components/CommandCentres/Calendar" as *;
</style>
