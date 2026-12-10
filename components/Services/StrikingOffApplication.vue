<template>
  <div id="services-striking-off-application"></div>
</template>

<script lang="ts" setup>
  import { StrikingOffApplicationController } from "~/scripts/components/services/StrikingOffApplicationController"
  import { EmitMessages } from "~/scripts/constants/EmitMessages"
  import type { IPropsApplication } from "~/scripts/props/PropsApplication"

  const props = defineProps<IPropsApplication>()

  const emit = defineEmits(EmitMessages.APPLICATION_SERVICES)

  const controller = new StrikingOffApplicationController(props, emit)
</script>

<style lang="scss">
  @use "~/assets/scss/components/Services/StrikingOffApplication" as *;
</style>
